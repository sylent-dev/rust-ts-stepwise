// The floor: what lies under its cells, the cells, the checkerboard, the fine grid and the line every five cells.

const cellRect = ({ x, y }, attributes) => `<rect x="${x * CELL}" y="${y * CELL}" width="${CELL}" height="${CELL}" ${attributes}/>`;

// Very thin lines that cut each cell into 16 squares, four by four.
function drawFineGrid(cells, strength) {
  if (strength === 0) return "";
  // Half a unit further, so that a line fills one pixel at the full size of a cell.
  const path = cells.map(({ x, y }) => [16, 32, 48].map(line =>
    `M${x * CELL + line + 0.5} ${y * CELL}v${CELL}M${x * CELL} ${y * CELL + line + 0.5}h${CELL}`).join("")).join("");
  return `<path d="${path}" fill="none" stroke="${INK}" stroke-width="1" opacity="${strength / 100}"/>`;
}

// Counted from the cell at the bottom left, as `fiveLines` of the application.
function drawFiveLines(ground, strength) {
  if (strength === 0) return "";
  return `<g fill="${INK}" opacity="${strength / 100}">${ground.floors.flatMap(({ x, y }) => {
    const up = ground.height - 1 - y;
    const rects = [];
    const rect = (left, top, width, height) => rects.push(`<rect x="${left}" y="${top}" width="${width}" height="${height}"/>`);
    if (x > 0 && x % 5 === 0) rect(x * CELL, y * CELL, 2.25, CELL);
    if (x % 5 === 4) rect((x + 1) * CELL - 2.25, y * CELL, 2.25, CELL);
    if (up > 0 && up % 5 === 0) rect(x * CELL, (y + 1) * CELL - 2.25, CELL, 2.25);
    if (up % 5 === 4) rect(x * CELL, y * CELL, CELL, 2.25);
    return rects;
  }).join("")}</g>`;
}

// The floor under the whole map, which shows at the rounded corners of the walls. It stops a little
// before the border, or it would show there as a light line along the walls, where the border falls
// between two pixels of the screen (a zoom of 125 or 150 %).
const FLOOR_INSET = 1;
const drawUnderCells = ({ width, height }, base) =>
  `<rect x="${FLOOR_INSET}" y="${FLOOR_INSET}" width="${width * CELL - 2 * FLOOR_INSET}" height="${height * CELL - 2 * FLOOR_INSET}" fill="${base}"/>`;

function drawFloor(ground, style) {
  const { base, line } = FLOORS[style.floorColor];
  const checkered = style.checker > 0 ? ground.floors.filter(({ x, y }) => (x + y) % 2 === 0) : [];
  return [
    drawUnderCells(ground, base),
    ...ground.floors.map(cell => cellRect(cell, `fill="${base}"`)),
    ...checkered.map(cell => cellRect(cell, `fill="${INK}" opacity="${style.checker / 100}"`)),
    drawFineGrid(ground.floors, style.fineGrid),
    `<g fill="none" stroke="${mix(base, line, style.line / 100)}">${ground.floors.map(({ x, y }) =>
      `<rect x="${x * CELL + 0.5}" y="${y * CELL + 0.5}" width="${CELL - 1}" height="${CELL - 1}"/>`).join("")}</g>`,
    drawFiveLines(ground, style.five),
  ].join("");
}
