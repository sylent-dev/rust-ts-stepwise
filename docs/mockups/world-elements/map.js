// Cells and maps drawn from the SVG files of the chosen style, the floor and the walls as the
// workshop of the tiles draws them (its scripts, ../tiles/), and the paint drawn as a stroke.

// The world is Daylight, chosen in step 1: the page of the interface draws it too.
const element = name => `world-elements/daylight/${name}.svg`;
const drawingOf = name => `<img src="${element(name)}" alt="">`;

// The shade of a paint, decided in step 1b (themes.js).
const paintShade = color => PAINT_SHADES[color];

// The width of the paint stroke, out of 64 for a cell (the robot is 42 wide with its tracks).
const STROKE = 28;
const SIDES = { n: [32, 0], e: [64, 32], s: [32, 64], w: [0, 32] };

// The shape of a stroke in a cell: from the center to each side listed in `around` (n, e, s, w),
// where it meets the stroke of the neighbor, and a round end in the middle of the cell.
const strokeShape = (around, width, color) =>
  Object.entries(SIDES).filter(([side]) => around.includes(side)).map(([, [x, y]]) =>
    `<path d="M32 32 L${x} ${y}" stroke="${color}" stroke-width="${width}"/>`).join("")
  + `<circle cx="32" cy="32" r="${width / 2}" fill="${color}"/>`;

// The paint of a cell: a brush stroke through the centers, which crosses the edge to a painted
// neighbor of the same color and stops, rounded, in the middle of the cell at the ends.
function appPaint(color, around = []) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${strokeShape(around, STROKE, paintShade(color))}</svg>`;
}

// The goal "this color here": the stroke to paint, in transparency. A paint already on the cell
// stays visible through it.
function appGoalPaint(color, around = []) {
  const shade = paintShade(color);
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><g opacity=".35">${strokeShape(around, STROKE, shade)}</g></svg>`;
}

// A shadow on the floor, of the shape of what casts it, on the side of the one of the walls whatever
// its drawing is turned to: `offset`, out of 64 for a cell, is how far it is moved each way.
const SHADOW_OPACITY = 0.22;
const castShadow = (shape, offset = KEPT.robotShadow, opacity = SHADOW_OPACITY) =>
  `<div class="app-shadow" style="--offset:${100 * offset / CELL}%;opacity:${opacity}">${shape}</div>`;

// An item on the floor, with its shadow.
const standingItem = () => castShadow(drawingOf("item-shadow")) + drawingOf("item");

// What lies on the floor of a cell, under the shadow of the walls: the paint, then the goal marks.
// `around` and `goalAround` list the sides where the stroke of the paint and of the goal go on.
function cellMarks({ paint, around = [], goalPaint, goalAround = [], goalItem = false, goalStand = false }) {
  return [
    paint && appPaint(paint, around),
    // A goal met hides its mark: the paint alone shows that the cell is done.
    goalPaint && goalPaint !== paint && appGoalPaint(goalPaint, goalAround),
    goalItem && drawingOf("goal-item"),
    goalStand && drawingOf("goal-stand"),
  ].filter(Boolean).join("");
}

// What stands on a cell, over the walls: the item, the robot, then the flag of a goal not met.
// `robot` is a direction (north, east, south, west), `carrying` adds the item in its bay, `pincer`
// its pincer, out only while it picks up or drops an item. `lit` is the end of a run: its eyes lit
// in yellow on "success", dimmed on "failure".
// `missed` marks a goal not met once the program has ended.
function cellStanding({ item = false, robot, carrying = false, pincer = false, lit, missed = false }) {
  const turned = drawings => `<div class="app-robot is-${robot}">${drawings.filter(Boolean).join("")}</div>`;
  return [
    item && standingItem(),
    robot && castShadow(turned([drawingOf("robot-shadow")])),
    // The robot covers the paint of its cell: the learner follows it through the code.
    robot && turned([
      drawingOf("robot"),
      pincer && drawingOf("pincer"),
      // The item it carries lies in its bay, the light panel at its back, and turns with it.
      carrying && `<img class="is-carried" src="${element("item")}" alt="">`,
      lit && drawingOf(lit === "success" ? "eyes-lit" : "eyes-dim"),
    ]),
    // A goal not met: a small red flag planted in the corner of its cell, over the robot, in a
    // red of its own.
    missed && drawingOf("goal-missed"),
  ].filter(Boolean).join("");
}

// A layer of the ground of a map of `width` by `height` cells, drawn by the workshop of the tiles.
const groundLayer = (width, height, drawing) =>
  `<svg viewBox="0 0 ${width * CELL} ${height * CELL}" aria-hidden="true">${drawing}</svg>`;

// The walls of a ground, over the shadow that they cast together. Each drawing names its own clips.
let wallsDrawn = 0;
const wallsOf = ground => drawShadows(ground, KEPT) + drawWalls(ground, KEPT, `walls-${wallsDrawn += 1}`);

// A wall alone, away from a map: smaller than its cell, so that the floor shows around it.
const SINGLE_WALL = { width: 1, height: 1, isWall: (x, y) => x === 0 && y === 0, floors: [], wallCells: [{ x: 0, y: 0 }] };
const WALL_ALONE = 0.7;
const wallAlone = () => groundLayer(1, 1,
  `<g transform="translate(${CELL / 2} ${CELL / 2}) scale(${WALL_ALONE}) translate(${-CELL / 2} ${-CELL / 2})">${wallsOf(SINGLE_WALL)}</g>`);

// A cell alone, away from a map: its floor, the wall that stands on it when `wall`, then what it
// holds (cellMarks and cellStanding).
const appCell = (cell = {}, size = 48) =>
  `<div class="app-cell" style="--cell:${size}px">${drawingOf("floor")}${cell.wall ? wallAlone() : ""}${cellMarks(cell)}${cellStanding(cell)}</div>`;

// The passages of a path through the cells, from a list of "x,y" points.
const pathLinks = (...points) => points.slice(1).map((point, index) => `${points[index]} ${point}`);

// A map: its layers, from the ground up.
const mapFrame = (rows, size, layers) =>
  `<div class="app-map" style="--columns:${rows[0].length};--rows:${rows.length};--cell:${size}px">${layers.join("")}</div>`;

// The layers of a map from rows of characters: `#` a wall, `.` a floor, `r` `y` `b` a paint. The
// shadow of the walls lies over the paint and the goal marks, under the items and the robot.
// `extras` adds the goal marks, the items and the robot, keyed by "x,y".
// `links`, when given, lists the passages painted by the robot ("x,y x,y"): the stroke joins two
// cells only there. Without it, the stroke joins every neighbor of the same color.
// `meeting` is how a passage between two colors is drawn: "halves", decided at step 8, each cell
// drawing its half in its own color, or "cut", only between two cells of the same color.
function mapLayers(rows, extras = {}, links, meeting = "halves") {
  const paints = { r: "red", y: "yellow", b: "blue" };
  const offsets = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
  const paintAt = (x, y) => paints[rows[y]?.[x]];
  const goalAt = (x, y) => extras[`${x},${y}`]?.goalPaint;
  const sides = (x, y, matches) => Object.keys(offsets).filter(side => matches(x + offsets[side][0], y + offsets[side][1]));
  const cells = rows.flatMap((row, y) => [...row].map((_, x) => {
    const paint = paintAt(x, y);
    const goal = goalAt(x, y);
    return { x, y, holds: {
      paint,
      around: paint ? sides(x, y, (nx, ny) => links
        ? paintAt(nx, ny) !== undefined && (meeting === "halves" || paintAt(nx, ny) === paint)
          && (links.includes(`${x},${y} ${nx},${ny}`) || links.includes(`${nx},${ny} ${x},${y}`))
        : paintAt(nx, ny) === paint) : [],
      // The goal stroke goes on to the goals and to the paints of its color, as the finished drawing would.
      goalAround: goal ? sides(x, y, (nx, ny) => goalAt(nx, ny) === goal || paintAt(nx, ny) === goal) : [],
      ...extras[`${x},${y}`],
    } };
  }));
  // The cells for which `draw` gives something, each at its place.
  const cellLayer = draw => `<div class="app-map-cells">${cells.map(({ x, y, holds }) => {
    const drawn = draw(holds);
    return drawn && `<div class="app-cell" style="grid-area:${y + 1}/${x + 1}">${drawn}</div>`;
  }).join("")}</div>`;
  const ground = groundOf(rows);
  const { width, height } = ground;
  // The floor under the whole map shows at the rounded corners of the walls.
  const underCells = `<rect width="${width * CELL}" height="${height * CELL}" fill="${FLOORS[KEPT.floorColor].base}"/>`;
  return {
    floor: groundLayer(width, height, underCells + drawFloor(ground, KEPT)),
    marks: cellLayer(cellMarks),
    walls: groundLayer(width, height, wallsOf(ground)),
    standing: cellLayer(cellStanding),
  };
}

// A map from its rows, its extras and its links (see mapLayers).
function appMap(rows, extras, size = 48, links, meeting) {
  const { floor, marks, walls, standing } = mapLayers(rows, extras, links, meeting);
  return mapFrame(rows, size, [floor, marks, walls, standing]);
}

// The shades of the paints, each with its contrast on the floor (tiles/colors.js), to check that a
// paint stands out.
const appSwatches = () => `<div class="page-row">${Object.keys(PAINT_SHADES).map(color =>
  `<span class="app-swatch"><i style="background:${paintShade(color)}"></i><code>${color}</code> ${paintShade(color)} · ${contrast(paintShade(color), FLOORS[KEPT.floorColor].base).toFixed(1)}:1 on the floor</span>`).join("")}</div>`;
