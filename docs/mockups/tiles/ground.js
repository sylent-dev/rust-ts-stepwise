// The ground of a map, from its rows of characters: `#` a wall, anything else a floor.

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

// A wall of one cell alone, away from a map. Not `groundOf(["#"])`, where a wall of the border goes on
// past it, without a face there.
const SINGLE_WALL = { width: 1, height: 1, isWall: (x, y) => x === 0 && y === 0, floors: [], wallCells: [{ x: 0, y: 0 }] };
