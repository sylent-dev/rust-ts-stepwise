// Chapter Functions: function, parameters, return. A function never lets a program do what it
// could not do without it: it names a block, so that the program reads as its task and a block is
// written once. No map can ask for one; a starting code that calls it can.


// The cells of the ring of a square of `side` cells, from its top left cell.
const squareRing = ([left, top], side) => {
  const cells = [];
  for (let y = top; y < top + side; y++) {
    for (let x = left; x < left + side; x++) {
      if (x === left || x === left + side - 1 || y === top || y === top + side - 1) cells.push([x, y]);
    }
  }
  return cells;
};

// A ring painted as one stroke: its cells in order around it, from its top left cell, clockwise.
const ringStroke = (corner, side) => ringPath(corner, [corner[0] + side - 1, corner[1] + side - 1]);

// The cells of the walk over the hill of The hill, three steps up, the top, three steps down.
const HILL = `
  ##########
  ##########
  ###....###
  ##..##..##
  #..####..#
  ..######..`;

LEVELS.push({
  chapter: "functions",
  name: "two-yellow-squares",
  title: "Two yellow squares",
  goal: "The program is written and calls <code>square()</code> twice, its lines locked: write the function above it, so that each call paints a yellow square of side four. <code>function square():</code> names the block under it; <code>square()</code> runs it, wherever it is called. A function is defined above the lines that call it.",
  hint: "The square of A yellow square, in the block of the function. Lift the brush at its end, or the walk between the squares is painted too.",
  brings: { words: ["function"], commands: [], elements: [] },
  locked: [2, 3, 4, 5],
  starting_code: `
# Write the function square() above these lines
square()
repeat 6:
    forward()
square()
`,
  maps: [{
    terrain: [...Array(6)].map(() => "............").join("\n"),
    robot: { at: [1, 1], facing: "east" },
    goals: { paints: [{ color: "yellow", path: ringStroke([1, 1], 4) }, { color: "yellow", path: ringStroke([7, 1], 4) }], nothing_else_painted: true },
  }],
  solution: `
function square():
    start_painting(yellow)
    repeat 4:
        repeat 3:
            forward()
        turn_right()
    stop_painting()

square()
repeat 6:
    forward()
square()
`,
  notes: "A yellow square comes back, twice, as its card promised. The program is given and calls a function that does not exist yet, so the learner writes the function, which no map could ask for: the one level of the chapter that starts with code, the code being the task. Written under the calls, the function meets the rule of the language, <i>defined on line 6 but called on line 2</i>. Forgetting <code>stop_painting()</code> in the function paints the walk between the squares. The calls are locked (decided by the owner on 2026-11-29): the goals read only the map, and without the lock a learner could erase them and paint both squares without a function. One map, the squares drawn by the calls.",
});

// Level 41, two more uses of a function to compare (the tabs of the page), after Two yellow
// squares, chosen by the owner on 2026-11-29 as the first function, its calls locked.
const FUNCTIONS_IN_USE = {
  corners: {
    name: "the-four-corners",
    title: "The four corners",
    goal: "Paint a small blue square of side two in each corner of the room, never the same size. <code>function corner():</code> names the block under it; <code>corner()</code> runs it, wherever it is called. A function is defined above the lines that call it.",
    hint: "In each corner, the same small square: write it once, in a function, and call it from the walk of Paint the border.",
    words: ["function"],
    starting: "\n# Paint a small square in each corner, on every map\n",
    maps: [[6, 5], [10, 6], [8, 8]].map(([width, depth]) => ({
      terrain: [...Array(depth)].map(() => ".".repeat(width)).join("\n"),
      robot: { at: [0, 0], facing: "east" },
      goals: {
        paints: [[width - 2, 0], [width - 2, depth - 2], [0, depth - 2], [0, 0]].map(corner => ({ color: "blue", path: ringStroke(corner, 2) })),
        nothing_else_painted: true,
      },
    })),
    solution: `
function corner():
    start_painting(blue)
    repeat 4:
        turn_right()
        forward()
    stop_painting()

repeat 4:
    while front_is_clear():
        forward()
    corner()
    turn_right()
`,
    notes: "Paint the border with a block in each corner: the function called in a loop, on rooms of three sizes. The block could be written in the loop itself, used once there: the function makes the walk read as its task, a corner at each turn, but nothing asks for it, and the success panel says whether it was used.",
  },
  hill: {
    name: "over-the-hill",
    title: "Over the hill",
    goal: "Climb over the hill to the square: three steps up, along the top, three steps down. Name the moves of a step: <code>function step_up():</code> names the block under it, and <code>step_up()</code> runs it. A function is defined above the lines that call it.",
    hint: "Two functions, <code>step_up()</code> and <code>step_down()</code>, then a program that reads as the hill.",
    words: ["function"],
    starting: "\n# Climb over the hill to the square\n",
    maps: [{
      terrain: HILL,
      robot: { at: [0, 5], facing: "east" },
      goals: { robot_at: [9, 5] },
    }],
    solution: `
function step_up():
    forward()
    turn_left()
    forward()
    turn_right()

function step_down():
    forward()
    turn_right()
    forward()
    turn_left()

repeat 3:
    step_up()
forward()
forward()
repeat 3:
    step_down()
forward()
`,
    notes: "The staircase of Repeat, up and down: two functions whose names say the moves, and a program that reads as the hill. Functions for reading rather than for writing less: the blocks would fit in the two <code>repeat</code> as well, which nothing forbids. One map.",
  },
};
const functionInUse = () => FUNCTIONS_IN_USE[chosen.function];

LEVELS.push({
  chapter: "functions",
  open: true,
  get name() { return functionInUse().name; },
  get title() { return functionInUse().title; },
  get goal() { return functionInUse().goal; },
  get hint() { return functionInUse().hint; },
  get brings() { return { words: functionInUse().words, commands: [], elements: [] }; },
  get starting_code() { return functionInUse().starting; },
  get maps() { return functionInUse().maps; },
  get solution() { return functionInUse().solution; },
  get notes() { return functionInUse().notes; },
});
