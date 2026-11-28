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

LEVELS.push({
  chapter: "repeat",
  name: "down-the-stairs",
  title: "Down the stairs",
  goal: "The program is written, but some of its lines are in the block when they should come after it: the robot repeats them and bumps. Take them out of the block: <b>Shift+Tab</b> moves the selected lines back by four spaces.",
  hint: "A step is two cells forward, a turn to the right, one cell down and a turn to the left. What comes after the last step happens once.",
  brings: { words: [], commands: [["Unindent lines", "Shift+Tab"]], elements: [] },
  starting_code: `
# Down the stairs, then along the hall
repeat 3:
    forward()
    forward()
    turn_right()
    forward()
    turn_left()
    forward()
    forward()
    forward()
    forward()
`,
  maps: [{
    terrain: `
      ...########
      ##...######
      ####...####
      ######.....`,
    robot: { at: [0, 0], facing: "east" },
    goals: { robot_at: [10, 3] },
  }],
  solution: `
repeat 3:
    forward()
    forward()
    turn_right()
    forward()
    turn_left()
forward()
forward()
forward()
forward()
`,
  notes: "A program to fix, as the third level of First steps: the indentation decides what is repeated, the idea of the chapter. As it is, the robot bumps in the first round of the block, at the line the console names. Steps two cells wide and going down: not the staircase of the level before.",
});
