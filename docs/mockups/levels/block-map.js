// A map of a level at its start, written as in a level file (MapFile in
// crates/core/src/level/file.rs): `terrain` in rows of characters, `#` a wall and `.` a floor, the
// rest by coordinates [x, y]: `robot` { at, facing, carrying }, `items`, `paints` (strokes, each a
// color and a path of cells), and `goals` { robot_at, paints, nothing_else_painted, items_at,
// carrying, last_printed }. Drawn by the map of the sheet of the world elements
// (world-elements/map.js).

const SIDE_TOWARD = { "1,0": "e", "-1,0": "w", "0,1": "s", "0,-1": "n" };

// The sides of each cell of a path where its stroke goes on: toward the cell before and the one after.
function pathSides(path) {
  const sides = {};
  path.forEach(([x, y], index) => {
    const key = `${x},${y}`;
    sides[key] ??= [];
    for (const [nx, ny] of [path[index - 1], path[index + 1]].filter(Boolean)) {
      const side = SIDE_TOWARD[`${nx - x},${ny - y}`];
      if (side && !sides[key].includes(side)) sides[key].push(side);
    }
  });
  return sides;
}

function levelMap(map, size = 40) {
  const key = ([x, y]) => `${x},${y}`;
  const extras = {};
  const add = (at, values) => { extras[key(at)] = { ...extras[key(at)], ...values }; };
  // The paints at the start: a letter per cell in the rows, and the passages along each stroke.
  const letters = { red: "r", yellow: "y", blue: "b" };
  const grid = map.terrain.trim().split("\n").map(row => [...row.trim()]);
  const links = [];
  for (const stroke of map.paints ?? []) {
    for (const [x, y] of stroke.path) grid[y][x] = letters[stroke.color];
    links.push(...pathLinks(...stroke.path.map(key)));
  }
  for (const at of map.items ?? []) add(at, { item: true });
  const goals = map.goals ?? {};
  if (goals.robot_at) add(goals.robot_at, { goalStand: true });
  // The goal stroke follows its own path, never a goal cell beside it that the path doesn't reach.
  for (const stroke of goals.paints ?? []) {
    const sides = pathSides(stroke.path);
    // Two strokes that cross on a cell keep the sides of both, as in the core.
    for (const at of stroke.path) add(at, { goalPaint: stroke.color, goalAround: [...extras[key(at)]?.goalAround ?? [], ...sides[key(at)]] });
  }
  for (const at of goals.items_at ?? []) add(at, { goalItem: true });
  add(map.robot.at, { robot: map.robot.facing, carrying: map.robot.carrying ?? false });
  return appMap(grid.map(row => row.join("")), extras, size, links.length ? links : undefined);
}

// The goals that have no cell, said under the map: what the robot carries, no other paint, the
// last line printed.
function levelMapNotes(map) {
  const goals = map.goals ?? {};
  return [
    goals.nothing_else_painted && (goals.paints?.length ? "No other cell painted" : "No cell left painted"),
    goals.carrying === true && "Carrying an item",
    goals.carrying === false && "Carrying nothing",
    goals.last_printed && `Last line printed: <code>${goals.last_printed}</code>`,
    map.robot.carrying && "Starts carrying an item",
  ].filter(Boolean);
}
