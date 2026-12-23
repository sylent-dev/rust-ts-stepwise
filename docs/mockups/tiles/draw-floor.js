// The floor: its cells, the line every five cells and its wear.

const cellRect = ({ x, y }, attributes) => `<rect x="${x * CELL}" y="${y * CELL}" width="${CELL}" height="${CELL}" ${attributes}/>`;

// Very thin lines that cut each cell into 16 squares, four by four. `borders` draws the edges of
// the cells too, where nothing else does.
const FINE_LINES = [16, 32, 48];
function drawFineGrid(cells, color, strength, borders) {
  if (strength === 0) return "";
  const lines = borders ? [0, ...FINE_LINES] : FINE_LINES;
  // Half a unit further, so that a line fills one pixel at the full size of a cell.
  const path = cells.map(({ x, y }) => lines.map(line =>
    `M${x * CELL + line + 0.5} ${y * CELL}v${CELL}M${x * CELL} ${y * CELL + line + 0.5}h${CELL}`).join("")).join("");
  return `<path d="${path}" fill="none" stroke="${color}" stroke-width="1" opacity="${strength / 100}"/>`;
}

// `sunlight` lies on the bare floor, under the checkerboard and the lines, which it would wash out.
function drawFloor(ground, style, sunlight) {
  const { base, line } = FLOORS[style.floorColor];
  const mark = markColor(base);
  const lineColor = mix(base, line, style.line / 100);
  const parts = [];

  if (style.floorPattern === "slabs") {
    const half = style.slabGap / 2;
    parts.push(...ground.floors.map(cell => cellRect(cell, `fill="${mix(base, line, style.line / 100 * 1.5)}"`)));
    parts.push(`<path fill="${base}" d="${ground.floors.map(({ x, y }) =>
      roundedRect(x * CELL + half, y * CELL + half, CELL - 2 * half, CELL - 2 * half, style.slabRadius)).join("")}"/>`);
  } else {
    parts.push(...ground.floors.map(cell => cellRect(cell, `fill="${base}"`)));
  }

  parts.push(sunlight);

  // The shades of the cells, clipped to the slabs so that the joints stay clean.
  const inset = style.floorPattern === "slabs" ? style.slabGap / 2 : 0;
  const radius = style.floorPattern === "slabs" ? style.slabRadius : 0;
  for (const { x, y } of ground.floors) {
    const isDark = (x + y) % 2 === 0;
    const cover = (color, strength) => {
      if (strength > 0) parts.push(`<path fill="${color}" opacity="${strength.toFixed(3)}" d="${roundedRect(x * CELL + inset, y * CELL + inset, CELL - 2 * inset, CELL - 2 * inset, radius)}"/>`);
    };
    cover(mark, (isDark ? style.checker / 100 : 0) + chance(x, y, 1) * style.floorVariation / 100);
    cover(CHECKER_TINT, isDark ? style.checkerTint / 100 : 0);
  }

  parts.push(drawFineGrid(ground.floors, mark, style.fineGrid, style.floorPattern === "crosses" || style.floorPattern === "dots"));

  if (style.floorPattern === "lines") {
    parts.push(`<g fill="none" stroke="${lineColor}">${ground.floors.map(({ x, y }) =>
      `<rect x="${x * CELL + 0.5}" y="${y * CELL + 0.5}" width="${CELL - 1}" height="${CELL - 1}"/>`).join("")}</g>`);
  }
  if (style.floorPattern === "crosses" || style.floorPattern === "dots") {
    const corners = new Set(ground.floors.flatMap(({ x, y }) => [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]].map(String)));
    parts.push([...corners].map(key => key.split(",").map(value => value * CELL)).map(([x, y]) => style.floorPattern === "dots"
      ? `<circle cx="${x}" cy="${y}" r="3" fill="${lineColor}"/>`
      : `<path d="M${x - 8} ${y}h16M${x} ${y - 8}v16" stroke="${lineColor}" stroke-width="2" stroke-linecap="round"/>`).join(""));
  }

  parts.push(drawScuffs(ground, style, mix(base, mark, 0.16)));

  // Counted from the cell at the bottom left, as `fiveLines` of the application.
  if (style.five > 0) {
    parts.push(`<g fill="${mark}" opacity="${style.five / 100}">${ground.floors.flatMap(({ x, y }) => {
      const up = ground.height - 1 - y;
      const rects = [];
      const rect = (left, top, width, height) => rects.push(`<rect x="${left}" y="${top}" width="${width}" height="${height}"/>`);
      if (x > 0 && x % 5 === 0) rect(x * CELL, y * CELL, 2.25, CELL);
      if (x % 5 === 4) rect((x + 1) * CELL - 2.25, y * CELL, 2.25, CELL);
      if (up > 0 && up % 5 === 0) rect(x * CELL, (y + 1) * CELL - 2.25, CELL, 2.25);
      if (up % 5 === 4) rect(x * CELL, y * CELL, CELL, 2.25);
      return rects;
    }).join("")}</g>`);
  }
  return parts.join("");
}

// The wear of a floor: two scratches, a few grains or a chip, small and pale, on some cells only.
const SCUFFS = [
  color => `<path d="M-9 4L-2 -3M-3 6L6 -3" stroke="${color}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
  color => `<g fill="${color}"><circle cx="-6" cy="2" r="1.5"/><circle cx="1" cy="-4" r="1.1"/><circle cx="6" cy="3" r="1.8"/></g>`,
  color => `<path d="M-8 -3L-2 1L1 -2L8 4" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`,
];

const drawScuffs = (ground, style, color) => ground.floors.filter(({ x, y }) => chance(x, y, 2) < style.scuffs / 100).map(({ x, y }) => {
  const place = salt => 14 + chance(x, y, salt) * 36;
  const kind = SCUFFS[Math.floor(chance(x, y, 3) * SCUFFS.length)];
  return `<g transform="translate(${(x * CELL + place(4)).toFixed(1)} ${(y * CELL + place(5)).toFixed(1)}) rotate(${Math.round(chance(x, y, 6) * 360)})">${kind(color)}</g>`;
}).join("");
