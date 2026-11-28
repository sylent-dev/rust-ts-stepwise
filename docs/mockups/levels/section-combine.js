// Chapter Combine: not, and, or, the conditions combined. Before Loop until, which uses them: the
// loops are still a repeat whose count fits every map, as in Decide.

LEVELS.push({
  chapter: "combine",
  name: "mark-the-doors",
  title: "Mark the doors",
  goal: "Paint every door blue, and nothing else: a door has a wall on the robot's left <b>and</b> a wall on its right. <code>not</code> turns a condition around: <code>not left_is_clear()</code> is true when the cell on the left is a wall. <code>and</code> joins two conditions, and is true when both are.",
  hint: "A wall on one side only is not a door. To paint one cell, put the brush down and lift it at once: the brush paints its cell as soon as it is down.",
  brings: { words: ["not", "and"], commands: [], elements: [] },
  starting_code: `
# Paint every door blue, on every map
`,
  maps: [
    {
      terrain: `
        ...#.#..#...
        ...#.#..#...
        ............
        ...#....#.#.
        ...#....#.#.`,
      robot: { at: [0, 2], facing: "east" },
      goals: {
        paints: [{ color: "blue", path: [[3, 2]] }, { color: "blue", path: [[8, 2]] }],
        nothing_else_painted: true,
      },
    },
    {
      terrain: `
        ..#...#.#.#.
        ..#...#.#.#.
        ............
        ..#.#.#...#.
        ..#.#.#...#.`,
      robot: { at: [0, 2], facing: "east" },
      goals: {
        paints: [{ color: "blue", path: [[2, 2]] }, { color: "blue", path: [[6, 2]] }, { color: "blue", path: [[10, 2]] }],
        nothing_else_painted: true,
      },
    },
    {
      terrain: `
        ..#.#....#..
        ..#.#....#..
        ............
        ....#..#.#..
        ....#..#.#..`,
      robot: { at: [0, 2], facing: "east" },
      goals: {
        paints: [{ color: "blue", path: [[4, 2]] }, { color: "blue", path: [[9, 2]] }],
        nothing_else_painted: true,
      },
    },
  ],
  solution: `
repeat 11:
    forward()
    if not left_is_clear() and not right_is_clear():
        start_painting(blue)
        stop_painting()
`,
  notes: "The first condition made of two sensors: a door is a wall on the left and a wall on the right, which neither sensor says alone. The walls that come from one side only stop half way: a program that reads one sensor paints the cell beside them, and so does one that joins the two with <code>or</code>, the next level; the map flags each cell painted in excess. <code>not</code> comes with <code>and</code>, since the sensors say <i>clear</i> and a door asks for a wall. The brush put down and lifted at once paints one cell, the modes of Paint used another way; in blue, which the levels before used once, the red three times (asked by the owner on 2026-11-28). Eleven rounds on every map, a move then a look each, as the counts of Decide.",
});
