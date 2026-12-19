// Section: the sandbox, the level screen without what belongs to a goal, on its open map of 16 × 10
// cells (the owner, 2026-12-13: cells of 34 pixels at 1280 × 720, the shape of the block of the map).
// Its map, "Districts" (chosen by the owner on 2026-12-13, over an open field, a workshop and a
// little maze): a large open space, and around it a corner for each idea of the game: a room with a
// door and an item inside, a row of colored dots, a corridor with items to fetch. Its starting code
// is a comment that leads to the manual, and no program (the owner, 2026-12-13, over a program that
// paints the letters HI, to change into the learner's initials, which the window "ended" keeps as a
// program of a learner).

const SANDBOX_STARTING_CODE = [
  "# Try anything here: there is no goal.",
  "# The manual explains every command: Help › Manual, or F1.",
];

// A program of a learner: their initials, the letters HI, 111 steps counted by the core.
const SANDBOX_INITIALS = [
  "function turn_around():",
  "    turn_left()",
  "    turn_left()",
  "",
  "function walk(distance):",
  "    repeat distance:",
  "        forward()",
  "",
  "# My initials: H, from its bottom left corner",
  "turn_left()",
  "start_painting(blue)",
  "walk(4)",
  "turn_around()",
  "walk(2)",
  "turn_left()",
  "walk(2)",
  "turn_left()",
  "walk(2)",
  "turn_around()",
  "walk(4)",
  "stop_painting()",
  "",
  "# One cell apart, then I",
  "turn_left()",
  "walk(2)",
  "start_painting(red)",
  "walk(2)",
  "turn_around()",
  "walk(1)",
  "turn_right()",
  "walk(4)",
  "turn_left()",
  "walk(1)",
  "turn_around()",
  "walk(2)",
  "stop_painting()",
];

// The letters that the program of the learner paints: the cells of each, and the passages that its
// stroke crosses, the robot going back over a part of the letter to reach the next one.
const SANDBOX_LETTERS = [
  { paint: "b", cells: ["1,1", "1,2", "1,3", "1,4", "1,5", "2,3", "3,1", "3,2", "3,3", "3,4", "3,5"],
    links: ["1,5 1,4", "1,4 1,3", "1,3 1,2", "1,2 1,1", "1,3 2,3", "2,3 3,3", "3,3 3,2", "3,2 3,1", "3,3 3,4", "3,4 3,5"] },
  { paint: "r", cells: ["5,5", "6,5", "7,5", "6,4", "6,3", "6,2", "6,1", "5,1", "7,1"],
    links: ["5,5 6,5", "6,5 7,5", "6,5 6,4", "6,4 6,3", "6,3 6,2", "6,2 6,1", "6,1 5,1", "6,1 7,1"] },
];

// The map, its walls and its dots of paint (`r`, `y`, `b`), its items, and where the robot starts:
// on the left of the open space, a row of 14 free cells ahead.
const SANDBOX_ROWS = [
  "............#...",
  "............#...",
  "............#...",
  "............#.##",
  "................",
  "................",
  "................",
  "..........######",
  ".r.y.b.r........",
  "..........######",
];
const SANDBOX_ITEMS = ["14,1", "12,8", "15,8"];
const SANDBOX_START = { robot: "1,5", facing: "east" };

// The map, with the letters painted once the program of the learner has run.
function sandboxWorld({ painted = false, robot, facing }) {
  const letterAt = cell => painted && SANDBOX_LETTERS.find(letter => letter.cells.includes(cell));
  const rows = SANDBOX_ROWS.map((row, y) => [...row].map((char, x) => letterAt(`${x},${y}`)?.paint ?? char).join(""));
  const marks = Object.fromEntries(SANDBOX_ITEMS.map(cell => [cell, { item: true }]));
  marks[robot] = { ...marks[robot], robot: facing };
  return appRowsWorld(rows, marks, 34, painted ? SANDBOX_LETTERS.flatMap(letter => letter.links) : []);
}

const sandboxWindow = ({ lines = SANDBOX_STARTING_CODE, painted, robot, facing, state, steps, cursor = "Ln 1, Col 1", header, overlay }) => appWindow({
  sandbox: true,
  header,
  overlay,
  editor: { lines, state, steps, cursor },
  map: sandboxWorld({ painted, robot, facing }),
  panels: { tab: "Console", content: '<span class="app-weak">Run your program to see what it prints.</span>' },
});

SECTIONS.push(["Sandbox", () => `<div class="page-row">
  <div class="page-slot"><span>1280 × 720, at the first visit: its starting code, a comment that leads to the manual</span>${sandboxWindow({ ...SANDBOX_START, state: "Ready", steps: 0 })}</div>
  <div class="page-slot"><span>1280 × 720, ended: a learner has painted their initials; no goal, so nothing passes or fails</span>${sandboxWindow({ lines: SANDBOX_INITIALS, painted: true, robot: "7,1", facing: "east", state: "Ended", steps: 111 })}</div>
  <div class="page-slot"><span>1280 × 720, its menu Level: the row Sandbox lit as a row under the pointer, since its screen is already shown; it can't be chosen</span>${sandboxWindow({ ...SANDBOX_START, state: "Ready", steps: 0, header: { menu: "Level" }, overlay: appDropdown(MENU_LEFT.Level, SANDBOX_LEVEL_ROWS, undefined, 46) })}</div>
</div>`]);
