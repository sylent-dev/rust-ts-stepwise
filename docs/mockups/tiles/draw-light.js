// The light on the floor, which follows the walls: a soft shade goes on past their shadows and
// gathers at their foot, and what the walls leave to the sun, at the top right, is a little lighter.
// All of it stays under the walls, so that only the floor shows it.

const SHADE = "#26314d";
const SHADE_STEPS = 10;

// The three doses compared at the top of the page.
const DOSES = {
  hint: { title: "Barely there", values: { softShade: 5, footShade: 4, sunlight: 40, sweep: 2 } },
  faint: { title: "Very light", values: { softShade: 9, footShade: 7, sunlight: 60, sweep: 3 } },
  light: { title: "Light", values: { softShade: 14, footShade: 11, sunlight: 80, sweep: 5 } },
};

const isLit = style => style.softShade > 0 || style.footShade > 0 || style.sunlight > 0 || style.sweep > 0;
const lightArea = ground => `x="${-CELL * 2}" y="${-CELL * 2}" width="${(ground.width + 4) * CELL}" height="${(ground.height + 4) * CELL}"`;

// What lies around the map, as one shape: the low border that holds it, seen from the floor.
const aroundPath = (ground, shape) => `M${-CELL * 2} ${-CELL * 2}h${(ground.width + 4) * CELL}v${(ground.height + 4) * CELL}h${-(ground.width + 4) * CELL}Z${shape}`;
// The border is lower than the walls: its shade goes less far.
const borderReach = style => Math.min(1, 0.2 + style.border / 20);

// The walls moved away from the sun step by step: near a wall every step lies on the others, far
// from it the last ones alone, so that the shade fades as it goes.
function spreadWalls(ground, style, color, strength, shape) {
  const spread = (path, reach) => Array.from({ length: SHADE_STEPS }, (_, step) => {
    const moved = reach * (step + 1) / SHADE_STEPS * Math.SQRT1_2;
    return `<path d="${path}" transform="translate(${-moved.toFixed(2)} ${moved.toFixed(2)})" opacity="${(strength / SHADE_STEPS).toFixed(4)}"/>`;
  }).join("");
  const walls = ground.wallCells.length > 0 ? spread(wallPath(ground, style.shape === "blocks" ? { ...style, shape: "mass" } : style), style.softReach) : "";
  const border = style.border > 0 ? spread(aroundPath(ground, shape), style.softReach * borderReach(style)) : "";
  return `<g fill="${color}" fill-rule="evenodd">${walls}${border}</g>`;
}

// Where the sun shows: everywhere, or beside what gives shade alone, so that a map without any keeps
// the color of its floor.
function sunnyPlaces(ground, style, id, shape) {
  const area = lightArea(ground);
  if (!style.sunBeside) return `<rect ${area} fill="#ffffff"/>`;
  const walls = ground.wallCells.length > 0 ? `<path d="${wallPath(ground, style)}"/>` : "";
  const border = style.border > 0 ? `<path d="${aroundPath(ground, shape)}" fill-rule="evenodd"/>` : "";
  const places = `<g fill="#ffffff" filter="url(#${id}-beside)">${walls}${border}</g>`;
  return `<rect ${area} fill="#000000"/>${places}${places}`;
}

function lightDefs(ground, style, id, shape) {
  if (!isLit(style)) return "";
  const area = lightArea(ground);
  const [width, height] = [ground.width * CELL, ground.height * CELL];
  const blur = (name, size) => `<filter id="${id}-${name}" filterUnits="userSpaceOnUse" ${area}><feGaussianBlur stdDeviation="${size}"/></filter>`;
  return `${blur("soft", style.softness)}${blur("foot", 7)}${blur("beside", 60)}
    <mask id="${id}-sunny" maskUnits="userSpaceOnUse" ${area}>${sunnyPlaces(ground, style, id, shape)}<g filter="url(#${id}-soft)">${spreadWalls(ground, style, "#000000", 2, shape)}</g></mask>
    <linearGradient id="${id}-sweep" gradientUnits="userSpaceOnUse" x1="${width}" y1="0" x2="${(width - height) / 2}" y2="${(width + height) / 2}"><stop offset=".1" stop-color="${SHADE}" stop-opacity="0"/><stop offset="1" stop-color="${SHADE}"/></linearGradient>`;
}

// Drawn by the floor, so under the paint, whose colors carry a meaning: the sun never changes them.
function drawSunlight(ground, style, id) {
  if (style.sunlight === 0) return "";
  const color = mix("#ffffff", "#ffd08a", style.sunWarmth / 100);
  return `<rect ${lightArea(ground)} fill="${color}" opacity="${style.sunlight / 100}" mask="url(#${id}-sunny)"/>`;
}

// Over the paint, as the shadows of the walls.
function drawSoftShade(ground, style, id, shape) {
  if (!isLit(style)) return "";
  // A sun kept beside the walls leaves a map without any as it is.
  if (style.sunBeside && ground.wallCells.length === 0 && style.border === 0) return "";
  const footOf = path => `<path d="${path}" fill="${SHADE}" fill-rule="evenodd" opacity="${style.footShade / 100}" filter="url(#${id}-foot)"/>`;
  const foot = style.footShade === 0 ? ""
    : (ground.wallCells.length > 0 ? footOf(wallPath(ground, style)) : "") + (style.border > 0 ? footOf(aroundPath(ground, shape)) : "");
  return `${style.sweep > 0 ? `<rect ${lightArea(ground)} fill="url(#${id}-sweep)" opacity="${style.sweep / 100}"/>` : ""}
    ${style.softShade > 0 ? `<g filter="url(#${id}-soft)">${spreadWalls(ground, style, SHADE, style.softShade / 100, shape)}</g>` : ""}${foot}`;
}
