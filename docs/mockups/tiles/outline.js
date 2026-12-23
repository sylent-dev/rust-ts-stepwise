// The outline of a set of cells, as one path with rounded corners: the walls that meet as one
// mass, or the whole map when it keeps the shape of its level.

const CELL = 64;
// How far, in cells, a wall on the border goes on past it, where the map is cut.
const PAD = 2;

// The closed loops around the cells for which `inside` says so, their cells on the right: each a
// list of points where the outline turns. Two cells that touch by a corner stay joined.
function outlineLoops(inside, columns, rows) {
  const edges = new Map();
  const add = (fromX, fromY, toX, toY) => {
    const key = `${fromX},${fromY}`;
    edges.set(key, [...(edges.get(key) ?? []), { from: [fromX, fromY], to: [toX, toY] }]);
  };
  for (let y = -PAD; y < rows + PAD; y++) {
    for (let x = -PAD; x < columns + PAD; x++) {
      if (!inside(x, y)) continue;
      const covered = (nx, ny) => nx >= -PAD && ny >= -PAD && nx < columns + PAD && ny < rows + PAD && inside(nx, ny);
      if (!covered(x, y - 1)) add(x, y, x + 1, y);
      if (!covered(x + 1, y)) add(x + 1, y, x + 1, y + 1);
      if (!covered(x, y + 1)) add(x + 1, y + 1, x, y + 1);
      if (!covered(x - 1, y)) add(x, y + 1, x, y);
    }
  }
  const loops = [];
  const turn = (edge, next) => (edge.to[0] - edge.from[0]) * (next.to[1] - next.from[1]) - (edge.to[1] - edge.from[1]) * (next.to[0] - next.from[0]);
  while (edges.size > 0) {
    const first = [...edges.values()][0][0];
    const path = [];
    let edge = first;
    do {
      const key = edge.from.join();
      const left = edges.get(key).filter(other => other !== edge);
      if (left.length > 0) edges.set(key, left);
      else edges.delete(key);
      path.push(edge);
      const choices = edges.get(edge.to.join()) ?? [];
      const current = edge;
      edge = choices.toSorted((a, b) => turn(current, a) - turn(current, b))[0];
    } while (edge);
    loops.push(path.filter((step, index) => turn(path.at(index - 1), step) !== 0).map(({ from }) => from.map(value => value * CELL)));
  }
  return loops;
}

const toward = ([fromX, fromY], [toX, toY], length) => {
  const whole = Math.hypot(toX - fromX, toY - fromY);
  return [fromX + (toX - fromX) / whole * length, fromY + (toY - fromY) / whole * length];
};
const point = values => values.map(value => +value.toFixed(2)).join(" ");

// The loops as a path, its corners rounded: `convex` those that stick out, one radius for all or a
// function of the cell in the corner, `concave` the others.
const roundedPath = (loops, convex, concave) => loops.map(points => points.map((corner, index) => {
  const before = points.at(index - 1);
  const after = points[(index + 1) % points.length];
  const sticksOut = (corner[0] - before[0]) * (after[1] - corner[1]) - (corner[1] - before[1]) * (after[0] - corner[0]) > 0;
  const length = other => Math.hypot(other[0] - corner[0], other[1] - corner[1]);
  // The cell in the corner lies on the side of the two points around it.
  const cellOf = axis => corner[axis] / CELL + (before[axis] + after[axis] > 2 * corner[axis] ? 0 : -1);
  const outside = typeof convex === "function" ? convex(cellOf(0), cellOf(1)) : convex;
  const radius = Math.min(sticksOut ? outside : concave, length(before) / 2, length(after) / 2);
  const start = `${index === 0 ? "M" : "L"}${point(toward(corner, before, radius))}`;
  return radius === 0 ? start : `${start}A${radius} ${radius} 0 0 ${sticksOut ? 1 : 0} ${point(toward(corner, after, radius))}`;
}).join("") + "Z").join("");

// The loops as a path whose sides are bumps, three per cell, as the leaves of a hedge.
const bumpyPath = loops => loops.map(points => `M${point(points[0])}` + points.map((corner, index) => {
  const after = points[(index + 1) % points.length];
  const length = Math.hypot(after[0] - corner[0], after[1] - corner[1]);
  const count = Math.round(length / CELL * 3);
  return Array.from({ length: count }, (_, bump) => {
    const radius = length / count * 0.66;
    return `A${radius} ${radius} 0 0 1 ${point(toward(corner, after, length / count * (bump + 1)))}`;
  }).join("");
}).join("") + "Z").join("");

const roundedRect = (x, y, width, height, radius) => {
  const r = Math.min(radius, width / 2, height / 2);
  return `M${x + r} ${y}h${width - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${height - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - width}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - height}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
};
