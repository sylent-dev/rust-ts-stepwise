// Chapter First steps: forward(), turn_left(), turn_right(), the order of the instructions.
// No sensor yet: a program does the same moves on every map, so each level has one map.

// The comment, which every level opens with and no text presented (the review of 2026-11-29): three
// places to say it (the tabs of the page), in the starting code of level 1, in its goal, or at In
// the right order, where a comment first stands among lines that the robot runs.
const COMMENT_SENTENCE = "A line that starts with <code>#</code> is a comment: the robot skips it, it is there for you.";

LEVELS.push({
  chapter: "first-steps",
  open: true,
  name: "three-steps-forward",
  title: "Three steps forward",
  get goal() {
    return "Bring the robot onto the square, three cells ahead. The robot moves on the floor and bumps into the walls. Each line <code>forward()</code> moves it one cell: write the lines it needs, then press <b>Run</b> to watch your program." + (chosen.comment === "goal" ? ` ${COMMENT_SENTENCE}` : "");
  },
  hint: "One line, one step: the robot needs three <code>forward()</code>, one under the other.",
  get brings() {
    return { words: chosen.comment === "order" ? ["forward()"] : ["#", "forward()"], commands: [["Run", "Ctrl+Enter"]], elements: ["floor", "wall", "robot", "stand"] };
  },
  get starting_code() {
    return chosen.comment === "code" ? `
# Bring the robot onto the square
# A line that starts with # is a comment: the robot skips it
` : `
# Bring the robot onto the square
`;
  },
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
  get notes() {
    const first = "The editor holds a comment only, as at every level whose program the learner writes (decided by the owner on 2026-11-28): the goal names <code>forward()</code>, the learner writes the first line, then presses <b>Run</b>, the first command. A free cell after the square, then the wall: a program that goes too far meets the goal not met again, then the first error, <i>The robot bumped into a wall.</i>";
    return first + {
      code: " The comment says what it is in a second comment, where the learner reads it, in the color that the editor gives the comments: shown rather than told, and the goal keeps its four sentences. A learner who types at the end of the first line writes into the comment, and the robot doesn't move: the second line says why. <code>#</code> in the column New, with its link to the manual. Its weakness: a line about the comments stays in the learner's first program, harmless. The recommendation.",
      goal: " The comment told by the goal, the proposal of the review of 2026-11-29, and <code>#</code> in the column New. Its weakness: a fifth sentence in the goal of the first level, about a line that the learner has nothing to do with.",
      order: "",
    }[chosen.comment];
  },
});

LEVELS.push({
  chapter: "first-steps",
  name: "around-the-corner",
  title: "Around the corner",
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
  name: "in-the-right-order",
  title: "In the right order",
  open: true,
  get goal() {
    return "Every line the robot needs is already written, in the wrong order. Put them back in order to bring it to the square: <b>Alt+↑</b> and <b>Alt+↓</b> move the line of the cursor." + (chosen.comment === "order" ? " The first line, which starts with <code>#</code>, is a comment: the robot skips it, wherever it stands." : "");
  },
  hint: "The robot starts facing down: its left is on your right. Run the program as it is, and look at the line where it bumps.",
  get brings() {
    return { words: chosen.comment === "order" ? ["#"] : [], commands: [["Move line up", "Alt+↑"], ["Move line down", "Alt+↓"]], elements: [] };
  },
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
  get notes() {
    return "A Parsons problem: the lines are given, their order is the task, the idea of the chapter. The one level that starts with code, the code being the task (decided on 2026-11-28). As it is, the program bumps into a wall at its second instruction: the first error to read, and the line it stops on shows where the order goes wrong. The robot faces down, then right, then up: its first turn to the left goes to the right of the screen. The first use of <b>Move line up</b> and <b>Move line down</b>, the shortcuts of a code editor." + (chosen.comment === "order"
    ? " The comment told here, where it first stands among lines that the robot runs, and where moving it changes nothing: <code>#</code> in the column New. Its weakness: levels 1 and 2 open on a comment without a word on it, and a learner who types at the end of it at level 1 writes into the comment."
    : "");
  },
});
