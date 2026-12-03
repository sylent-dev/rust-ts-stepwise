// Chapter Colors (Paint until the names round of 2026-11-29, which named its levels):
// the brush and the eraser as modes, the colors. Still no sensor: one map per level.
// The paint marks are the path to follow, so the maps open up: floor, and no wall to guide.

LEVELS.push({
  chapter: "paint",
  name: "red-carpet",
  title: "Red carpet",
  title_fr: "Tapis rouge",
  goal: "Paint the four marked cells red, the robot's cell first, then go to the square without painting the cells after them. <code>start_painting(red)</code> puts the brush down: it paints its cell, then every cell the robot moves into, until <code>stop_painting()</code> lifts it.",
  hint: "Look at the cells that the map flags after the run, then press <b>Step</b>: after which cell should the brush be lifted?",
  brings: { words: ["start_painting()", "stop_painting()", "red"], commands: [], elements: ["goalPaint", "paint"] },
  starting_code: `
# Paint the red line, then go to the square
`,
  maps: [{
    terrain: `
      .........
      .........
      .........`,
    robot: { at: [1, 1], facing: "east" },
    goals: {
      robot_at: [7, 1],
      paints: [{ color: "red", path: [[1, 1], [2, 1], [3, 1], [4, 1]] }],
      nothing_else_painted: true,
    },
  }],
  solution: `
start_painting(red)
repeat 3:
    forward()
stop_painting()
repeat 3:
    forward()
`,
  notes: "The brush is a mode: once down, it paints every cell until it is lifted, which a learner used to one action per line does not expect. The goal shows the first function that takes a value, a color. Forgetting <code>stop_painting()</code> paints the three cells on the way to the square: the goal <i>no other cell painted</i> is not met, and the map flags each cell painted in excess.",
});

LEVELS.push({
  chapter: "paint",
  name: "sunny-square",
  title: "Sunny square",
  title_fr: "Le carré d'or",
  goal: "Paint a yellow square of side four. Each side is the same moves: a <code>repeat</code> can hold another <code>repeat</code>, its block indented four spaces further.",
  hint: "The robot already stands on the first cell of a side: how many steps does it take to reach the fourth?",
  brings: { words: ["yellow"], commands: [], elements: [] },
  starting_code: `
# Paint a yellow square of side 4
`,
  maps: [{
    terrain: `
      ......
      ......
      ......
      ......
      ......
      ......`,
    robot: { at: [1, 1], facing: "east" },
    goals: {
      paints: [{ color: "yellow", path: [[1, 1], [2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [1, 4], [1, 3], [1, 2], [1, 1]] }],
      nothing_else_painted: true,
    },
  }],
  solution: `
start_painting(yellow)
repeat 4:
    repeat 3:
        forward()
    turn_right()
`,
  notes: "A repeat in a repeat, where it is natural: the side of a square, four times. The brush paints the passages too, so the square closes as a ring. A program without the inner repeat passes as well: the goal and the hint lead to the nesting, and the success panel says what was used. The square comes back in the chapter Teach the robot, two of them, with a function for a side.",
});

LEVELS.push({
  chapter: "paint",
  name: "oops-wrong-row",
  title: "Oops, wrong row",
  title_fr: "Oups, mauvaise rangée",
  goal: "The red line was painted on the wrong row. Erase it, then paint it blue on the row below, where the marks are. <code>start_erasing()</code> puts the eraser down: it removes the paint of its cell, then of every cell the robot moves into, until <code>stop_erasing()</code> lifts it.",
  hint: "Press <b>Step</b> once the red is erased: where does the robot stand, and which way does it face, when the brush goes down?",
  brings: { words: ["start_erasing()", "stop_erasing()", "blue"], commands: [], elements: [] },
  starting_code: `
# Erase the red line, then paint it blue below
`,
  maps: [{
    terrain: `
      ......
      ......
      ......
      ......`,
    robot: { at: [1, 1], facing: "east" },
    paints: [{ color: "red", path: [[1, 1], [2, 1], [3, 1], [4, 1]] }],
    goals: {
      paints: [{ color: "blue", path: [[4, 2], [3, 2], [2, 2], [1, 2]] }],
      nothing_else_painted: true,
    },
  }],
  solution: `
start_erasing()
repeat 3:
    forward()
stop_erasing()
turn_right()
forward()
turn_right()
start_painting(blue)
repeat 3:
    forward()
`,
  notes: "The eraser works as the brush does, a mode that stays until it is lifted; the first map that starts painted. Every cell painted at the start must end unpainted: the map has no mark for a cell to erase, so no goal keeps any red, and the whole red line reads as what goes. Forgetting <code>stop_erasing()</code> costs nothing here, the brush lifting the eraser: the modes were the lesson of Red carpet. The last of the three colors.",
});
