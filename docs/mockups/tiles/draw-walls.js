// The walls: their outline, their front, their rim and their top.

const wallPath = (ground, style) => roundedPath(outlineLoops(ground.isWall, ground.width, ground.height), style.convex, style.concave);

function drawWalls(ground, style, id) {
  if (ground.wallCells.length === 0) return "";
  const { top, front, rim } = WALLS[style.wallColor];
  const path = wallPath(ground, style);
  const { height } = style;
  const area = `x="${-CELL * PAD}" y="${-CELL * PAD}" width="${(ground.width + 2 * PAD) * CELL}" height="${(ground.height + 2 * PAD) * CELL}"`;
  const shades = ground.wallCells.filter(({ x, y }) => chance(x, y, 7) * style.variation > 0.5).map(({ x, y }) => {
    const value = chance(x, y, 8) - 0.5;
    return `<rect x="${x * CELL}" y="${y * CELL - height}" width="${CELL}" height="${CELL}" fill="${value > 0 ? "#ffffff" : INK}" opacity="${(Math.abs(value) * 2 * style.variation / 100).toFixed(3)}"/>`;
  }).join("");
  // The top is the outline moved up by the height, kept in the outline: the front stays under it,
  // and never covers the floor. The rim is what the top loses when moved down.
  return `
    <defs>
      <clipPath id="${id}-wall"><path d="${path}"/></clipPath>
      <clipPath id="${id}-top" clip-path="url(#${id}-wall)"><path d="${path}" transform="translate(0 ${-height})"/></clipPath>
      <clipPath id="${id}-flat" clip-path="url(#${id}-top)"><path d="${path}" transform="translate(0 ${style.rim})"/></clipPath>
      <pattern id="${id}-cells" width="${CELL}" height="${CELL}" y="${-height}" patternUnits="userSpaceOnUse"><path d="M0 0H64M0 0V64" fill="none" stroke="${INK}" stroke-width="3"/></pattern>
    </defs>
    <path d="${path}" fill="${front}"/>
    <rect ${area} fill="${rim}" clip-path="url(#${id}-top)"/>
    <g clip-path="url(#${id}-flat)">
      <rect ${area} fill="${top}"/>
      ${shades}
      <rect ${area} fill="url(#${id}-cells)" opacity="${style.wallCells / 100}"/>
    </g>`;
}

// The shadow of the walls: their outline moved away from the sun, at the top right, drawn in a few
// steps so that it touches them. One group, so that two shadows never make a darker overlap.
function drawShadows(ground, style) {
  if (ground.wallCells.length === 0 || style.shadow === 0 || style.shadowStrength === 0) return "";
  const path = wallPath(ground, style);
  const offset = style.shadow * Math.SQRT1_2;
  // The shadow before step 32 is the wall itself, moved once.
  const steps = style.convex === 0 && style.shadow <= 10 ? 1 : 6;
  return `<g fill="${INK}" opacity="${style.shadowStrength / 100}">${Array.from({ length: steps }, (_, step) => {
    const moved = offset * (step + 1) / steps;
    return `<path d="${path}" transform="translate(${-moved} ${moved})"/>`;
  }).join("")}</g>`;
}
