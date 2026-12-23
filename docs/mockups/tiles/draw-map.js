// A map in one SVG: the floor, the paint, the marks, the shadows, the walls, then the items and the
// robot. The application draws the shadow of the robot and of the items as shapes of their own, never
// with a filter (World elements in docs/technical-choices.md), as world-elements/map.js does.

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
  const cast = style.robotShadow > 0 ? `filter:drop-shadow(${-style.robotShadow}px ${style.robotShadow}px 0 color-mix(in srgb, ${INK} ${100 * STANDING_SHADOW}%, transparent))` : "";
  const area = `width="${width * CELL}" height="${height * CELL}"`;
  return `<svg class="tile-map" width="${width * size}" height="${height * size}" viewBox="0 0 ${width * CELL} ${height * CELL}">
    <defs><clipPath id="${id}-shape"><rect ${area}/></clipPath></defs>
    <g class="tile-ground">
      <g clip-path="url(#${id}-shape)">
        ${drawFloor(ground, style)}
        <g data-part="paint">${drawPaint(map.paint)}</g>
        <g data-part="to-paint">${drawToPaint(map.goals, map.paint)}</g>
        ${drawPlaces(map.goals)}
        ${drawShadows(ground, style)}
        ${drawWalls(ground, style, id)}
      </g>
    </g>
    <g data-part="items" style="${cast}">${drawItems(map.items)}</g>
    ${map.robot ? `<g style="${cast}"><g class="tile-robot" data-part="robot" style="transform:${robotPlace(map.robot)}"><image href="${file("robot")}" width="${CELL}" height="${CELL}"/><g data-part="carried">${map.carrying ? carriedItem : ""}</g></g></g>` : ""}
  </svg>`;
}
