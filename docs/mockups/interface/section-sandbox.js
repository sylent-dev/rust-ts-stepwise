// Section: the sandbox, the level screen without what belongs to a goal, on its open map of 16 × 10
// cells (the owner, 2026-12-13: cells of 34 pixels at 1280 × 720, the shape of the block of the map).
// Its map, "Districts" (chosen by the owner on 2026-12-13, over an open field, a workshop and a
// little maze): a large open space, and around it a corner for an idea of the game, a room with a
// door and an item inside, a row of colored dots, a corridor with items to fetch.
// The starting code paints the letters HI, which the learner changes into their own initials (the
// owner's idea, 2026-12-13): the letters stand in the open space at the top left, 3 cells by 5, and
// three of them fit there. Open (step 25): how the code is written, under the tab "Starting code".

const SANDBOX_F = "forward()";
const SANDBOX_L = "turn_left()";
const SANDBOX_R = "turn_right()";

// The two ways of writing the starting code, which paint the same letters on the same path; `steps`
// is the number of steps of each, counted by the core.
const SANDBOX_CODES = {
  functions: {
    text: "Two functions of its own, <code>turn_around()</code> and <code>walk(steps)</code>: 39 lines, 110 steps. The letters read as words with their lengths (<code>walk(4)</code>), and a letter of the learner is a few lines to write; but the sandbox is open from the first visit, so a beginner meets <code>function</code> before its chapter, and may write <code>walk(3)</code> in a level, which doesn't know it. Recommended.",
    steps: 110,
    lines: [
      "# Hi! Run this program, then make it paint your initials.",
      "",
      "function turn_around():",
      "    turn_left()",
      "    turn_left()",
      "",
      "function walk(steps):",
      "    repeat steps:",
      "        forward()",
      "",
      "# The H, from its bottom left corner",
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
      "# To the I, one cell apart",
      "turn_left()",
      "walk(2)",
      "",
      "# The I",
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
    ],
  },
  commands: {
    text: "The commands alone, each stroke of a letter under a comment: 52 lines, 43 steps. A learner reads and changes it from the first level, and it shows the length of a stroke by its lines; but it is long, and every letter of the learner costs about twenty lines.",
    steps: 43,
    lines: [
      "# Hi! Run this program, then make it paint your initials.",
      "",
      "# The H, from its bottom left corner: up its left side,",
      "start_painting(blue)",
      SANDBOX_F, SANDBOX_F, SANDBOX_F, SANDBOX_F,
      "# back to its middle, across it,",
      SANDBOX_L, SANDBOX_L, SANDBOX_F, SANDBOX_F, SANDBOX_L, SANDBOX_F, SANDBOX_F,
      "# then up and down its right side",
      SANDBOX_L, SANDBOX_F, SANDBOX_F, SANDBOX_L, SANDBOX_L, SANDBOX_F, SANDBOX_F, SANDBOX_F, SANDBOX_F,
      "stop_painting()",
      "",
      "# To the I, one cell apart",
      SANDBOX_L, SANDBOX_F, SANDBOX_F,
      "",
      "# The I: its bottom, its stem, then its top",
      "start_painting(red)",
      SANDBOX_F, SANDBOX_F, SANDBOX_L, SANDBOX_L, SANDBOX_F, SANDBOX_R, SANDBOX_F, SANDBOX_F, SANDBOX_F, SANDBOX_F,
      SANDBOX_L, SANDBOX_F, SANDBOX_L, SANDBOX_L, SANDBOX_F, SANDBOX_F,
      "stop_painting()",
    ],
  },
};

const sandboxCode = () => SANDBOX_CODES[chosen.sandboxCode];

// The letters that the starting code paints: the cells of each, and the passages that its stroke
// crosses, the robot going back over a part of the letter to reach the next one.
const SANDBOX_LETTERS = [
  { paint: "b", cells: ["1,1", "1,2", "1,3", "1,4", "1,5", "2,3", "3,1", "3,2", "3,3", "3,4", "3,5"],
    links: ["1,5 1,4", "1,4 1,3", "1,3 1,2", "1,2 1,1", "1,3 2,3", "2,3 3,3", "3,3 3,2", "3,2 3,1", "3,3 3,4", "3,4 3,5"] },
  { paint: "r", cells: ["5,5", "6,5", "7,5", "6,4", "6,3", "6,2", "6,1", "5,1", "7,1"],
    links: ["5,5 6,5", "6,5 7,5", "6,5 6,4", "6,4 6,3", "6,3 6,2", "6,2 6,1", "6,1 5,1", "6,1 7,1"] },
];
const SANDBOX_START = { robot: "1,5", facing: "north" };
const SANDBOX_END = { robot: "7,1", facing: "east" };

// The map, its walls and its dots of paint (`r`, `y`, `b`), and its items.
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

// The map, with the letters painted once the starting code has run.
function sandboxWorld({ painted = false, robot, facing }) {
  const letterAt = cell => painted && SANDBOX_LETTERS.find(letter => letter.cells.includes(cell));
  const rows = SANDBOX_ROWS.map((row, y) => [...row].map((char, x) => letterAt(`${x},${y}`)?.paint ?? char).join(""));
  const marks = Object.fromEntries(SANDBOX_ITEMS.map(cell => [cell, { item: true }]));
  marks[robot] = { ...marks[robot], robot: facing };
  return appRowsWorld(rows, marks, 34, painted ? SANDBOX_LETTERS.flatMap(letter => letter.links) : []);
}

const sandboxWindow = ({ painted, robot, facing, state, steps, header, overlay }) => appWindow({
  sandbox: true,
  header,
  overlay,
  editor: { lines: sandboxCode().lines, state, steps, cursor: "Ln 1, Col 1" },
  map: sandboxWorld({ painted, robot, facing }),
  panels: { tab: "Console", content: '<span class="app-weak">Run your program to see what it prints.</span>' },
});

SECTIONS.push(["Sandbox", () => `
  <p class="motion-intro"><b>Open: how the starting code is written</b>, under <b>Starting code</b> at the top of the page. ${sandboxCode().text}</p>
  <div class="page-row">
  <div class="page-slot"><span>1280 × 720, ready: the starting code, the robot at the bottom left corner of the H</span>${sandboxWindow({ ...SANDBOX_START, state: "Ready", steps: 0 })}</div>
  <div class="page-slot"><span>1280 × 720, ended: the letters painted; no goal, so nothing passes or fails</span>${sandboxWindow({ ...SANDBOX_END, painted: true, state: "Ended", steps: sandboxCode().steps })}</div>
  <div class="page-slot"><span>1280 × 720, its menu Level: the row Sandbox lit as a row under the pointer, since its screen is already shown; it can't be chosen</span>${sandboxWindow({ ...SANDBOX_START, state: "Ready", steps: 0, header: { menu: "Level" }, overlay: appDropdown(MENU_LEFT.Level, SANDBOX_LEVEL_ROWS, undefined, 46) })}</div>
</div>`]);
