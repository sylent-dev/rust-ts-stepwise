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

// Two more levels whose program is given, its lines locked, and whose functions the learner
// writes (chosen by the owner on 2026-11-29): a function called in a loop, then two functions that
// name the moves of a step.

LEVELS.push({
  chapter: "functions",
  name: "the-four-corners",
  title: "The four corners",
  goal: "The program is written, its lines locked: it walks around the room and calls <code>corner()</code> in each corner. Write the function above it, so that each call paints a small blue square of side two in its corner. The room is never the same size.",
  hint: "From the corner, facing the wall: four times, a turn to the right and a step. Lift the brush at the end of the function.",
  brings: { words: [], commands: [], elements: [] },
  locked: [2, 3, 4, 5, 6],
  starting_code: `
# Write the function corner() above these lines
repeat 4:
    while front_is_clear():
        forward()
    corner()
    turn_right()
`,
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
  notes: "A function called in a loop, four times, on rooms of three sizes: the walk of Paint the border is given, and the learner writes the block of the corners. The function must end where it started, facing the wall, so that the walk goes on: its four turns to the right bring the robot back. Its calls locked as in Two yellow squares.",
});

LEVELS.push({
  chapter: "functions",
  name: "over-the-hill",
  title: "Over the hill",
  goal: "The program is written, its lines locked: it climbs over the hill with <code>step_up()</code> and <code>step_down()</code>. Write both functions above it: a step up is a step forward and a cell up, a step down a step forward and a cell down.",
  hint: "The block of a step of The staircase, in <code>step_up()</code>; the same turned the other way in <code>step_down()</code>.",
  brings: { words: [], commands: [], elements: [] },
  locked: [2, 3, 4, 5, 6, 7, 8],
  starting_code: `
# Write the functions step_up() and step_down() above these lines
repeat 3:
    step_up()
forward()
forward()
repeat 3:
    step_down()
forward()
`,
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
  notes: "The staircase of Repeat, up and down: two functions whose names say the moves, and a program that reads as the hill. Functions for reading rather than for writing less; the learner writes two at once, each defined above the lines that call it. Its calls locked as in Two yellow squares. One map, the program being given.",
});
