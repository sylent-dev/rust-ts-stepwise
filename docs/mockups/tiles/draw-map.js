// A map in one SVG: the board, the floor, the paint, the marks, the shadows, the walls, then the
// items and the robot. Everything can be drawn by the application the same way.

// What the drawing needs to know of the cells of a map: outside, a cell is as the nearest one of
// the map, so that a wall of the border goes on past it.
function groundOf(rows, style) {
  const [width, height] = [rows[0].length, rows.length];
  const clamp = (value, last) => Math.min(Math.max(value, 0), last);
  const isWall = (x, y) => rows[clamp(y, height - 1)][clamp(x, width - 1)] === "#";
  const cells = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) cells.push({ x, y });
  const floors = cells.filter(({ x, y }) => !isWall(x, y));
  // A wall is drawn as one when a floor of the map is within `ring` cells of it, corners included.
  const near = new Set(floors.flatMap(({ x, y }) => {
    const around = [];
    for (let dy = -style.ring; dy <= style.ring; dy++) for (let dx = -style.ring; dx <= style.ring; dx++) around.push(`${x + dx},${y + dy}`);
    return around;
  }));
  const isNear = (x, y) => style.far === "same" || near.has(`${clamp(x, width - 1)},${clamp(y, height - 1)}`);
  const isInside = (x, y) => x >= 0 && y >= 0 && x < width && y < height;
  // On a board, or without its far walls, the map stands alone: its walls end at its border.
  const alone = style.far === "gone" || style.thickness > 0;
  const isNearWall = (x, y) => isWall(x, y) && isNear(x, y) && (!alone || isInside(x, y));
  const wallCells = [];
  for (let y = -1; y <= height; y++) for (let x = -1; x <= width; x++) if (isNearWall(x, y)) wallCells.push({ x, y });
  // The shape of the map: the whole rectangle, or what is drawn when the far walls aren't.
  const isDrawn = (x, y) => isInside(x, y) && (style.far !== "gone" || !isWall(x, y) || isNear(x, y));
  const shownCells = style.centered ? cells.filter(({ x, y }) => isDrawn(x, y)) : cells;
  const [left, right] = [Math.min(...shownCells.map(({ x }) => x)), Math.max(...shownCells.map(({ x }) => x)) + 1];
  const [top, bottom] = [Math.min(...shownCells.map(({ y }) => y)), Math.max(...shownCells.map(({ y }) => y)) + 1];
  return { width, height, isWall, isInside, isNearWall, isDrawn, floors, wallCells, shown: { left, top, columns: right - left, rows: bottom - top } };
}

// A low border held around the map, in the color of the walls: its top, and the light on the side
// of its edges that faces the top of the map. The cells keep their whole size.
function drawBorder(ground, style, shape) {
  if (style.border === 0) return "";
  const { top, rim } = wallShades(style);
  const line = Math.min(style.rim / 2, style.border / 3);
  return `<g fill="none" stroke-linejoin="round"><path d="${shape}" stroke="${rim}" stroke-width="${2 * style.border}"/><path d="${shape}" stroke="${top}" stroke-width="${2 * (style.border - line)}" transform="translate(0 ${line})"/></g>`;
}

const ANGLES = { north: 0, east: 90, south: 180, west: 270 };
const robotPlace = ({ x, y, angle }) => `translate(${x * CELL}px, ${y * CELL}px) rotate(${angle}deg)`;

const drawPaint = paint => [...paint.values()].map(cell => `<g fill="${PAINTS[cell.color]}" stroke="${PAINTS[cell.color]}">${strokeOf(cell, STROKE)}</g>`).join("");
// A cell painted with the right color hides its mark.
const drawAllToPaint = (goals, paint, style, id) => Object.keys(PAINTS).map(color => drawToPaint(color,
  goals.paints.filter(cell => cell.color === color && paint.get(`${cell.x},${cell.y}`)?.color !== color), style, `${id}-${color}`)).join("");

let drawn = 0;

// `map` comes from maps.js; `size` is the side of a cell in pixels.
function drawMap(map, style, size) {
  const id = `map-${drawn++}`;
  const ground = groundOf(map.rows, style);
  const { width, height, shown } = ground;
  const { base } = FLOORS[style.floorColor];
  // The board follows the walls: a corner of wall keeps its rounding, a corner of floor its own.
  const wallRadius = style.shape === "hedge" ? 0 : style.convex;
  const cornerRadius = (x, y) => ground.isWall(x, y) ? Math.max(style.boardRadius, wallRadius) : style.boardRadius;
  const shape = roundedPath(outlineLoops(ground.isDrawn, width, height), cornerRadius, style.far === "gone" ? style.concave : 0);
  const { top } = wallShades(style);
  // The side of the board is in the shade: darker than the front of the walls and than what lies
  // around the map, in both themes.
  const boardSide = mix(INK, "#000000", style.boardDark / 100);
  const levels = Array.from({ length: Math.ceil(style.thickness / 2) }, (_, step) => Math.min((step + 1) * 2, style.thickness)).reverse();
  // The flat shadow of what stands on the floor, on the side of the one of the walls.
  const cast = style.robotShadow > 0 ? `filter:drop-shadow(${-style.robotShadow}px ${style.robotShadow}px 0 ${INK}38)` : "";
  const area = `width="${width * CELL}" height="${height * CELL}"`;
  return `<svg class="tile-map" width="${shown.columns * size}" height="${shown.rows * size}" viewBox="${[shown.left, shown.top, shown.columns, shown.rows].map(value => value * CELL).join(" ")}" style="margin-bottom:${Math.round(style.thickness * size / CELL)}px">
    <defs><clipPath id="${id}-shape"><path d="${shape}"/></clipPath>${lightDefs(ground, style, id, shape)}</defs>
    <g class="tile-ground">
      <g fill="${boardSide}" stroke="${boardSide}" stroke-width="${2 * style.border}">${levels.map(level => `<path d="${shape}" transform="translate(0 ${level})"/>`).join("")}</g>
      ${drawBorder(ground, style, shape)}
      <path d="${shape}" fill="${ground.wallCells.length > 0 ? wallShades(style).front : base}"/>
      <g clip-path="url(#${id}-shape)" fill="${base}">${ground.floors.map(({ x, y }) =>
        // The floor goes on under the walls around it, for their rounded corners to show it.
        `<rect x="${(x - 0.5) * CELL}" y="${(y - 0.5) * CELL}" width="${2 * CELL}" height="${2 * CELL}"/>`).join("")}</g>
      <g clip-path="url(#${id}-shape)">
        ${style.far === "paler" ? `<rect ${area} fill="${mix(top, base, style.fade / 100)}"/>` : ""}
        ${drawFloor(ground, style, drawSunlight(ground, style, id))}
        <g data-part="paint">${drawPaint(map.paint)}</g>
        <g data-part="to-paint">${drawAllToPaint(map.goals, map.paint, style, id)}</g>
        ${drawPlaces(map.goals, style)}
        ${drawSoftShade(ground, style, id, shape)}
        ${drawShadows(ground, style, shape)}
        ${drawWalls(ground, style, id)}
      </g>
    </g>
    <g data-part="items" style="${cast}">${[...map.items].map(key => elementImage("item", ...key.split(",").map(Number))).join("")}</g>
    ${map.robot ? `<g style="${cast}"><g class="tile-robot" data-part="robot" style="transform:${robotPlace(map.robot)}"><image href="${file("robot")}" width="${CELL}" height="${CELL}"/><g data-part="carried">${map.carrying ? carriedItem : ""}</g></g></g>` : ""}
  </svg>`;
}

// The item in the bay of the robot, at half its size (map.css of the sheet of the world elements).
const carriedItem = `<image href="${file("item")}" x="16" y="23.5" width="32" height="32"/>`;
