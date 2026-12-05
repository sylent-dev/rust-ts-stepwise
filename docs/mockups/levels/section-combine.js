// Chapter And, or, not (Combine until the names round of 2026-11-29, which named its levels):
// not, and, or, the conditions combined. Before Keep going, which uses them: the loops are
// still a repeat whose count fits every map, as in Look and decide.

// The rooms of Blue doors: the robot walks the middle row, and a wall of a room comes down
// from the top, up from the bottom, or both, its door between them.
const DOOR_ROOMS = [
  {
    terrain: `
      ...#.#..#...
      ...#.#..#...
      ............
      ...#....#.#.
      ...#....#.#.`,
    doors: [3, 8],
  },
  {
    terrain: `
      ..#...#.#.#.
      ..#...#.#.#.
      ............
      ..#.#.#...#.
      ..#.#.#...#.`,
    doors: [2, 6, 10],
  },
  {
    terrain: `
      ..#.#....#..
      ..#.#....#..
      ............
      ....#..#.#..
      ....#..#.#..`,
    doors: [4, 9],
  },
];

// One dot of paint on each cell of the middle row named by its column.
const dotsOnRow = (color, columns) => columns.map(x => ({ color, path: [[x, 2]] }));

// The levels of this chapter paint one cell at a time: the brush put down, then lifted at once.
const stampLoop = (condition, color) => `repeat 11:
    forward()
    if ${condition}:
        start_painting(${color})
        stop_painting()`;

LEVELS.push({
  chapter: "combine",
  name: "blue-doors",
  title: "Blue doors",
  title_fr: "Les portes bleues",
  goal: "Paint every door blue, and nothing else: a door has a wall on the robot's left <b>and</b> a wall on its right. <code>left_is_clear()</code> and <code>right_is_clear()</code> read the cells on either side, as <code>front_is_clear()</code> reads the one in front. <code>not</code> turns a condition around: <code>not left_is_clear()</code> is true when the cell on the left is a wall. <code>and</code> joins two conditions, and is true when both are. To paint one cell, put the brush down and lift it at once: it paints its cell as soon as it is down.",
  hint: "Look at the cells that the map flags after the run: what stands on either side of each?",
  brings: { words: ["left_is_clear()", "right_is_clear()", "not", "and"], commands: [], elements: [] },
  starting_code: `
# Paint every door blue, on every map
`,
  maps: DOOR_ROOMS.map(({ terrain, doors }) => ({
    terrain,
    robot: { at: [0, 2], facing: "east" },
    goals: { paints: dotsOnRow("blue", doors), nothing_else_painted: true },
  })),
  solution: stampLoop("not left_is_clear() and not right_is_clear()", "blue"),
  notes: "The first condition made of two sensors: a door is a wall on the left and a wall on the right, which neither sensor says alone; the sensors of the sides come with it, <code>front_is_clear()</code> turned to the left and to the right. The walls that come from one side only stop half way: a program that reads one sensor paints the cell beside them, and so does one that joins the two with <code>or</code>, the next level; the map flags each cell painted in excess. <code>not</code> comes with <code>and</code>, since the sensors say <i>clear</i> and a door asks for a wall. The brush put down and lifted at once paints one cell, the modes of Colors used another way; in blue, which the levels before used once, the red three times (asked by the owner on 2026-11-28). Eleven rounds on every map, a move then a look each, as the counts of Look and decide.",
});

// Two levels of or (chosen by the owner on 2026-11-28, out of three ideas): the turnings first, the
// loop of the doors with or in place of and, then the path in two colors, or on the color sensors.

// The streets: the robot walks a street between walls, and side streets open from it, up, down,
// or both ways at a crossroads.
const STREETS = [
  {
    terrain: `
      ###.###.####
      ###.###.####
      ............
      #####.#.####
      #####.#.####`,
    turnings: [3, 5, 7],
  },
  {
    terrain: `
      ##.######.##
      ##.######.##
      ............
      ####.####.#.
      ####.####.#.`,
    turnings: [2, 4, 9, 11],
  },
  {
    terrain: `
      #####.####.#
      #####.####.#
      ............
      ##.##.######
      ##.##.######`,
    turnings: [2, 5, 10],
  },
];

// The paths in two colors: each a list of sections, a color and its cells, every section going on
// from the last cell of the one before, which takes the color of the new section.
const TWO_COLOR_PATHS = [
  [["yellow", [[0, 2], [1, 2], [2, 2], [2, 1]]], ["blue", [[2, 1], [2, 0], [3, 0], [4, 0], [4, 1]]], ["yellow", [[4, 1], [4, 2], [4, 3]]]],
  [["blue", [[0, 1], [1, 1], [1, 2]]], ["yellow", [[1, 2], [1, 3], [2, 3], [3, 3], [4, 3]]], ["blue", [[4, 3], [4, 2], [4, 1], [5, 1]]]],
  [["yellow", [[0, 4], [1, 4], [2, 4]]], ["blue", [[2, 4], [3, 4], [3, 3], [3, 2], [4, 2]]], ["yellow", [[4, 2], [5, 2], [5, 1], [6, 1]]]],
];

LEVELS.push({
  chapter: "combine",
  name: "street-lights",
  title: "Street lights",
  title_fr: "Éclairage public",
  goal: "Paint yellow every cell where a street opens on the robot's left <b>or</b> on its right, and nothing else. <code>or</code> joins two conditions, and is true when one of them is true, or both.",
  hint: "Look at the turnings that the map flags: on which side does each open, and is your condition true there?",
  brings: { words: ["or"], commands: [], elements: [] },
  starting_code: `
# Paint every turning yellow, on every map
`,
  maps: STREETS.map(({ terrain, turnings }) => ({
    terrain,
    robot: { at: [0, 2], facing: "east" },
    goals: { paints: dotsOnRow("yellow", turnings), nothing_else_painted: true },
  })),
  solution: stampLoop("left_is_clear() or right_is_clear()", "yellow"),
  notes: "The mirror of Blue doors: the floor is now the streets in the walls, and a turning is a street open on the left or on the right. A program that joins the sensors with <code>and</code>, the habit of the level before, paints only the crossroads, open on both sides, and misses the other turnings, which the map flags as goals not met; one that reads one sensor misses the side streets of the other side. In everyday speech, <i>the streets on the left and on the right</i> is an <code>or</code>: the confusion this level meets, every map holding a crossroads and a side street on each side. No <code>not</code> this time: the sensors say <i>clear</i>, and a turning is clear. Yellow, after the blue of the doors. The next level brings <code>or</code> to the color sensors.",
});

LEVELS.push({
  chapter: "combine",
  name: "two-colors-one-path",
  title: "Two colors, one path",
  title_fr: "Deux couleurs, un chemin",
  goal: "A path in yellow and blue, different on each map: follow it to the square at its end. A sensor reads one color: join two of them with <code>or</code>, as in <code>front_is(yellow) or front_is(blue)</code>.",
  hint: "Press <b>Step</b> up to where the robot leaves the path: which color, on which side, did your conditions not read?",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Follow the path to the square, on every map
`,
  maps: TWO_COLOR_PATHS.map(sections => ({
    terrain: `
      .......
      .......
      .......
      .......
      .......`,
    robot: { at: sections[0][1][0], facing: "east" },
    paints: sections.map(([color, path]) => ({ color, path })),
    goals: { robot_at: sections.at(-1)[1].at(-1) },
  })),
  solution: `
repeat 9:
    if front_is(yellow) or front_is(blue):
        forward()
    else if left_is(yellow) or left_is(blue):
        turn_left()
        forward()
    else:
        turn_right()
        forward()
`,
  notes: "The second level of <code>or</code>, after the warming up of Street lights, on another picture (chosen by the owner on 2026-11-28, along the walls set aside: the rooms of the doors, the question turned). The red path of No red left, in two colors: a sensor asks for one color, so without <code>or</code> the program doubles its cases, <code>else if</code> after <code>else if</code>. Each path has ten cells, one move per round. Reaching the square is the goal, the path not erased: the program reads it all the way, and the chapter Keep going brings the red path back, erased.",
});
