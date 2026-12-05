// Chapter Look and decide (Decide until the names round of 2026-11-29, which named its levels):
// if, else, else if, the sensors. The first chapter whose levels have several maps: a program that
// reads the map can pass them all, and one that only counts can't.

LEVELS.push({
  chapter: "decide",
  name: "where-is-the-wall",
  title: "Where is the wall?",
  title_fr: "Où est le mur\u00a0?",
  goal: "Walk to the square by the wall. This level has three maps, in the tabs above the map, and one program must pass them all: the wall is never at the same place. <code>if</code> runs its block only when its condition is true, and <code>front_is_clear()</code> is true when the cell in front of the robot is free; the edge of the map is a wall too. <b>Ctrl+Space</b> in the code lists every word the robot knows, the sensors among them.",
  hint: "Run your program on each map: where does the robot bump? Does it look in front before it moves?",
  brings: { words: ["if", "front_is_clear()"], commands: [["Commands", "Ctrl+Space"]], elements: [] },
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
  notes: "The first level with several maps (decided on 2026-11-28): a program that only counts, the habit of Again and again, passes map 1 and bumps on map 2, which shows the learner why one program for every map has to look before it moves. Nine rounds, more than maps 2 and 3 need: the rounds left do nothing. Map 1 ends on a wall too, and the goal says once that the edge of the map is one, which later levels use (seen in the review of 2026-11-29). The chapter Keep going brings this walk back with <code>while</code>, which needs no count. It brings the menu of the commands with the first sensor: the learner finds the others there, <code>left_is_clear()</code> at Blue doors (the commands of the screen spread where each becomes useful, decided by the owner on 2026-11-29).",
});

LEVELS.push({
  chapter: "decide",
  name: "always-left",
  title: "Always left",
  title_fr: "Toujours à gauche",
  goal: "The corridor turns left, never at the same place. <code>else</code> follows the block of an <code>if</code>: its own block runs when the condition is false.",
  hint: "Press <b>Step</b> up to the first corner: what does your program make the robot do when the cell in front is not free?",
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
  notes: "The solution of the level before walks to the first corner and stops there: <code>else</code> is what it lacks. Each map takes thirteen rounds, a move or a turn each, so that one count fits them all (one or two more only turn the robot on its square); a corridor that turned right would need the next level. The corridors guide, as in the first chapter: the walls are what the robot reads.",
});

// A level between Always left and No red left, which brings front_is() alone (the review of
// 2026-11-29: No red left brought three words, the eraser and three cases at once).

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

// The red lines of On the red line, turning left only, once, twice, three times: thirteen
// rounds each, a move or a turn, as the corridors of Always left.
const LEFT_RED_LINES = [
  legsPath([0, 5], [["east", 7], ["north", 5]]),
  legsPath([0, 4], [["east", 5], ["north", 3], ["west", 3]]),
  legsPath([0, 5], [["east", 4], ["north", 3], ["west", 2], ["south", 1]]),
];

LEVELS.push({
  chapter: "decide",
  name: "on-the-red-line",
  title: "On the red line",
  title_fr: "Le fil rouge",
  goal: "A red line on the floor, different on each map, turns left only: follow it to the square at its end. <code>front_is(red)</code> is true when the cell in front of the robot is red.",
  hint: "Your program of Always left followed the walls of a corridor, and nothing blocks the robot here: what can it read in front of it instead?",
  brings: { words: ["front_is()"], commands: [], elements: [] },
  starting_code: `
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
  notes: "The idea of the review (2026-11-29): the turns of Always left drawn in paint on open floor, so that <code>front_is()</code> comes alone, before No red left adds <code>else if</code>, <code>left_is()</code> and the eraser. The program of Always left with one condition changed: the sensor reads a color as <code>front_is_clear()</code> read a wall. Thirteen rounds on every map, as in Always left, a move or a turn each; the lines turn left once, twice, three times, and the next level turns both ways. Chosen by the owner on 2026-11-29 over the red and blue dots of a hall, whose eraser was a lesson of Colors rather than of the sensor, and over red cells read as walls, a rule of one level that would spend the surprise of Follow the signs.",
});

// The red path of the owner's idea, the robot on its first cell, erased as the robot follows it
// (chosen by the owner on 2026-11-28, over painting it yellow or only reaching its end).
const RED_PATHS = [
  [[0, 4], [1, 4], [2, 4], [2, 3], [2, 2], [3, 2], [4, 2], [5, 2], [5, 1], [5, 0]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [3, 4], [4, 4], [5, 4], [6, 4]],
  [[0, 2], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [4, 3], [5, 3], [5, 2]],
];

LEVELS.push({
  chapter: "decide",
  name: "no-red-left",
  title: "No red left",
  title_fr: "Décapage",
  goal: "A red path, different on each map, turns both ways now: put the eraser down and follow the path to the square at its end, so that no red is left. <code>left_is(red)</code> is true when the cell on the robot's left is red, as <code>front_is(red)</code> for the cell in front. <code>else if</code> tries another condition when the one before is false.",
  hint: "Press <b>Step</b> until the robot goes the wrong way: on which side does the red go on, and which condition of your program reads that side?",
  brings: { words: ["else if", "left_is()"], commands: [], elements: [] },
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
  notes: "The owner's idea (2026-11-28): follow a line by its color, the robot reading where to go; On the red line, the level before, brought <code>front_is()</code> alone (the review of 2026-11-29), so that this one brings <code>else if</code> and <code>left_is()</code>. Erased as it is followed (chosen by the owner on 2026-11-28): the goal is met only once no red is left, so a program must pass over every red cell, which the square alone would not check; painted yellow, the red would show the yellow goal through it and read orange. The eraser of Oops, wrong row, comes back for the learner to remember, and an erased cell no longer reads red: the robot never turns back. One move per round, so that one count fits every map: each path has ten cells. The paths turn both ways, which <code>else if</code> and <code>else</code> sort out. The chapter Keep going brings it back with <code>while</code>, for a path of any length.",
});
