// A map in one SVG: the floor, the paint, the marks, the shadows, the walls, then the items and the
// robot. Everything can be drawn by the application the same way.

// What the drawing needs to know of the cells of a map: outside, a cell is as the nearest one of
// the map, so that a wall of the border goes on past it.
function groundOf(rows) {
  const [width, height] = [rows[0].length, rows.length];
  const clamp = (value, last) => Math.min(Math.max(value, 0), last);
  const isWall = (x, y) => rows[clamp(y, height - 1)][clamp(x, width - 1)] === "#";
  const floors = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (!isWall(x, y)) floors.push({ x, y });
  const wallCells = [];
  for (let y = -1; y <= height; y++) for (let x = -1; x <= width; x++) if (isWall(x, y)) wallCells.push({ x, y });
  return { width, height, isWall, floors, wallCells };
}

const ANGLES = { north: 0, east: 90, south: 180, west: 270 };
const robotPlace = ({ x, y, angle }) => `translate(${x * CELL}px, ${y * CELL}px) rotate(${angle}deg)`;

// The item in the bay of the robot, at half its size (map.css of the sheet of the world elements).
const carriedItem = `<image href="${file("item")}" x="16" y="23.5" width="32" height="32"/>`;
const drawItems = items => [...items].map(key => elementImage("item", ...key.split(",").map(Number))).join("");

let drawn = 0;

// `map` comes from maps.js; `size` is the side of a cell in pixels.
function drawMap(map, style, size) {
  const id = `map-${drawn++}`;
  const ground = groundOf(map.rows);
  const { width, height } = ground;
  // The flat shadow of what stands on the floor, on the side of the one of the walls.
  const cast = style.robotShadow > 0 ? `filter:drop-shadow(${-style.robotShadow}px ${style.robotShadow}px 0 ${INK}38)` : "";
  const area = `width="${width * CELL}" height="${height * CELL}"`;
  return `<svg class="tile-map" width="${width * size}" height="${height * size}" viewBox="0 0 ${width * CELL} ${height * CELL}">
    <defs><clipPath id="${id}-shape"><rect ${area}/></clipPath></defs>
    <g class="tile-ground">
      <rect ${area} fill="${FLOORS[style.floorColor].base}"/>
      <g clip-path="url(#${id}-shape)">
        ${drawFloor(ground, style)}
        <g data-part="paint">${drawPaint(map.paint, style)}</g>
        <g data-part="to-paint">${drawToPaint(map.goals, map.paint, style)}</g>
        ${drawPlaces(map.goals, style)}
        ${drawShadows(ground, style)}
        ${drawWalls(ground, style, id)}
      </g>
    </g>
    <g data-part="items" style="${cast}">${drawItems(map.items)}</g>
    ${map.robot ? `<g style="${cast}"><g class="tile-robot" data-part="robot" style="transform:${robotPlace(map.robot)}"><image href="${file("robot")}" width="${CELL}" height="${CELL}"/><g data-part="carried">${map.carrying ? carriedItem : ""}</g></g></g>` : ""}
  </svg>`;
}
