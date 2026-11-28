// Chapter Decide: if, else, else if, the sensors. The first chapter whose levels have several maps:
// a program that reads the map can pass them all, and one that only counts can't.

LEVELS.push({
  chapter: "decide",
  name: "to-the-wall",
  title: "To the wall",
  goal: "This level has three maps, in the tabs above the map, and one program must pass them all: the wall is never at the same place. <code>if</code> runs its block only when its condition is true, and <code>front_is_clear()</code> is true when the cell in front of the robot is free.",
  hint: "Run the program on each map. The robot must step forward only when the cell in front is free.",
  brings: { words: ["if", "front_is_clear()"], commands: [], elements: [] },
  starting_code: `
# One program for every map
repeat 9:
    forward()
`,
  maps: [
    {
      terrain: `
        ..........
        ..........
        ..........`,
      robot: { at: [0, 1], facing: "east" },
      goals: { robot_at: [9, 1] },
    },
    {
      terrain: `
        ......#...
        ......#...
        ......#...`,
      robot: { at: [0, 1], facing: "east" },
      goals: { robot_at: [5, 1] },
    },
    {
      terrain: `
        ...#......
        ...#......
        ...#......`,
      robot: { at: [0, 1], facing: "east" },
      goals: { robot_at: [2, 1] },
    },
  ],
  solution: `
repeat 9:
    if front_is_clear():
        forward()
`,
  notes: "The first level with several maps (decided on 2026-11-28): the starting code passes map 1 and bumps on map 2, which shows why one program for every map has to look before it moves. Nine rounds, more than maps 2 and 3 need: the rounds left do nothing. The chapter Loop until brings this walk back with <code>while</code>, which needs no count.",
});

LEVELS.push({
  chapter: "decide",
  name: "left-turns",
  title: "Left turns",
  goal: "The corridor turns left, never at the same place. <code>else</code> follows the block of an <code>if</code>: its own block runs when the condition is false.",
  hint: "When the cell in front is not free, the robot turns left. Each move and each turn takes one round.",
  brings: { words: ["else"], commands: [], elements: [] },
  starting_code: `
# Follow the corridor on every map
repeat 13:
    if front_is_clear():
        forward()
`,
  maps: [
    {
      terrain: `
        ########.
        ########.
        ########.
        ########.
        .........`,
      robot: { at: [0, 4], facing: "east" },
      goals: { robot_at: [8, 0] },
    },
    {
      terrain: `
        #########
        .....####
        ####.####
        ####.####
        .....####`,
      robot: { at: [0, 4], facing: "east" },
      goals: { robot_at: [0, 1] },
    },
    {
      terrain: `
        #########
        #....####
        #.##.####
        ####.####
        #....####`,
      robot: { at: [1, 4], facing: "east" },
      goals: { robot_at: [1, 2] },
    },
  ],
  solution: `
repeat 13:
    if front_is_clear():
        forward()
    else:
        turn_left()
`,
  notes: "The starting code is the solution of the level before: it walks to the first corner and stops there. Each map takes thirteen rounds exactly, a move or a turn each, so that one count fits them all; a corridor that turned right would need the next level. The corridors guide, as in First steps: the walls are what the robot reads.",
});

// The red path of the owner's idea, three tasks to compare (the tabs Level 13): paint it yellow,
// follow it to the square, or erase it. Painted over, the red shows the yellow goal at 35 % through
// it, and the path reads orange.
const RED_PATHS = [
  { at: [0, 4], path: [[0, 4], [1, 4], [2, 4], [2, 3], [2, 2], [3, 2], [4, 2], [5, 2], [5, 1], [5, 0]] },
  { at: [0, 1], path: [[0, 1], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [3, 4], [4, 4], [5, 4], [6, 4]] },
  { at: [0, 2], path: [[0, 2], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [4, 3], [5, 3], [5, 2]] },
];
const FOLLOW_LOOP = `repeat 9:
    if front_is(red):
        forward()
    else if left_is(red):
        turn_left()
        forward()
    else:
        turn_right()
        forward()`;
const FOLLOW = {
  yellow: {
    name: "yellow-over-red", title: "Yellow over red",
    goal: "A red path, different on each map: paint it yellow from end to end.",
    first: "start_painting(yellow)",
    goals: path => ({ paints: [{ color: "yellow", path }], nothing_else_painted: true }),
  },
  square: {
    name: "follow-the-red-path", title: "Follow the red path",
    goal: "A red path, different on each map: follow it to the square at its end.",
    first: "",
    goals: path => ({ robot_at: path.at(-1) }),
  },
  erase: {
    name: "erase-the-red-path", title: "Erase the red path",
    goal: "A red path, different on each map: erase it from end to end, following it.",
    first: "start_erasing()",
    goals: () => ({ nothing_else_painted: true }),
  },
};
const follow = () => FOLLOW[chosen.follow];

LEVELS.push({
  chapter: "decide",
  get name() { return follow().name; },
  get title() { return follow().title; },
  get goal() { return `${follow().goal} <code>front_is(red)</code> is true when the cell in front of the robot is red, and <code>left_is(red)</code> when the cell on its left is. <code>else if</code> tries another condition when the one before is false.`; },
  hint: "Each round, the robot moves one cell: straight on when the red goes on in front, after a turn otherwise. Every path has nine moves.",
  brings: { words: ["else if", "front_is()", "left_is()"], commands: [], elements: [] },
  get starting_code() { return [`# ${follow().title}, on every map`, follow().first].filter(Boolean).join("\n"); },
  get maps() {
    return RED_PATHS.map(({ at, path }) => ({
      terrain: `
        .......
        .......
        .......
        .......
        .......`,
      robot: { at, facing: "east" },
      paints: [{ color: "red", path }],
      goals: follow().goals(path),
    }));
  },
  get solution() { return [follow().first, FOLLOW_LOOP].filter(Boolean).join("\n"); },
  notes: "The owner's idea (2026-11-28): follow a line by its color, the robot reading where to go. One move per round, so that one count fits every map: each path has ten cells. The robot never looks behind it, so it never turns back. The paths turn both ways, which <code>else if</code> and <code>else</code> sort out. The chapter Loop until brings it back with <code>while</code>, for a path of any length. Painted yellow, the red shows the yellow goal through it and reads orange: the reason for the other two tasks.",
});
