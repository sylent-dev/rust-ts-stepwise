// The walls: their outline, their front, their rim, and what covers their top.

// The path of the walls drawn: one mass, one block per cell, or a hedge.
function wallPath(ground, style) {
  if (style.shape === "blocks") {
    const half = style.gap / 2;
    return ground.wallCells.map(({ x, y }) =>
      roundedRect(x * CELL + half, y * CELL + half, CELL - style.gap, CELL - style.gap, style.convex)).join("");
  }
  const loops = outlineLoops(ground.isNearWall, ground.width, ground.height);
  return style.shape === "hedge" ? bumpyPath(loops) : roundedPath(loops, style.convex, style.concave);
}

// The patterns of a top, drawn once per cell in dark (`ink`) and light (`white`).
const PATTERNS = {
  grid: `<path d="M0 0H64M0 0V64" class="ink" stroke-width="3"/>`,
  hatch: `<path d="M-8 24L24 -8M-8 40L40 -8M-8 56L56 -8M-8 72L72 -8M8 72L72 8M24 72L72 24M40 72L72 40" class="ink" stroke-width="3"/>`,
  bricks: `<path d="M0 0H64M0 16H64M0 32H64M0 48H64M16 0V16M48 0V16M0 16V32M32 16V32M16 32V48M48 32V48M0 48V64M32 48V64" class="ink" stroke-width="2.4"/>`,
  planks: `<path d="M0 0H64M0 16H64M0 32H64M0 48H64M40 0V16M12 16V32M52 32V48M24 48V64" class="ink" stroke-width="2.2"/><path d="M6 8H26M22 24H44M4 40H34M34 56H54" class="ink" stroke-width="1" stroke-linecap="round"/>`,
  studs: [[17, 16], [47, 16], [17, 46], [47, 46]].map(([x, y]) =>
    `<circle cx="${x - 1}" cy="${y + 2.4}" r="9.5" class="ink-fill"/><circle cx="${x}" cy="${y}" r="9.5" class="white-fill"/>`).join(""),
  roof: [0, 16, 32, 48].map((y, row) => `<path d="${[-1, 0, 1, 2, 3, 4].map(column =>
    `M${column * 16 + (row % 2) * 8} ${y}a8 9 0 0 0 16 0`).join("")}" class="ink" stroke-width="2"/>`).join(""),
  leaves: `<path d="M8 12q5 -7 10 0M34 8q5 -7 10 0M52 24q5 -7 10 0M20 30q5 -7 10 0M4 44q5 -7 10 0M38 44q5 -7 10 0M22 56q5 -7 10 0M52 58q5 -7 10 0" class="white" stroke-width="3" stroke-linecap="round"/><path d="M10 20q4 5 8 0M44 18q4 5 8 0M30 38q4 5 8 0M8 54q4 5 8 0M52 40q4 5 8 0" class="ink" stroke-width="2.6" stroke-linecap="round"/>`,
};

// The shades of a wall: its top, its front and its rim, for the walls near the floor.
function wallShades(style) {
  const { top, front, rim = mix(top, "#ffffff", 0.24) } = WALLS[style.wallColor];
  return { top, front, rim, side: mix(top, front, 0.75) };
}

function drawWalls(ground, style, id) {
  if (ground.wallCells.length === 0) return "";
  const { top, front, rim, side } = wallShades(style);
  const path = wallPath(ground, style);
  const { height, side: relief, rim: rimWidth } = style;
  const area = `x="${-CELL * PAD}" y="${-CELL * PAD}" width="${(ground.width + 2 * PAD) * CELL}" height="${(ground.height + 2 * PAD) * CELL}"`;
  // The top is the outline moved up by the height, kept in the outline: the front stays under it,
  // and never covers the floor. The rim is what the top loses when moved away from the sun.
  const shades = ground.wallCells.filter(({ x, y }) => chance(x, y, 7) * style.variation > 0.5).map(({ x, y }) => {
    const value = chance(x, y, 8) - 0.5;
    return `<rect x="${x * CELL}" y="${y * CELL - height}" width="${CELL}" height="${CELL}" fill="${value > 0 ? "#ffffff" : INK}" opacity="${(Math.abs(value) * 2 * style.variation / 100).toFixed(3)}"/>`;
  }).join("");
  const pattern = PATTERNS[style.pattern];
  return `
    <defs>
      <clipPath id="${id}-wall"><path d="${path}"/></clipPath>
      <clipPath id="${id}-top" clip-path="url(#${id}-wall)"><path d="${path}" transform="translate(${relief} ${-height})"/></clipPath>
      <clipPath id="${id}-flat" clip-path="url(#${id}-top)"><path d="${path}" transform="translate(${-relief} ${rimWidth})"/></clipPath>
      ${pattern ? `<pattern id="${id}-pattern" width="${CELL}" height="${CELL}" y="${-height}" patternUnits="userSpaceOnUse">${pattern}</pattern>` : ""}
    </defs>
    ${style.shape === "blocks" ? `<path d="${roundedPath(outlineLoops(ground.isNearWall, ground.width, ground.height), style.convex, style.concave)}" fill="${mix(front, INK, 0.45)}"/>` : ""}
    <path d="${path}" fill="${front}"/>
    <g clip-path="url(#${id}-wall)">${drawFronts(ground, style, front)}</g>
    <rect ${area} fill="${relief > 0 && height === 0 ? side : rim}" clip-path="url(#${id}-top)"/>
    <g clip-path="url(#${id}-flat)">
      <rect ${area} fill="${top}"/>
      ${shades}
      ${pattern ? `<rect ${area} fill="url(#${id}-pattern)" opacity="${style.patternStrength / 100}"/>` : ""}
      ${style.fineGridWalls ? `<g transform="translate(0 ${-height})">${drawFineGrid(ground.wallCells, markColor(top), style.fineGrid, true)}</g>` : ""}
      ${style.decor === "none" ? "" : drawDecor(ground, style, top)}
    </g>`;
}

// What the front of a wall shows, where it is tall enough: the windows of a house, some lit, or
// the joints of its planks.
function drawFronts(ground, style, front) {
  if (style.front === "plain" || style.height < 8) return "";
  const cells = ground.wallCells.filter(({ x, y }) => style.shape === "blocks" || !ground.isNearWall(x, y + 1));
  return cells.map(({ x, y }) => {
    const top = (y + 1) * CELL - style.height;
    if (style.front === "planks") {
      return `<path d="M${x * CELL + 16} ${top}v${style.height}M${x * CELL + 32} ${top}v${style.height}M${x * CELL + 48} ${top}v${style.height}" stroke="${mix(front, INK, 0.35)}" stroke-width="1.6"/>`;
    }
    const size = Math.min(style.height - 7, 11);
    return [13, 27, 41].map((left, index) =>
      `<rect x="${x * CELL + left}" y="${top + (style.height - size) / 2}" width="10" height="${size}" rx="1.5" fill="${chance(x, y, 20 + index) < 0.3 ? "#ffe2a0" : mix(front, INK, 0.4)}"/>`).join("");
  }).join("");
}

// The shadow of the walls: their outline moved away from the sun, at the top right, drawn in a few
// steps so that it touches them. One group, so that two shadows never make a darker overlap.
function drawShadows(ground, style, shape) {
  if (style.shadow === 0 || style.shadowStrength === 0) return "";
  if (ground.wallCells.length === 0 && style.border === 0) return "";
  // The gaps between two blocks are too thin to let the light through.
  const path = wallPath(ground, style.shape === "blocks" ? { ...style, shape: "mass" } : style);
  const offset = style.shadow * Math.SQRT1_2;
  // Today's shadow is the wall itself, moved once.
  const steps = style.convex === 0 && style.shadow <= 10 ? 1 : 6;
  const fromBorder = offset * borderReach(style);
  const border = style.border > 0 ? `<path d="${aroundPath(ground, shape)}" fill-rule="evenodd" transform="translate(${-fromBorder} ${fromBorder})"/>` : "";
  return `<g fill="${INK}" opacity="${style.shadowStrength / 100}">${border}${Array.from({ length: steps }, (_, step) => {
    const moved = offset * (step + 1) / steps;
    return `<path d="${path}" transform="translate(${-moved} ${moved})"/>`;
  }).join("")}</g>`;
}
