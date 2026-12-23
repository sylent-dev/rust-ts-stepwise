// The paint, and the goal marks: the square where the robot ends, the slot of an item and the paint
// to do.

const file = name => `world-elements/daylight/${name}.svg`;
const elementImage = (name, x, y) => `<image href="${file(name)}" x="${x * CELL}" y="${y * CELL}" width="${CELL}" height="${CELL}"/>`;

const drawPlaces = ({ itemsAt = [], robotAt }) => itemsAt.map(place => elementImage("goal-item", ...place)).join("")
  + (robotAt ? elementImage("goal-stand", ...robotAt) : "");

const drawPaint = paint => drawStrokes([...paint.values()]);

// A cell painted with the right color hides its mark.
const drawToPaint = (goals, paint) =>
  drawStrokesToPaint(goals.paints.filter(cell => paint.get(`${cell.x},${cell.y}`)?.color !== cell.color));
