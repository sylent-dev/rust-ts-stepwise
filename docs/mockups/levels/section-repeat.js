// Chapter Repeat: repeat and its block, the indentation. Still no sensor: one map per level.

LEVELS.push({
  chapter: "repeat",
  name: "the-long-hall",
  title: "The long hall",
  goal: "The square is thirteen cells away. Rather than writing <code>forward()</code> thirteen times, write a <code>repeat</code>: <code>repeat 3:</code> runs three times the lines of its block, the lines under it indented by four spaces.",
  hint: "Count the cells between the robot and the square: that is the number after <code>repeat</code>.",
  brings: { words: ["repeat"], commands: [], elements: [] },
  starting_code: `
# Reach the square at the end of the hall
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
  notes: "<code>repeat</code> is written from the goal, which shows it with another number: after the <code>:</code>, the editor indents the next line by itself, and the block of one line is there. Open floor: a straight line is the obvious way, and no wall is needed to guide it.",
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

// The winding paths: big waves, legs of two cells, then small waves, legs of one, each the same
// task on its own map (asked by the owner on 2026-11-28: a program that senses nothing can't pass
// both on two maps of one level). The walls between the legs leave no shorter way.
const waveCode = ({ rounds, block, after }, inside) => [
  `repeat ${rounds}:`,
  ...block.map(line => `    ${line}`),
  ...Array(after).fill((inside ? "    " : "") + "forward()"),
].join("\n");

const BIG_WAVES = {
  rounds: 2,
  block: ["turn_left()", "forward()", "forward()", "turn_right()", "forward()", "forward()", "turn_right()", "forward()", "forward()", "turn_left()", "forward()", "forward()"],
  after: 3,
};

LEVELS.push({
  chapter: "repeat",
  name: "big-waves",
  title: "Big waves",
  goal: "The program is written, but its last lines are in the block when they should come after it: the robot repeats them and bumps. Take them out of the block: <b>Shift+Tab</b> moves the selected lines back by four spaces.",
  hint: "One round of the block climbs two cells, goes along two, comes down two and goes along two. What comes after the last round happens once.",
  brings: { words: [], commands: [["Unindent lines", "Shift+Tab"]], elements: [] },
  starting_code: `# Ride the waves, then along the hall\n${waveCode(BIG_WAVES, true)}`,
  maps: [{
    terrain: `
      ...#...#####
      .#.#.#.#####
      .#...#......`,
    robot: { at: [0, 2], facing: "east" },
    goals: { robot_at: [11, 2] },
  }],
  solution: waveCode(BIG_WAVES, false),
  notes: "A program to fix, as the third level of First steps, the other level that starts with code: the indentation decides what is repeated, the idea of the chapter. As it is, the robot bumps at the end of the first round, at the line the console names. A winding path, unlike the staircase of the level before (asked by the owner on 2026-11-28), a common shape of the robot games.",
});

const SMALL_WAVES = {
  rounds: 3,
  block: ["turn_left()", "forward()", "turn_right()", "forward()", "forward()", "turn_right()", "forward()", "turn_left()", "forward()", "forward()"],
  after: 2,
};

LEVELS.push({
  chapter: "repeat",
  name: "small-waves",
  title: "Small waves",
  goal: "Small waves this time, and the program is yours to write: one round of the block for each wave, then what comes after the last wave, back to the left.",
  hint: "One round of the block climbs one cell, goes along two, comes down one and goes along two. Count the waves: that is the number after <code>repeat</code>.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Ride the small waves to the square
`,
  maps: [{
    terrain: `
      ...#...#...####
      .#...#...#.....`,
    robot: { at: [0, 1], facing: "east" },
    goals: { robot_at: [14, 1] },
  }],
  solution: waveCode(SMALL_WAVES, false),
  notes: "The same idea as the level before, written alone this time: a program to fix, then one to write, the help taken away step by step. Three rounds of a block of ten lines, then two lines after it: a line indented by mistake bumps at the end of the first round, as in Big waves. The last level of the chapter, which the learner leaves knowing what a block repeats.",
});
