// Chapter Repeat: repeat and its block, the indentation. Still no sensor: one map per level.

LEVELS.push({
  chapter: "repeat",
  name: "the-long-hall",
  title: "The long hall",
  goal: "The square is thirteen cells away. Rather than writing <code>forward()</code> thirteen times, <code>repeat</code> runs the lines of its block as many times as you say. Press <b>Run</b>, then change the number.",
  hint: "Count the cells between the robot and the square: that is the number after <code>repeat</code>.",
  brings: { words: ["repeat"], commands: [], elements: [] },
  starting_code: `
# Reach the square at the end of the hall
repeat 3:
    forward()
`,
  maps: [{
    terrain: `
      ................
      ................
      ................`,
    robot: { at: [0, 1], facing: "east" },
    goals: { robot_at: [13, 1] },
  }],
  solution: `
repeat 13:
    forward()
`,
  notes: "<code>repeat</code> is met by example: the starting code runs, the robot stops short, and the number is the one thing to change. The block of one line, indented by four spaces, is seen before it is written. Open floor: a straight line is the obvious way, and no wall is needed to guide it.",
});

LEVELS.push({
  chapter: "repeat",
  name: "the-staircase",
  title: "The staircase",
  goal: "Climb the staircase to the square. Each step is the same four moves: write them once, in the block of a <code>repeat</code>. The lines of a block are indented by four spaces, and the line after the block goes back to the left.",
  hint: "One step: forward, turn left, forward, turn right. Four steps, then one more cell to the square.",
  brings: { words: [], commands: [["Indent lines", "Tab"]], elements: [] },
  starting_code: `
# Climb the staircase to the square
`,
  maps: [{
    terrain: `
      ####..
      ###..#
      ##..##
      #..###
      ..####`,
    robot: { at: [0, 4], facing: "east" },
    goals: { robot_at: [5, 0] },
  }],
  solution: `
repeat 4:
    forward()
    turn_left()
    forward()
    turn_right()
forward()
`,
  notes: "A block of several lines, written by the learner for the first time, with Tab for the indentation. The last <code>forward()</code> comes after the block: indented by mistake, it runs at each step and the robot bumps into the staircase at the second one, the difference between inside and outside met on the way.",
});

// The winding path, in two shapes to compare (the tabs Level 6): tall U's, legs of two cells, or a
// low wave, legs of one. The walls between the legs leave no shorter way.
const MEANDERS = {
  tall: {
    hint: "One round of the block climbs two cells, goes along two, comes down two and goes along two. What comes after the last round happens once.",
    terrain: `
      ...#...#####
      .#.#.#.#####
      .#...#......`,
    robot: { at: [0, 2], facing: "east" },
    goal: [11, 2],
    rounds: 2,
    block: ["turn_left()", "forward()", "forward()", "turn_right()", "forward()", "forward()", "turn_right()", "forward()", "forward()", "turn_left()", "forward()", "forward()"],
    after: 3,
  },
  low: {
    hint: "One round of the block climbs one cell, goes along two, comes down one and goes along two. What comes after the last round happens once.",
    terrain: `
      ...#...#...####
      .#...#...#.....`,
    robot: { at: [0, 1], facing: "east" },
    goal: [14, 1],
    rounds: 3,
    block: ["turn_left()", "forward()", "turn_right()", "forward()", "forward()", "turn_right()", "forward()", "turn_left()", "forward()", "forward()"],
    after: 2,
  },
};
const meander = () => MEANDERS[chosen.meander];
const meanderCode = inside => {
  const { rounds, block, after } = meander();
  const tail = Array(after).fill("forward()");
  return [`repeat ${rounds}:`, ...block.map(line => `    ${line}`), ...tail.map(line => (inside ? "    " : "") + line)].join("\n");
};

LEVELS.push({
  chapter: "repeat",
  name: "up-and-down",
  title: "Up and down",
  goal: "The program is written, but its last lines are in the block when they should come after it: the robot repeats them and bumps. Take them out of the block: <b>Shift+Tab</b> moves the selected lines back by four spaces.",
  get hint() { return meander().hint; },
  brings: { words: [], commands: [["Unindent lines", "Shift+Tab"]], elements: [] },
  get starting_code() { return `# Up and down, then along the hall\n${meanderCode(true)}`; },
  get maps() {
    const { terrain, robot, goal } = meander();
    return [{ terrain, robot, goals: { robot_at: goal } }];
  },
  get solution() { return meanderCode(false); },
  notes: "A program to fix, as the third level of First steps: the indentation decides what is repeated, the idea of the chapter. As it is, the robot bumps at the end of the first round, at the line the console names. A winding path, unlike the staircase of the level before (asked by the owner on 2026-11-28): a common shape of the robot games, its walls between the legs leaving no shorter way.",
});
