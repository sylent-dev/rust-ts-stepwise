// Chapter Again and again (Repeat until the names round of 2026-11-29, which named its levels):
// repeat and its block, the indentation. Still no sensor: one map per level.

LEVELS.push({
  chapter: "repeat",
  name: "a-long-way",
  title: "A long way",
  title_fr: "Un long chemin",
  goal: "The square is thirteen cells away. Rather than writing <code>forward()</code> thirteen times, write a <code>repeat</code>: <code>repeat 3:</code> runs the lines of its block three times, the lines under it indented by four spaces.",
  hint: "Does your <code>repeat</code> look exactly like <code>repeat 3:</code> in the goal, its colon and the indented line under it included?",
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
  name: "step-by-step",
  title: "Step by step",
  title_fr: "Pas à pas",
  goal: "Climb the staircase to the square. Each step is the same four moves: write them once, in the block of a <code>repeat</code>. The lines of a block are indented by four spaces, and the line after the block goes back to the left: <b>Tab</b> and <b>Shift+Tab</b> move a line by four spaces.",
  hint: "Follow one stair with your finger: which moves bring the robot onto the next stair, facing right again as at the start? Then look at what is left after the last stair.",
  brings: { words: [], commands: [["Indent lines", "Tab"], ["Unindent lines", "Shift+Tab"]], elements: [] },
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
  notes: "A block of several lines, written by the learner for the first time, with Tab and Shift+Tab for the indentation, the last line going back to the left. The last <code>forward()</code> comes after the block: indented by mistake, it runs at each step and the robot bumps into the staircase at the second one, the difference between inside and outside met on the way.",
});

// A short program to fix (the review of 2026-11-29: reading an error and fixing it is a goal of
// the specs, which only Mixed-up lines and Two sunny squares met on purpose), chosen by the
// owner on 2026-11-29.
LEVELS.push({
  chapter: "repeat",
  name: "bug-hunt",
  title: "Bug hunt",
  title_fr: "Chasse aux bugs",
  goal: "This program has two mistakes: fix them, so that the robot walks around the block to the square. The editor underlines the first one before the run: hold the mouse over it to read its message. Only the run shows the second one: watch where the robot goes.",
  hint: "The line where the robot bumps is not always the line to fix: look at what the robot did before it.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Two mistakes: the editor underlines one, the run shows the other
repeat 3:
    foward()
    forward()
turn_right()
`,
  maps: [{
    terrain: `
      #####
      #...#
      #.#.#
      #...#
      #####`,
    robot: { at: [1, 1], facing: "east" },
    goals: { robot_at: [1, 3] },
  }],
  solution: `
repeat 3:
    forward()
    forward()
    turn_right()
`,
  notes: "A short program to fix, four lines, the code being the task as at Mixed-up lines. Two kinds of mistakes, at the chapter that brings the block: a name mistyped, which the editor underlines before the run and the console lists, its message read on hover; then a line left out of the block, which runs without error until the robot goes straight on and bumps, the run alone showing it. The robot bumps on line 3, the line to fix being line 5: an error shows where the program stopped, not always where it went wrong. After Step by step, whose last line goes back to the left, the same difference between inside and outside, the other way round. Chosen by the owner on 2026-11-29 over As high as far with a variable mistyped and a count from 1, in Count and remember, and over a program written in Python to translate, in Teach the robot.",
});

// The winding paths: big waves, legs of two cells, then small waves, legs of one, each the same
// task on its own map (asked by the owner on 2026-11-28: a program that senses nothing can't pass
// both on two maps of one level). The walls between the legs leave no shorter way. Both are written
// from scratch, and the small waves come back in Keep going, a different number on each map.
const waveCode = ({ rounds, block, after }) => [
  `repeat ${rounds}:`,
  ...block.map(line => `    ${line}`),
  ...Array(after).fill("forward()"),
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
  title_fr: "Grosses vagues",
  goal: "Ride the waves, then go along the hall to the square. Each wave is the same moves: write them once, in the block of a <code>repeat</code>. The moves after the last wave go under the block, back to the left. Press <b>Step</b> to run the program one line at a time: each line of the block runs at each wave.",
  hint: "Press <b>Step</b> through the first wave: when the block ends, does the robot stand at the foot of the next wave, facing right as at the start?",
  brings: { words: [], commands: [["Step", "F10"]], elements: [] },
  starting_code: `
# Ride the waves, then along the hall
`,
  maps: [{
    terrain: `
      ...#...#####
      .#.#.#.#####
      .#...#......`,
    robot: { at: [0, 2], facing: "east" },
    goals: { robot_at: [11, 2] },
  }],
  solution: waveCode(BIG_WAVES),
  notes: "Written from scratch, rather than a program to fix (decided by the owner on 2026-11-28: a long program given clutters the mind of a beginner). The indentation decides what is repeated, the idea of the chapter: a line after the block indented by mistake runs at each round, and the robot bumps at the end of the first one, at the line the console names, a mistake the learner makes and fixes alone. A winding path, unlike the staircase of the level before (asked by the owner on 2026-11-28), a common shape of the robot games. The chapter Keep going brings the small waves back, a different number on each map: no <code>repeat</code> passes them all, a <code>while</code> does. It brings <b>Step</b>, which shows each line of the block run at each round, and where a line indented by mistake runs (the commands of the screen spread where each becomes useful, decided by the owner on 2026-11-29).",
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
  title_fr: "Petites vagues",
  goal: "Smaller waves this time: ride them to the square, one round of the block for each wave, then the moves after the last wave, back to the left.",
  hint: "Trace one wave with your finger, from the robot to the foot of the next: what changes from a wave of Big waves? Then count the waves on the map.",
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
  solution: waveCode(SMALL_WAVES),
  notes: "The same idea as the level before on another shape: the legs change, the block with them, so that the learner writes a block again rather than the same one. Three rounds of a block of ten lines, then two lines after it: a line indented by mistake bumps at the end of the first round, as in Big waves. The last level of the chapter, which the learner leaves knowing what a block repeats. It comes back in Keep going, a different number of waves on each map.",
});
