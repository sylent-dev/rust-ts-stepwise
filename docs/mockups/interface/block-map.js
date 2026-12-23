// The map of the samples: 10 × 7, with its walls and the goal of the level: a red square of side 3.
const SAMPLE_WALLS = ["7,0", "7,1", "7,2", "0,6", "1,6", "8,5"];
const SAMPLE_SQUARE = ["2,1", "3,1", "4,1", "5,1", "5,2", "5,3", "5,4", "4,4", "3,4", "2,4", "2,3", "2,2"];

// The row on top of the block of the map: a tab per map, none in the sandbox, then the button Legend,
// `legend` being "new" while it carries its dot and "open" while its bubble is open.
// `count` is the number of maps of the level: no tab for a level of one map, as in the sandbox.
const appMapRow = (shownMap, passed, sandbox = false, legend, count = 3) => `<div class="app-map-row">${(sandbox || count === 1 ? [] : Array.from({ length: count }, (_, index) => index + 1)).map(number =>
  `<button type="button" class="app-map-tab ${number === shownMap ? "is-shown" : ""} ${passed.includes(number) ? "is-passed" : ""}">Map ${number}</button>`).join("")}<button type="button" class="app-chip ${legend === "open" ? "is-open" : ""}">Legend${legend === "new" ? '<i class="legend-dot"></i>' : ""}</button></div>`;

// A map from its rows; `marks` adds to each cell what it holds (strokesOf, cellPlaces and
// cellStanding of world-elements/map.js).
const appRowsWorld = (rows, marks, size, links) => `<div class="app-world">${appMap(rows, marks, size, links)}</div>`;

// The sides of a cell of the goal where its stroke goes on: toward the cells before and after it on the
// square, never toward a paint beside it that isn't part of the goal.
function squareGoalSides(index) {
  const point = cell => cell.split(",").map(Number);
  const [x, y] = point(SAMPLE_SQUARE[index]);
  return [-1, 1].map(step => point(SAMPLE_SQUARE[(index + step + SAMPLE_SQUARE.length) % SAMPLE_SQUARE.length]))
    .map(([nx, ny]) => nx > x ? "e" : nx < x ? "w" : ny > y ? "s" : "n");
}

// `painted` lists the cells painted in red, in the order of the path of the robot; `robot` is its
// cell and `facing` its direction. `lit` is the end of a run (success or failure), `missed` the cells
// of the goals not met, `size` the side of a cell.
function appWorld({ painted = [], robot, facing, lit, missed = [], size = 48 }) {
  const rows = Array.from({ length: 7 }, (_, y) => Array.from({ length: 10 }, (_, x) =>
    SAMPLE_WALLS.includes(`${x},${y}`) ? "#" : painted.includes(`${x},${y}`) ? "r" : ".").join(""));
  const marks = {};
  SAMPLE_SQUARE.forEach((cell, index) => { marks[cell] = { goalPaint: "red", goalAround: squareGoalSides(index) }; });
  for (const cell of missed) marks[cell] = { ...marks[cell], missed: true };
  marks[robot] = { ...marks[robot], robot: facing, lit };
  return appRowsWorld(rows, marks, size, pathLinks(...painted));
}
