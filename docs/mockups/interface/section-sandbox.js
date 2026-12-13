// Section: the sandbox, the level screen without what belongs to a goal, on its open map of 16 × 10
// cells (the owner, 2026-12-13: cells of 34 pixels at 1280 × 720, the shape of the block of the map).
// Open (step 25): the map, four variants under the tab "Sandbox map". The starting code paints the
// letters HI, which the learner changes into their own initials (the owner's idea, 2026-12-13): the
// letters stand in the open space at the top left, 3 cells by 5, and three of them fit there.

const SANDBOX_CODE = [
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
];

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
// The steps of the starting code, counted by the core.
const SANDBOX_STEPS = 110;

// The four maps: `rows` with their walls and paints (`r`, `y`, `b`), `items`, and the passages of the
// paints that span several cells. Each keeps the cells of the letters free, x 1 to 11, y 1 to 5.
const SANDBOX_MAPS = {
  field: {
    text: "Almost all floor: three short walls, four items, a short stroke of each color, scattered. The most room to paint; little to find.",
    rows: [
      "...............b",
      ".............#.b",
      ".............#..",
      "................",
      "................",
      "................",
      "................",
      ".....##.........",
      "yyy........#..rr",
      "...........#..r.",
    ],
    items: ["14,4", "9,8", "2,9", "13,0"],
    links: ["15,0 15,1", "0,8 1,8", "1,8 2,8", "14,8 15,8", "14,8 14,9"],
  },
  districts: {
    text: "A large open space, and around it a corner for an idea of the game: a room with a door and an item inside (follow a wall, <code>while front_is_clear()</code>), a row of colored dots (<code>here_is(color)</code>), a corridor with items to fetch (<code>pick_up()</code>, <code>drop()</code>, counting steps). Without a goal, the map gives ideas. Recommended.",
    rows: [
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
    ],
    items: ["14,1", "12,8", "15,8"],
    links: [],
  },
  workshop: {
    text: "Two activities apart: on the left a large canvas, with a pot of each color at its bottom; on the right, behind a wall with two doors, a store of items on shelves, along an aisle.",
    rows: [
      "...........#....",
      "...........#.###",
      "................",
      "...........#....",
      "...........#.###",
      "...........#....",
      "...........#....",
      ".r.y.b.......###",
      ".r.y.b.....#....",
      ".r.y.b.....#....",
    ],
    items: ["13,2", "14,2", "13,5", "15,5", "14,8"],
    links: ["1,7 1,8", "1,8 1,9", "3,7 3,8", "3,8 3,9", "5,7 5,8", "5,8 5,9"],
  },
  maze: {
    text: "A small maze without loops on the right, entered from the open space, an item at its end: the hand on the wall of the chapter Challenges. On the left, a few items and a stroke. Two letters fit beside the maze; a third one touches its wall.",
    rows: [
      "...........#....",
      "...........#.##.",
      "...........#.#..",
      "...........#.#.#",
      ".............#..",
      "...........####.",
      "...........#....",
      "...........#.###",
      "..rrr......#....",
      "...........#.###",
    ],
    items: ["15,8", "8,8", "5,9"],
    links: ["2,8 3,8", "3,8 4,8"],
  },
};

const sandboxMap = () => SANDBOX_MAPS[chosen.sandboxMap];

// The map shown, with the letters painted once the starting code has run.
function sandboxWorld({ painted = false, robot, facing }) {
  const map = sandboxMap();
  const letterAt = cell => painted && SANDBOX_LETTERS.find(letter => letter.cells.includes(cell));
  const rows = map.rows.map((row, y) => [...row].map((char, x) => letterAt(`${x},${y}`)?.paint ?? char).join(""));
  const marks = Object.fromEntries(map.items.map(cell => [cell, { item: true }]));
  marks[robot] = { ...marks[robot], robot: facing };
  const links = [...map.links, ...(painted ? SANDBOX_LETTERS.flatMap(letter => letter.links) : [])];
  return appRowsWorld(rows, marks, 34, links);
}

const sandboxWindow = ({ painted, robot, facing, state, steps, header, overlay }) => appWindow({
  sandbox: true,
  header,
  overlay,
  editor: { lines: SANDBOX_CODE, state, steps, cursor: "Ln 1, Col 1" },
  map: sandboxWorld({ painted, robot, facing }),
  panels: { tab: "Console", content: '<span class="app-weak">Run your program to see what it prints.</span>' },
});

SECTIONS.push(["Sandbox", () => `
  <p class="motion-intro"><b>Open: the map of the sandbox</b>, under <b>Sandbox map</b> at the top of the page. ${sandboxMap().text}</p>
  <div class="page-row">
  <div class="page-slot"><span>1280 × 720, ready: the starting code, the robot at the bottom left corner of the H</span>${sandboxWindow({ ...SANDBOX_START, state: "Ready", steps: 0 })}</div>
  <div class="page-slot"><span>1280 × 720, ended: the letters painted; no goal, so nothing passes or fails</span>${sandboxWindow({ ...SANDBOX_END, painted: true, state: "Ended", steps: SANDBOX_STEPS })}</div>
  <div class="page-slot"><span>1280 × 720, its menu Level: the row Sandbox lit as a row under the pointer, since its screen is already shown; it can't be chosen</span>${sandboxWindow({ ...SANDBOX_START, state: "Ready", steps: 0, header: { menu: "Level" }, overlay: appDropdown(MENU_LEFT.Level, SANDBOX_LEVEL_ROWS, undefined, 46) })}</div>
</div>`]);
