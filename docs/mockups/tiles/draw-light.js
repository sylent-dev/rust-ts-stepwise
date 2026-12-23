// The sunlight: patches of warm light over the ground, a light shade around them. The sun is at the
// top right, as for the shadows. A white floor can't get lighter, so the shade is what shows the
// light there; on the dark walls, the warm color does.

// Every light draws its shapes in one color, for a mask: white where the light falls, or black to
// take it out of the shade. The lengths follow `size`, 1 as drawn.
const LIGHTS = {
  // One large glow that comes in by the corner of the sun.
  glow: ({ width, height, size, color, id }) => {
    const radius = Math.hypot(width, height) * 0.85 * size;
    return `<radialGradient id="${id}-glow" gradientUnits="userSpaceOnUse" cx="${width * 0.92}" cy="${height * 0.04}" r="${radius}"><stop offset="0" stop-color="${color}"/><stop offset=".35" stop-color="${color}" stop-opacity=".62"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
      <rect x="${-width}" y="${-height}" width="${width * 3}" height="${height * 3}" fill="url(#${id}-glow)"/>`;
  },
  // Slanted rays, wide and thin, that fade away from the sun.
  rays: ({ width, height, size, color, id }) => {
    const reach = width + height;
    const bands = [];
    for (let start = -CELL * 0.5, index = 0; start < reach; index++) {
      const wide = CELL * size * (0.45 + chance(index, 3, 40) * 1.5);
      bands.push(`<path d="M${start + CELL * 2} ${-CELL * 2}h${wide}L${start + wide - height - CELL * 2} ${height + CELL * 2}h${-wide}Z" opacity="${(0.6 + chance(index, 5, 41) * 0.4).toFixed(2)}"/>`);
      start += wide + CELL * size * (0.6 + chance(index, 4, 42) * 1.7);
    }
    return `<linearGradient id="${id}-rays" gradientUnits="userSpaceOnUse" x1="${width}" y1="0" x2="${width - reach * 0.55}" y2="${reach * 0.55}"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity=".35"/></linearGradient>
      <g fill="url(#${id}-rays)">${bands.join("")}</g>`;
  },
  // The light of tall windows, cut by their bars and slanted by the sun.
  windows: ({ width, height, size, color }) => {
    const [pane, tall, bar] = [CELL * 1.05 * size, CELL * 1.2 * size, CELL * 0.16 * size];
    const [stepX, stepY] = [CELL * 5.2 * size, CELL * 4.4 * size];
    const panes = [];
    for (let row = -1; row * stepY < height + stepY; row++) for (let column = -1; column * stepX < width + stepX * 2; column++) {
      const x = column * stepX + (row % 2) * stepX * 0.45 + CELL * 1.6;
      const y = row * stepY + CELL * 0.5;
      const cells = [0, 1].flatMap(across => [0, 1].map(down => `<rect x="${across * (pane + bar)}" y="${down * (tall + bar)}" width="${pane}" height="${tall}"/>`));
      panes.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) matrix(1 .12 -.55 1 0 0)">${cells.join("")}</g>`);
    }
    return `<g fill="${color}">${panes.join("")}</g>`;
  },
  // The light that falls through the leaves of a tree: spots of every size, in clusters.
  leaves: ({ width, height, size, color }) => {
    const step = CELL * 0.52 * size;
    const spots = [[], []];
    for (let row = -1; row * step < height + step; row++) for (let column = -1; column * step < width + step; column++) {
      // Some parts of the map get more light than others.
      const open = chance(Math.floor(column / 5), Math.floor(row / 5), 50);
      if (chance(column, row, 51) > 0.22 + open * 0.55) continue;
      const radius = step * (0.28 + chance(column, row, 52) ** 2 * 0.95);
      const x = (column + chance(column, row, 53)) * step;
      const y = (row + chance(column, row, 54)) * step;
      spots[(column + row) & 1].push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${radius.toFixed(1)}" ry="${(radius * 0.78).toFixed(1)}" transform="rotate(-45 ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
    }
    return `<g fill="${color}"><g>${spots[0].join("")}</g><g class="is-other">${spots[1].join("")}</g></g>`;
  },
};

// The values that suit each light, taken with it when it is picked.
const LIGHT_VALUES = {
  glow: { sunStrength: 32, sunShade: 9, sunWarmth: 55, sunSize: 100, sunSoftness: 0 },
  rays: { sunStrength: 24, sunShade: 8, sunWarmth: 50, sunSize: 130, sunSoftness: 7 },
  windows: { sunStrength: 26, sunShade: 8, sunWarmth: 50, sunSize: 100, sunSoftness: 2.5 },
  leaves: { sunStrength: 22, sunShade: 8, sunWarmth: 45, sunSize: 70, sunSoftness: 6 },
};

const lightArea = ground => `x="${-CELL * 2}" y="${-CELL * 2}" width="${(ground.width + 4) * CELL}" height="${(ground.height + 4) * CELL}"`;

// The two masks: where the light falls, and everywhere else.
function lightMasks(ground, style, id) {
  if (style.sun === "none") return "";
  const area = lightArea(ground);
  const shapes = (color, name) => `<g class="${style.sunMoves ? "is-swaying" : ""}">${LIGHTS[style.sun]({ width: ground.width * CELL, height: ground.height * CELL, size: style.sunSize / 100, color, id: `${id}-${name}` })}</g>`;
  const blur = style.sunSoftness > 0 ? `filter="url(#${id}-soft)"` : "";
  return `${blur && `<filter id="${id}-soft" filterUnits="userSpaceOnUse" ${area}><feGaussianBlur stdDeviation="${style.sunSoftness}"/></filter>`}
    <mask id="${id}-lit" maskUnits="userSpaceOnUse" ${area}><g ${blur}>${shapes("#ffffff", "lit")}</g></mask>
    <mask id="${id}-shaded" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="#ffffff"/><g ${blur}>${shapes("#000000", "shaded")}</g></mask>`;
}

// The light on the floor, or on the top of the walls. `raised` is their height: the light falls a
// little nearer to the sun there, so that a patch breaks at the edge of a wall.
function drawLight(ground, style, id, raised = 0) {
  if (style.sun === "none") return "";
  const area = lightArea(ground);
  const warm = mix("#ffffff", "#ffbe4d", style.sunWarmth / 100);
  return `<g transform="translate(${raised} ${-raised})">
    <rect ${area} fill="#1d2b4d" opacity="${style.sunShade / 100}" mask="url(#${id}-shaded)"/>
    <rect ${area} fill="${warm}" opacity="${style.sunStrength / 100}" mask="url(#${id}-lit)"/></g>`;
}
