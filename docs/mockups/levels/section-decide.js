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

// The red path of the owner's idea, erased as the robot follows it (chosen by the owner on
// 2026-11-28, over painting it yellow or only reaching its end).
const RED_PATHS = [
  { at: [0, 4], path: [[0, 4], [1, 4], [2, 4], [2, 3], [2, 2], [3, 2], [4, 2], [5, 2], [5, 1], [5, 0]] },
  { at: [0, 1], path: [[0, 1], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [3, 4], [4, 4], [5, 4], [6, 4]] },
  { at: [0, 2], path: [[0, 2], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [4, 3], [5, 3], [5, 2]] },
];

LEVELS.push({
  chapter: "decide",
  name: "erase-the-red-path",
  title: "Erase the red path",
  goal: "A red path, different on each map: erase it as you follow it, to the square at its end. <code>front_is(red)</code> is true when the cell in front of the robot is red, and <code>left_is(red)</code> when the cell on its left is. <code>else if</code> tries another condition when the one before is false.",
  hint: "Each round, the robot moves one cell: straight on when the red goes on in front, after a turn otherwise. Every path has nine moves.",
  brings: { words: ["else if", "front_is()", "left_is()"], commands: [], elements: [] },
  starting_code: `
# Erase the red path to the square, on every map
start_erasing()
`,
  maps: RED_PATHS.map(({ at, path }) => ({
    terrain: `
      .......
      .......
      .......
      .......
      .......`,
    robot: { at, facing: "east" },
    paints: [{ color: "red", path }],
    goals: { robot_at: path.at(-1), nothing_else_painted: true },
  })),
  solution: `
start_erasing()
repeat 9:
    if front_is(red):
        forward()
    else if left_is(red):
        turn_left()
        forward()
    else:
        turn_right()
        forward()
`,
  notes: "The owner's idea (2026-11-28): follow a line by its color, the robot reading where to go. Erased as it is followed (chosen by the owner on 2026-11-28): the goal is met only once no red is left, so a program must pass over every red cell, which the square alone would not check; painted yellow, the red would show the yellow goal through it and read orange. The eraser of The wrong row comes back, given in the starting code so that the level is about the conditions, and an erased cell no longer reads red: the robot never turns back. One move per round, so that one count fits every map: each path has ten cells. The paths turn both ways, which <code>else if</code> and <code>else</code> sort out. The chapter Loop until brings it back with <code>while</code>, for a path of any length.",
});
