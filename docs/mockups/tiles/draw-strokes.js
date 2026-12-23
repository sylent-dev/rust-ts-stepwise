// The strokes of the paint, laid or to do, as every mock-up and the application draw them
// (web/src/lib/map/paint-shapes.ts): each color is one shape, made of the round middles of its cells
// and of their halves of passages, so that nothing shows where two of its halves meet. A cell is
// `{ x, y, color, passages }`, its passages being the steps toward its neighbors ("1,0"…), and
// `middle: false` leaves its middle out.

// The width of the paint stroke, out of 64 for a cell (the robot is 42 wide with its tracks).
const STROKE = 28;
// How far a half goes on under the one that it meets, drawn after it: the floor would show between
// the two as a light line where the border of the cells falls between two pixels of the screen (a
// zoom of 125 or 150 %). That end is narrower than the stroke: two smooth edges, one over the other,
// would show as a darker dot.
const UNDER_NEIGHBOR = 2;
const UNDER_WIDTH = STROKE - 4;
// How strong the paint to do is, of the paint itself.
const TO_PAINT = 0.35;

const middleOf = ({ x, y }) => {
  const arc = `a${STROKE / 2} ${STROKE / 2} 0 0 1`;
  return `M${x * CELL + (CELL - STROKE) / 2} ${(y + 0.5) * CELL}${arc} ${STROKE} 0${arc} ${-STROKE} 0z`;
};
// A band from the middle of a cell toward a neighbor, clockwise as the middle, so that their overlap
// stays filled.
const bandOf = ({ x, y }, [dx, dy], length, width) => {
  const left = (x + 0.5) * CELL + Math.min(dx * length, 0) - (dx ? 0 : width / 2);
  const top = (y + 0.5) * CELL + Math.min(dy * length, 0) - (dy ? 0 : width / 2);
  const [across, down] = dx ? [length, width] : [width, length];
  return `M${left} ${top}h${across}v${down}h${-across}z`;
};

// The shapes of `cells`, drawn under the paint of `over`, if any.
function drawStrokes(cells, over = []) {
  const colors = [...new Set(cells.map(({ color }) => color))];
  const stepOf = passage => passage.split(",").map(Number);
  // The rank of the shape that draws each half, by its cell and the neighbor it leads to.
  const ranks = new Map();
  const rankHalves = ({ x, y, passages }, rank) => {
    for (const [dx, dy] of passages.map(stepOf)) ranks.set(`${x},${y} ${x + dx},${y + dy}`, rank);
  };
  for (const cell of cells) rankHalves(cell, colors.indexOf(cell.color));
  for (const cell of over) rankHalves(cell, colors.length);
  const halfOf = (cell, step, rank) => {
    const { x, y } = cell;
    const goesUnder = ranks.get(`${x + step[0]},${y + step[1]} ${x},${y}`) >= rank;
    return bandOf(cell, step, CELL / 2, STROKE) + (goesUnder ? bandOf(cell, step, CELL / 2 + UNDER_NEIGHBOR, UNDER_WIDTH) : "");
  };
  return colors.map((color, rank) => `<path fill="${PAINTS[color]}" d="${cells.filter(cell => cell.color === color).map(cell =>
    (cell.middle === false ? "" : middleOf(cell)) + cell.passages.map(passage => halfOf(cell, stepOf(passage), rank)).join("")).join("")}"/>`).join("");
}

// The strokes to paint, in transparency.
const drawStrokesToPaint = cells => `<g fill-opacity="${TO_PAINT}">${drawStrokes(cells)}</g>`;
