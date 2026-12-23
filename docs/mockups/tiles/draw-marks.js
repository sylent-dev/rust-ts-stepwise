// The paint, and the goal marks: the square where the robot ends, the slot of an item and the paint
// to do. Their outline is drawn cell by cell, so that a cell painted takes its own away.

const file = name => `world-elements/daylight/${name}.svg`;
const elementImage = (name, x, y) => `<image href="${file(name)}" x="${x * CELL}" y="${y * CELL}" width="${CELL}" height="${CELL}"/>`;
const inCell = ({ x, y }, drawing, attributes = "") => `<g transform="translate(${x * CELL} ${y * CELL})" ${attributes}>${drawing}</g>`;

// A dash and its gap fill 16 units, and a line holds a whole number of them, so that the dashes
// meet from a cell to the next.
const DASH = 16;
const dashes = (length, shift) => {
  const count = Math.max(2, Math.round(length / DASH));
  return `pathLength="${count * DASH}" stroke-dasharray="${DASH / 2}" stroke-dashoffset="${shift}"`;
};

// The square and the slot, as their files draw them.
const PLACE = { fill: "#c3cad4", stroke: "#a9b3c0" };
const hexagon = radius => `M${Array.from({ length: 6 }, (_, side) => {
  const angle = Math.PI / 3 * side - Math.PI / 2;
  return `${(32 + radius * Math.cos(angle)).toFixed(2)} ${(32 + radius * Math.sin(angle)).toFixed(2)}`;
}).join("L")}Z`;

const lineColor = (color, style) => darkenFor(color, FLOORS[style.floorColor].base, style.lineContrast);

function drawPlaces(goals, style) {
  const slots = goals.itemsAt ?? [];
  const stands = goals.robotAt ? [goals.robotAt] : [];
  if (style.goalLine === "none") {
    const faded = drawing => `<g opacity="${style.placeFill / 100}">${drawing}</g>`;
    return faded(slots.map(place => elementImage("goal-item", ...place)).join("") + stands.map(place => elementImage("goal-stand", ...place)).join(""));
  }
  // The line lies inside the shape, whose size doesn't change with its width.
  const inset = style.lineWidth / 2;
  const look = `fill="${PLACE.fill}" fill-opacity="${style.placeFill / 100}" stroke="${lineColor(PLACE.stroke, style)}" stroke-width="${style.lineWidth}" stroke-linejoin="round"`;
  const isDashed = style.goalLine === "dashed";
  const side = 48 - 2 * inset;
  // A dash on each corner: twelve of them for the square, six for the slot.
  const square = `<rect x="${8 + inset}" y="${8 + inset}" width="${side}" height="${side}" rx="${11 - inset}" ${look} ${isDashed ? dashes(12 * DASH, 13.6) : ""}/>`;
  const slot = `<path d="${hexagon(16.8 - inset)}" ${look} ${isDashed ? dashes(6 * DASH, 4) : ""}/>`;
  return slots.map(([x, y]) => inCell({ x, y }, slot)).join("") + stands.map(([x, y]) => inCell({ x, y }, square)).join("");
}

const STROKE = 28;
const SIDES = { "0,-1": [32, 0], "1,0": [64, 32], "0,1": [32, 64], "-1,0": [0, 32] };
// The stroke of a cell: its round middle and a half toward each of its painted passages.
const isStraight = passages => (passages.includes("0,-1") && passages.includes("0,1")) || (passages.includes("1,0") && passages.includes("-1,0"));
const strokeOf = cell => inCell(cell, (isStraight(cell.passages) ? "" : `<circle cx="32" cy="32" r="${STROKE / 2}" stroke="none"/>`)
  + cell.passages.map(side => `<path d="M32 32L${SIDES[side].join(" ")}" stroke-width="${STROKE}"/>`).join(""));

// The edges of that stroke, open where it goes on to the next cell: from each passage, clockwise,
// to the one that follows, by the number of quarter turns between them.
const CLOCKWISE = Object.keys(SIDES);
function edgesOf({ passages }, radius) {
  const [near, far] = [32 - radius, 32 + radius];
  const quarter = Math.PI / 2 * radius;
  const edges = {
    1: { path: `M${far} 0V${near}H64`, length: 2 * near },
    2: { path: `M${far} 0V64`, length: 64 },
    3: { path: `M${far} 0V32A${radius} ${radius} 0 0 1 32 ${far}H0`, length: 64 + quarter },
    4: { path: `M${far} 0V32A${radius} ${radius} 0 0 1 ${near} 32V0`, length: 64 + 2 * quarter },
  };
  const open = CLOCKWISE.map((side, turn) => passages.includes(side) ? turn : -1).filter(turn => turn >= 0);
  if (open.length === 0) return [{ path: `M32 ${near}a${radius} ${radius} 0 1 1 -.01 0Z`, length: 4 * quarter, turn: 0 }];
  return open.map((turn, index) => ({ ...edges[((open[(index + 1) % open.length] - turn + 3) % 4) + 1], turn }));
}

function drawEdges(cell, style) {
  const color = lineColor(PAINTS[cell.color], style);
  return inCell(cell, edgesOf(cell, (STROKE - style.lineWidth) / 2).map(({ path, length, turn }) =>
    `<path d="${path}" transform="rotate(${turn * 90} 32 32)" ${style.goalLine === "dashed" ? dashes(length, DASH / 4) : ""}/>`).join(""),
  `fill="none" stroke="${color}" stroke-width="${style.lineWidth}"`);
}

const inPaint = (cell, opacity = 1) => `<g fill="${PAINTS[cell.color]}" stroke="${PAINTS[cell.color]}" opacity="${opacity}">${strokeOf(cell)}</g>`;

function drawPaint(paint, style) {
  const cells = [...paint.values()];
  const edges = style.paintLine && style.goalLine !== "none" ? cells.map(cell => drawEdges(cell, { ...style, goalLine: "full" })) : [];
  return cells.map(cell => inPaint(cell)).join("") + edges.join("");
}

// A cell painted with the right color hides its mark.
function drawToPaint(goals, paint, style) {
  const cells = goals.paints.filter(cell => paint.get(`${cell.x},${cell.y}`)?.color !== cell.color);
  return cells.map(cell => inPaint(cell, style.toPaintFill / 100)).join("")
    + (style.goalLine === "none" ? "" : cells.map(cell => drawEdges(cell, style)).join(""));
}
