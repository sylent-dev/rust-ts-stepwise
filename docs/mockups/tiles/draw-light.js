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

// The walls moved away from the sun step by step: near a wall every step lies on the others, far
// from it the last ones alone, so that the shade fades as it goes.
function spreadWalls(ground, style, color, strength) {
  if (ground.wallCells.length === 0) return "";
  const path = wallPath(ground, style.shape === "blocks" ? { ...style, shape: "mass" } : style);
  return `<g fill="${color}">${Array.from({ length: SHADE_STEPS }, (_, step) => {
    const moved = style.softReach * (step + 1) / SHADE_STEPS * Math.SQRT1_2;
    return `<path d="${path}" transform="translate(${-moved.toFixed(2)} ${moved.toFixed(2)})" opacity="${(strength / SHADE_STEPS).toFixed(4)}"/>`;
  }).join("")}</g>`;
}

function lightDefs(ground, style, id) {
  if (!isLit(style)) return "";
  const area = lightArea(ground);
  const [width, height] = [ground.width * CELL, ground.height * CELL];
  const blur = (name, size) => `<filter id="${id}-${name}" filterUnits="userSpaceOnUse" ${area}><feGaussianBlur stdDeviation="${size}"/></filter>`;
  return `${blur("soft", style.softness)}${blur("foot", 7)}
    <mask id="${id}-sunny" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="#ffffff"/><g filter="url(#${id}-soft)">${spreadWalls(ground, style, "#000000", 2)}</g></mask>
    <linearGradient id="${id}-sweep" gradientUnits="userSpaceOnUse" x1="${width}" y1="0" x2="${(width - height) / 2}" y2="${(width + height) / 2}"><stop offset=".1" stop-color="${SHADE}" stop-opacity="0"/><stop offset="1" stop-color="${SHADE}"/></linearGradient>`;
}

// Drawn by the floor, so under the paint, whose colors carry a meaning: the sun never changes them.
function drawSunlight(ground, style, id) {
  if (style.sunlight === 0) return "";
  const color = mix("#ffffff", "#ffd08a", style.sunWarmth / 100);
  return `<rect ${lightArea(ground)} fill="${color}" opacity="${style.sunlight / 100}" mask="url(#${id}-sunny)"/>`;
}

// Over the paint, as the shadows of the walls.
function drawSoftShade(ground, style, id) {
  if (!isLit(style)) return "";
  const foot = ground.wallCells.length > 0 && style.footShade > 0
    ? `<path d="${wallPath(ground, style)}" fill="${SHADE}" opacity="${style.footShade / 100}" filter="url(#${id}-foot)"/>` : "";
  return `${style.sweep > 0 ? `<rect ${lightArea(ground)} fill="url(#${id}-sweep)" opacity="${style.sweep / 100}"/>` : ""}
    ${style.softShade > 0 ? `<g filter="url(#${id}-soft)">${spreadWalls(ground, style, SHADE, style.softShade / 100)}</g>` : ""}${foot}`;
}
