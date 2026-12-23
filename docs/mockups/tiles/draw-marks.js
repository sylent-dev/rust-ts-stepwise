// The goal marks: the square where the robot ends, the slot of an item and the paint to do.

const file = name => `world-elements/daylight/${name}.svg`;
const elementImage = (name, x, y) => `<image href="${file(name)}" x="${x * CELL}" y="${y * CELL}" width="${CELL}" height="${CELL}"/>`;

const hexagon = (radius, attributes) => `<path d="${Array.from({ length: 6 }, (_, side) => {
  const angle = Math.PI / 3 * side - Math.PI / 2;
  return `${side === 0 ? "M" : "L"}${(32 + radius * Math.cos(angle)).toFixed(2)} ${(32 + radius * Math.sin(angle)).toFixed(2)}`;
}).join("")}Z" stroke-linejoin="round" ${attributes}/>`;
const square = (inset, radius, attributes) => `<rect x="${inset}" y="${inset}" width="${CELL - 2 * inset}" height="${CELL - 2 * inset}" rx="${radius}" ${attributes}/>`;

// The looks of the square and of the slot, from the color of the floor and of what marks it.
const SQUARES = {
  outlined: ({ base, mark, line }) => ({
    square: square(8, 11, `fill="${mix(base, mark, 0.1)}" stroke="${line}" stroke-width="3.5"`),
    slot: hexagon(16.5, `fill="${mix(base, mark, 0.1)}" stroke="${line}" stroke-width="3.5"`),
  }),
  // A hole: its top side in the shade, its bottom side in the light.
  recess: ({ base, mark, line }) => ({
    square: square(7, 12, `fill="${line}"`) + `<path d="${roundedRect(7, 14, 50, 43, 12)}" fill="${mix(base, mark, 0.26)}"/>` + `<path d="M12 56.5q3 2 7 2H45q4 0 7 -2" stroke="${mix(base, "#ffffff", 0.75)}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    slot: hexagon(17.5, `fill="${line}"`) + `<g transform="translate(0 3)">${hexagon(14.5, `fill="${mix(base, mark, 0.26)}"`)}</g>`,
  }),
  // The marks of a landing pad: the square, pale, held by its four corners.
  pad: ({ base, mark, line }) => ({
    square: square(9, 10, `fill="${mix(base, mark, 0.1)}"`) + `<path d="M8 22V17a9 9 0 0 1 9 -9H22M42 8H47a9 9 0 0 1 9 9V22M56 42V47a9 9 0 0 1 -9 9H42M22 56H17a9 9 0 0 1 -9 -9V42" fill="none" stroke="${line}" stroke-width="4.5" stroke-linecap="round"/><circle cx="32" cy="32" r="3.5" fill="${line}"/>`,
    slot: hexagon(16, `fill="${mix(base, mark, 0.1)}"`) + `<path d="M25 19.4L32 15.4L39 19.4M46.4 32V40L39 44.4M25 44.4L18 40.4V32" fill="none" stroke="${line}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  }),
  // The robot goes home to charge: a flash in the square, hidden once it stands there.
  dock: ({ base, mark, line }) => ({
    square: square(8, 11, `fill="${mix(base, mark, 0.1)}" stroke="${line}" stroke-width="3"`) + `<path d="M35 18L24 34H31.5L28.5 46L40 29.5H32.5Z" fill="${line}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>`,
    slot: hexagon(16.5, `fill="${mix(base, mark, 0.1)}" stroke="${line}" stroke-width="3"`) + hexagon(5, `fill="${line}"`),
  }),
};

function drawPlaces(goals, style) {
  const { base } = FLOORS[style.floorColor];
  const mark = markColor(base);
  const look = SQUARES[style.square]?.({ base, mark, line: mix(base, mark, style.markInk / 100) });
  const at = ([x, y], drawing) => `<g transform="translate(${x * CELL} ${y * CELL})">${drawing}</g>`;
  const slots = (goals.itemsAt ?? []).map(place => look ? at(place, look.slot) : elementImage("goal-item", ...place));
  const stand = goals.robotAt && (look ? at(goals.robotAt, look.square) : elementImage("goal-stand", ...goals.robotAt));
  return slots.join("") + (stand ? `<g class="${style.breathe ? "is-breathing" : ""}">${stand}</g>` : "");
}

const SIDES = { "0,-1": [32, 0], "1,0": [64, 32], "0,1": [32, 64], "-1,0": [0, 32] };
// The stroke of a cell: its round middle and a half toward each of its painted passages.
// `past` goes on over the border, where two halves of one color would let their edge show.
const isStraight = passages => (passages.includes("0,-1") && passages.includes("0,1")) || (passages.includes("1,0") && passages.includes("-1,0"));
const strokeOf = ({ x, y, passages }, width, past = 0) => `<g transform="translate(${x * CELL} ${y * CELL})">${isStraight(passages) ? "" : `<circle cx="32" cy="32" r="${width / 2}" stroke="none"/>`}${
  passages.map(side => `<path d="M32 32L${SIDES[side].map(value => value + Math.sign(value - 32) * past).join(" ")}" stroke-width="${width}"/>`).join("")}</g>`;
const STROKE = 28;

// The paint to do, in one color: its cells joined as the paint will be.
function drawToPaint(color, cells, style, id) {
  if (cells.length === 0) return "";
  const shape = width => cells.map(cell => strokeOf(cell, width, 1)).join("");
  const fill = (shade, opacity) => `<g fill="${shade}" stroke="${shade}" opacity="${opacity}">${shape(STROKE)}</g>`;
  if (style.toPaint === "today") {
    // Each cell faint on its own, as the application draws it.
    return cells.map(cell => `<g fill="${PAINTS[color]}" stroke="${PAINTS[color]}" opacity="${style.toPaintFill / 100}">${strokeOf(cell, STROKE)}</g>`).join("");
  }
  const outline = luminance(FLOORS[style.floorColor].base) < 0.2 ? mix(PAINTS[color], "#ffffff", 0.3) : PAINT_OUTLINES[color];
  const pale = fill(PAINTS[color], style.toPaintFill / 100);
  if (style.toPaint === "dashed") {
    return pale + `<g stroke="${outline}" stroke-width="4" fill="${outline}">${cells.map(({ x, y, passages }) =>
      `<g transform="translate(${x * CELL} ${y * CELL})">${passages.length === 0 ? `<circle cx="32" cy="32" r="4" stroke="none"/>` : passages.map(side =>
        `<path d="M32 32L${SIDES[side].join(" ")}" stroke-dasharray="4 8 8 8 4"/>`).join("")}</g>`).join("")}</g>`;
  }
  const area = `x="-64" y="-64" width="1400" height="1100"`;
  const mask = `<mask id="${id}-ring" maskUnits="userSpaceOnUse" ${area}><g fill="#fff" stroke="#fff">${shape(STROKE)}</g><g fill="#000" stroke="#000">${shape(STROKE - 5)}</g></mask>`;
  const ring = `<rect ${area} fill="${outline}" mask="url(#${id}-ring)"/>`;
  if (style.toPaint === "outlined") return pale + mask + ring;
  return `<defs><pattern id="${id}-stripes" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="12" fill="${PAINTS[color]}"/></pattern>
    <mask id="${id}-stroke" maskUnits="userSpaceOnUse" ${area}><g fill="#fff" stroke="#fff">${shape(STROKE)}</g></mask></defs>
    <rect ${area} fill="url(#${id}-stripes)" opacity="${style.toPaintFill / 100}" mask="url(#${id}-stroke)"/>${mask}${ring}`;
}
