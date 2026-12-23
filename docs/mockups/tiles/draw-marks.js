// The paint, and the goal marks: the square where the robot ends, the slot of an item and the paint
// to do.

const file = name => `world-elements/daylight/${name}.svg`;
const elementImage = (name, x, y) => `<image href="${file(name)}" x="${x * CELL}" y="${y * CELL}" width="${CELL}" height="${CELL}"/>`;

const drawPlaces = ({ itemsAt = [], robotAt }) => itemsAt.map(place => elementImage("goal-item", ...place)).join("")
  + (robotAt ? elementImage("goal-stand", ...robotAt) : "");

const STROKE = 28;
const SIDES = { "0,-1": [32, 0], "1,0": [CELL + UNDER_NEIGHBOR, 32], "0,1": [32, CELL + UNDER_NEIGHBOR], "-1,0": [0, 32] };
// The stroke of a cell: its round middle and a half toward each of its painted passages.
const strokeOf = ({ x, y, passages }) => `<g transform="translate(${x * CELL} ${y * CELL})"><circle cx="32" cy="32" r="${STROKE / 2}" stroke="none"/>${
  passages.map(side => `<path d="M32 32L${SIDES[side].join(" ")}" stroke-width="${STROKE}"/>`).join("")}</g>`;

const inPaint = cell => `<g fill="${PAINTS[cell.color]}" stroke="${PAINTS[cell.color]}">${strokeOf(cell)}</g>`;

// Row by row from the top left, so that each half goes under the one of its neighbor.
const drawPaint = paint => [...paint.values()].sort((a, b) => a.y - b.y || a.x - b.x).map(inPaint).join("");

// How strong the paint to do is, of the paint itself.
const TO_PAINT = 0.35;
// A cell painted with the right color hides its mark. One group is translucent, not each stroke, so
// that two halves never make a darker overlap.
const drawToPaint = (goals, paint) => `<g opacity="${TO_PAINT}">${
  goals.paints.filter(cell => paint.get(`${cell.x},${cell.y}`)?.color !== cell.color).map(inPaint).join("")}</g>`;
