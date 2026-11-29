// The first chapter, Hello, robot (First steps until the names round of 2026-11-29): forward(),
// turn_left(), turn_right(), the order of the instructions. Its levels named the same day.
// No sensor yet: a program does the same moves on every map, so each level has one map.

LEVELS.push({
  chapter: "first-steps",
  name: "first-steps",
  title: "First steps",
  title_fr: "Premiers pas",
  goal: "Bring the robot onto the square, three cells ahead. The robot moves on the floor and bumps into the walls. Each line <code>forward()</code> moves it one cell: write the lines it needs, then press <b>Run</b> to watch your program.",
  hint: "One line, one step: the robot needs three <code>forward()</code>, one under the other.",
  brings: { words: ["#", "forward()"], commands: [["Run", "Ctrl+Enter"]], elements: ["floor", "wall", "robot", "stand"] },
  starting_code: `
# Bring the robot onto the square
# A line that starts with # is a comment: the robot skips it
`,
  maps: [{
    terrain: `
      #######
      #.....#
      #######`,
    robot: { at: [1, 1], facing: "east" },
    goals: { robot_at: [4, 1] },
  }],
  solution: `
forward()
forward()
forward()
`,
  notes: "The editor holds a comment only, as at every level whose program the learner writes (decided by the owner on 2026-11-28): the goal names <code>forward()</code>, the learner writes the first line, then presses <b>Run</b>, the first command. A free cell after the square, then the wall: a program that goes too far meets the goal not met again, then the first error, <i>The robot bumped into a wall.</i> The comment says what it is in a second comment, where the learner reads it, in the color that the editor gives the comments: shown rather than told, and the goal keeps its four sentences. A learner who types at the end of the first line writes into the comment, and the robot doesn't move: the second line says why. <code>#</code> in the column New, with its link to the manual, whose first section says it too. Chosen by the owner on 2026-11-29 (the review had found that no text presented the comment), over a sentence in the goal and over the level Mixed-up lines.",
});

LEVELS.push({
  chapter: "first-steps",
  name: "around-the-corner",
  title: "Around the corner",
  title_fr: "Au coin de la rue",
  goal: "Take the robot around both corners to the square. <code>turn_left()</code> and <code>turn_right()</code> turn it a quarter turn on its cell, without moving it.",
  hint: "Follow the path with your finger from the robot: count the cells straight ahead, then say which way it turns, to its own left or right.",
  brings: { words: ["turn_left()", "turn_right()"], commands: [], elements: [] },
  starting_code: `
# Go around the corners to the square
`,
  maps: [{
    terrain: `
      #######
      ####..#
      ####.##
      #....##
      #######`,
    robot: { at: [1, 3], facing: "east" },
    goals: { robot_at: [5, 1] },
  }],
  solution: `
forward()
forward()
forward()
turn_left()
forward()
forward()
turn_right()
forward()
`,
  notes: "The whole path is the learner's to write, the straight parts as the turns. The robot faces right, then up: its left is still the left of the screen, which the next level takes away.",
});

LEVELS.push({
  chapter: "first-steps",
  name: "mixed-up-lines",
  title: "Mixed-up lines",
  title_fr: "Lignes en vrac",
  goal: "Every line the robot needs is already written, in the wrong order. Put them back in order to bring it to the square: <b>Alt+↑</b> and <b>Alt+↓</b> move the line of the cursor.",
  hint: "The robot starts facing down: its left is on your right. Run the program as it is, and look at the line where it bumps.",
  brings: { words: [], commands: [["Move line up", "Alt+↑"], ["Move line down", "Alt+↓"]], elements: [] },
  starting_code: `
# The right lines, in the wrong order
turn_left()
forward()
forward()
turn_right()
forward()
forward()
forward()
turn_left()
forward()
forward()
forward()
`,
  maps: [{
    terrain: `
      #######
      #.##..#
      #.##.##
      #....##
      #######`,
    robot: { at: [1, 1], facing: "south" },
    goals: { robot_at: [5, 1] },
  }],
  solution: `
forward()
forward()
turn_left()
forward()
forward()
forward()
turn_left()
forward()
forward()
turn_right()
forward()
`,
  notes: "A Parsons problem: the lines are given, their order is the task, the idea of the chapter. The one level that starts with code, the code being the task (decided on 2026-11-28). As it is, the program bumps into a wall at its second instruction: the first error to read, and the line it stops on shows where the order goes wrong. The robot faces down, then right, then up: its first turn to the left goes to the right of the screen. The first use of <b>Move line up</b> and <b>Move line down</b>, the shortcuts of a code editor.",
});
