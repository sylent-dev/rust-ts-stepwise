// Chapter Decide: if, else, else if, the sensors. The first chapter whose levels have several maps:
// a program that reads the map can pass them all, and one that only counts can't.

LEVELS.push({
  chapter: "decide",
  name: "to-the-wall",
  title: "To the wall",
  goal: "Walk to the square by the wall. This level has three maps, in the tabs above the map, and one program must pass them all: the wall is never at the same place. <code>if</code> runs its block only when its condition is true, and <code>front_is_clear()</code> is true when the cell in front of the robot is free; the edge of the map is a wall too.",
  hint: "Run the program on each map. The robot must step forward only when the cell in front is free.",
  brings: { words: ["if", "front_is_clear()"], commands: [], elements: [] },
  starting_code: `
# Walk to the square by the wall, on every map
`,
  maps: [
    {
      terrain: `
        ..........#
        ..........#
        ..........#`,
      robot: { at: [0, 1], facing: "east" },
      goals: { robot_at: [9, 1] },
    },
    {
      terrain: `
        ......#....
        ......#....
        ......#....`,
      robot: { at: [0, 1], facing: "east" },
      goals: { robot_at: [5, 1] },
    },
    {
      terrain: `
        ...#.......
        ...#.......
        ...#.......`,
      robot: { at: [0, 1], facing: "east" },
      goals: { robot_at: [2, 1] },
    },
  ],
  solution: `
repeat 9:
    if front_is_clear():
        forward()
`,
  notes: "The first level with several maps (decided on 2026-11-28): a program that only counts, the habit of Repeat, passes map 1 and bumps on map 2, which shows the learner why one program for every map has to look before it moves. Nine rounds, more than maps 2 and 3 need: the rounds left do nothing. Map 1 ends on a wall too, and the goal says once that the edge of the map is one, which later levels use (seen in the review of 2026-11-29). The chapter Loop until brings this walk back with <code>while</code>, which needs no count.",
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
  notes: "The solution of the level before walks to the first corner and stops there: <code>else</code> is what it lacks. Each map takes thirteen rounds, a move or a turn each, so that one count fits them all (one or two more only turn the robot on its square); a corridor that turned right would need the next level. The corridors guide, as in First steps: the walls are what the robot reads.",
});

// A level between Left turns and Erase the red path, which brings front_is() alone (the review of
// 2026-11-29: level 13 brought three words, the eraser and three cases at once). Three ideas to
// compare (the tabs of the page).

// The cells of a path from `start`, each leg a direction and a number of moves.
function legsPath(start, legs) {
  const steps = { east: [1, 0], north: [0, -1], west: [-1, 0], south: [0, 1] };
  const path = [start];
  for (const [direction, moves] of legs) {
    for (let move = 0; move < moves; move++) {
      const [x, y] = path.at(-1);
      path.push([x + steps[direction][0], y + steps[direction][1]]);
    }
  }
  return path;
}

// The red lines of Follow the red line, turning left only, once, twice, three times: thirteen
// rounds each, a move or a turn, as the corridors of Left turns.
const LEFT_RED_LINES = [
  legsPath([0, 5], [["east", 7], ["north", 5]]),
  legsPath([0, 4], [["east", 5], ["north", 3], ["west", 3]]),
  legsPath([0, 5], [["east", 4], ["north", 3], ["west", 2], ["south", 1]]),
];

// The red cells of Red walls, each one in front of a turn: thirteen rounds on every map.
const RED_WALLS = [
  { at: [0, 4], walls: [[5, 4], [4, 0]], stop: [0, 1] },
  { at: [0, 2], walls: [[7, 2], [6, 0]], stop: [2, 1] },
  { at: [0, 4], walls: [[7, 4], [6, 1]], stop: [3, 2] },
];

const FRONT_IS = {
  line: {
    name: "follow-the-red-line",
    title: "Follow the red line",
    goal: "A red line on the floor, different on each map, turns left only: follow it to the square at its end. <code>front_is(red)</code> is true when the cell in front of the robot is red.",
    hint: "The program of Left turns, the red line in place of the corridor: each round, a step along the red or a turn.",
    starting: `
# Follow the red line to the square, on every map
`,
    maps: LEFT_RED_LINES.map(path => ({
      terrain: [...Array(6)].map(() => "........").join("\n"),
      robot: { at: path[0], facing: "east" },
      paints: [{ color: "red", path }],
      goals: { robot_at: path.at(-1) },
    })),
    solution: `
repeat 13:
    if front_is(red):
        forward()
    else:
        turn_left()
`,
    notes: "The idea of the review (2026-11-29): the left turns of level 12 drawn in paint on open floor, so that <code>front_is()</code> comes alone, before Erase the red path adds <code>else if</code>, <code>left_is()</code> and the eraser. The program of Left turns with one condition changed: the sensor reads a color as <code>front_is_clear()</code> read a wall. Thirteen rounds on every map, as in Left turns, a move or a turn each; the lines turn left once, twice, three times, and the next level turns both ways. The smallest step, a picture that the next level reuses: the recommendation.",
  },
  dots: {
    name: "only-the-red",
    title: "Only the red",
    goal: "Red and blue dots lie along the hall, never at the same places: erase the red ones and keep the blue. <code>front_is(red)</code> is true when the cell in front of the robot is red.",
    hint: "The eraser put down erases the cell of the robot at once: step onto a red cell first, then erase it.",
    starting: `
# Erase the red dots and keep the blue, on every map
`,
    maps: [
      { reds: [3, 7, 8], blues: [5, 10] },
      { reds: [2, 6, 10], blues: [4, 7] },
      { reds: [4, 5, 9, 11], blues: [2, 8] },
    ].map(({ reds, blues }) => ({
      terrain: [...Array(3)].map(() => "............").join("\n"),
      robot: { at: [0, 1], facing: "east" },
      paints: [...reds.map(x => ({ color: "red", path: [[x, 1]] })), ...blues.map(x => ({ color: "blue", path: [[x, 1]] }))],
      goals: { paints: blues.map(x => ({ color: "blue", path: [[x, 1]] })), nothing_else_painted: true },
    })),
    solution: `
repeat 11:
    if front_is(red):
        forward()
        start_erasing()
        stop_erasing()
    else:
        forward()
`,
    notes: "A mix of Paint and Decide around the new sensor: the eraser of The wrong row, put down and lifted at once on each red cell, the robot standing on it. The blue dots catch a program that erases the whole hall; and on map 3, a blue dot just before a red one catches the eraser put down before the step, which erases the cell of the robot at once, the blue under it (met by the first drawing of this level). Its weakness: the eraser's timing is a lesson of Paint rather than of the sensor, and the stamp of Mark the doors would come here first, in the level meant to make the step before Erase the red path smaller.",
  },
  walls: {
    name: "red-walls",
    title: "Red walls",
    goal: "Red cells stand on the floor, never at the same places, and the robot never steps on one: walk to the square, turning left in front of each red cell. <code>front_is(red)</code> is true when the cell in front of the robot is red.",
    hint: "The program of Left turns, a red cell in place of a wall.",
    starting: `
# Turn left at each red cell to the square, on every map
`,
    maps: RED_WALLS.map(({ at, walls, stop }) => ({
      terrain: [...Array(5)].map(() => ".........").join("\n"),
      robot: { at, facing: "east" },
      paints: walls.map(cell => ({ color: "red", path: [cell] })),
      goals: { robot_at: stop },
    })),
    solution: `
repeat 13:
    if front_is(red):
        turn_left()
    else:
        forward()
`,
    notes: "The program of Left turns, its two blocks swapped: the paint read as a wall, the sensor of the walls turned into one of the colors. As small a step as the red line; but a red cell that turns the robot is a rule of this level alone, and the route stays hidden until the run, which the signs of Follow the signs, in Challenges, take further: this level would spend their surprise.",
  },
};
const frontIsLevel = () => FRONT_IS[chosen.front];

LEVELS.push({
  chapter: "decide",
  open: true,
  get name() { return frontIsLevel().name; },
  get title() { return frontIsLevel().title; },
  get goal() { return frontIsLevel().goal; },
  get hint() { return frontIsLevel().hint; },
  brings: { words: ["front_is()"], commands: [], elements: [] },
  get starting_code() { return frontIsLevel().starting; },
  get maps() { return frontIsLevel().maps; },
  get solution() { return frontIsLevel().solution; },
  get notes() { return frontIsLevel().notes; },
});

// The red path of the owner's idea, the robot on its first cell, erased as the robot follows it (chosen by the owner on
// 2026-11-28, over painting it yellow or only reaching its end).
const RED_PATHS = [
  [[0, 4], [1, 4], [2, 4], [2, 3], [2, 2], [3, 2], [4, 2], [5, 2], [5, 1], [5, 0]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [3, 4], [4, 4], [5, 4], [6, 4]],
  [[0, 2], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [4, 3], [5, 3], [5, 2]],
];

LEVELS.push({
  chapter: "decide",
  name: "erase-the-red-path",
  title: "Erase the red path",
  goal: "A red path, different on each map: put the eraser down and follow the path to the square at its end, so that no red is left. <code>front_is(red)</code> is true when the cell in front of the robot is red, and <code>left_is(red)</code> when the cell on its left is. <code>else if</code> tries another condition when the one before is false.",
  hint: "Each round, the robot moves one cell: straight on when the red goes on in front, after a turn otherwise. Every path has nine moves.",
  brings: { words: ["else if", "front_is()", "left_is()"], commands: [], elements: [] },
  starting_code: `
# Erase the red path to the square, on every map
`,
  maps: RED_PATHS.map(path => ({
    terrain: `
      .......
      .......
      .......
      .......
      .......`,
    robot: { at: path[0], facing: "east" },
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
  notes: "The owner's idea (2026-11-28): follow a line by its color, the robot reading where to go. Erased as it is followed (chosen by the owner on 2026-11-28): the goal is met only once no red is left, so a program must pass over every red cell, which the square alone would not check; painted yellow, the red would show the yellow goal through it and read orange. The eraser of The wrong row comes back, for the learner to remember, and an erased cell no longer reads red: the robot never turns back. One move per round, so that one count fits every map: each path has ten cells. The paths turn both ways, which <code>else if</code> and <code>else</code> sort out. The chapter Loop until brings it back with <code>while</code>, for a path of any length.",
});
