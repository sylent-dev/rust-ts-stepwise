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

// Three first parameters, each kept as a level in this order (chosen by the owner on 2026-11-29),
// each program given and locked: a walk, squares of every size, a flag.

LEVELS.push({
  chapter: "functions",
  name: "your-own-walk",
  title: "Your own walk",
  goal: "The program is written, its lines locked: it calls <code>walk(3)</code>, <code>walk(4)</code>… Write the function above it, so that <code>walk(steps)</code> moves the robot that many cells. <code>function walk(steps):</code> gives the function a parameter, <code>steps</code>, a variable that takes the value of each call.",
  hint: "A <code>repeat</code> of <code>steps</code> rounds, in the block of the function.",
  brings: { words: [], commands: [], elements: [] },
  locked: [2, 3, 4, 5, 6, 7, 8],
  starting_code: `
# Write the function walk(steps) above these lines
walk(3)
turn_left()
walk(4)
turn_right()
walk(5)
turn_right()
walk(2)
`,
  maps: [{
    terrain: `
        ###......
        ###.####.
        ###.####.
        ###.#####
        ....#####`,
    robot: { at: [0, 4], facing: "east" },
    goals: { robot_at: [8, 2] },
  }],
  solution: `
function walk(steps):
    repeat steps:
        forward()

walk(3)
turn_left()
walk(4)
turn_right()
walk(5)
turn_right()
walk(2)
`,
  notes: "The idea of the backlog (2026-11-22): the learner writes the <code>forward()</code> with a number that the owner asked for and that the language kept without one, and makes the language richer themselves. The simplest parameter, the count of a <code>repeat</code>, on the corridors of Around the corner.",
});

LEVELS.push({
  chapter: "functions",
  name: "squares-of-every-size",
  title: "Squares of every size",
  goal: "The program is written, its lines locked: it calls <code>square(2)</code>, <code>square(3)</code> and <code>square(4)</code>. Write the function above it, so that each call paints a yellow square of that side. <code>function square(side):</code> gives the function a parameter, <code>side</code>; <code>-</code> subtracts: a side of 4 cells is 3 steps.",
  hint: "The square of Two yellow squares, its count of steps on a side computed from <code>side</code>.",
  brings: { words: ["-"], commands: [], elements: [] },
  locked: [2, 3, 4, 5, 6, 7, 8],
  starting_code: `
# Write the function square(side) above these lines
square(2)
repeat 3:
    forward()
square(3)
repeat 4:
    forward()
square(4)
`,
  maps: [{
    terrain: [...Array(4)].map(() => "...........").join("\n"),
    robot: { at: [0, 0], facing: "east" },
    goals: { paints: [[[0, 0], 2], [[3, 0], 3], [[7, 0], 4]].map(([corner, side]) => ({ color: "yellow", path: ringStroke(corner, side) })), nothing_else_painted: true },
  }],
  solution: `
function square(side):
    start_painting(yellow)
    repeat 4:
        repeat side - 1:
            forward()
        turn_right()
    stop_painting()

square(2)
repeat 3:
    forward()
square(3)
repeat 4:
    forward()
square(4)
`,
  notes: "Two yellow squares with a parameter: the square of level 40, now of any size, a mix of Calculate (<code>-</code>, which no level had brought) and of the function. The count of steps is one less than the side, the trap: <code>repeat side</code> paints squares one cell too large, flagged on the map.",
});

LEVELS.push({
  chapter: "functions",
  name: "the-flag",
  title: "The flag",
  goal: "The program is written, its lines locked: it calls <code>stripe(red, 7)</code>, then yellow and blue stripes, each shorter. Write the function above it, so that each call paints a stripe of that color and length from the robot, then brings the robot back to the start of the next row. A function may take several parameters, separated by commas.",
  hint: "Paint the stripe, lift the brush, come back along it, then one cell down, facing the same way as at the start.",
  brings: { words: [], commands: [], elements: [] },
  locked: [2, 3, 4],
  starting_code: `
# Write the function stripe(color, length) above these lines
stripe(red, 7)
stripe(yellow, 5)
stripe(blue, 3)
`,
  maps: [{
    terrain: [...Array(4)].map(() => "........").join("\n"),
    robot: { at: [0, 0], facing: "east" },
    goals: { paints: [["red", 7], ["yellow", 5], ["blue", 3]].map(([color, length], row) => ({ color, path: [...Array(length)].map((_, x) => [x, row]) })), nothing_else_painted: true },
  }],
  solution: `
function stripe(color, length):
    start_painting(color)
    repeat length - 1:
        forward()
    stop_painting()
    turn_right()
    turn_right()
    repeat length - 1:
        forward()
    turn_left()
    forward()
    turn_left()

stripe(red, 7)
stripe(yellow, 5)
stripe(blue, 3)
`,
  notes: "Two parameters, one of them a color given to <code>start_painting()</code>: a value of another type travels through a function. The function must leave the robot where the next call expects it, the start of the next row facing the same way: the contract of a function, met at its simplest. The boldest of the three, twelve lines.",
});

// Level 46, three first returns to compare (the tabs of the page), each program given and locked:
// a sensor of the learner's own, a test of a number, a count brought back.

const RETURNS = {
  door: {
    name: "your-own-sensor",
    title: "Your own sensor",
    goal: "The program is written, its lines locked: it paints every door blue to the end of the hall, and asks <code>is_door()</code> at each cell. Write the sensor above it: <code>return</code> leaves the function with a value, here <code>true</code> when the robot stands in a door, a wall on its left and a wall on its right.",
    hint: "The condition of Mark the doors, after <code>return</code>.",
    words: ["return"],
    locked: [2, 3, 4, 5, 6, 7],
    starting: `
# Write the function is_door() above these lines
while front_is_clear():
    forward()
    if is_door():
        start_painting(blue)
        stop_painting()
`,
    maps: DOOR_ROOMS.map(({ terrain, doors }) => ({
      terrain,
      robot: { at: [0, 2], facing: "east" },
      goals: { paints: dotsOnRow("blue", doors), nothing_else_painted: true },
    })),
    solution: `
function is_door():
    return not left_is_clear() and not right_is_clear()

while front_is_clear():
    forward()
    if is_door():
        start_painting(blue)
        stop_painting()
`,
    notes: "The doors of Combine come back a last time, their condition named: the learner adds a sensor to the language, as <code>walk()</code> added a move. The function is one line, the <code>return</code> of the condition the learner wrote at level 14: a function that answers a question rather than one that moves the robot.",
  },
  even: {
    name: "is-it-even",
    title: "Is it even?",
    goal: "The program is written, its lines locked: it paints the stripes of Stripes and asks <code>is_even(step)</code> before each cell. Write the function above it: <code>return</code> leaves the function with a value, here <code>true</code> when its number is even.",
    hint: "A number is even when its remainder by 2 is 0: return that comparison.",
    words: ["return"],
    locked: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    starting: `
# Write the function is_even(number) above these lines
let step = 0
while true:
    if is_even(step):
        start_painting(yellow)
    else:
        start_painting(blue)
    if not front_is_clear():
        break
    forward()
    step = step + 1
`,
    maps: [undefined, 9, 12].map(wall => {
      const row = [...Array(16)].map((_, x) => wall !== undefined && x >= wall ? "#" : ".").join("");
      return {
        terrain: [row, row, row].join("\n"),
        robot: { at: [0, 1], facing: "east" },
        goals: { paints: [...Array(wall ?? 16)].map((_, x) => ({ color: x % 2 === 0 ? "yellow" : "blue", path: [[x, 1]] })), nothing_else_painted: true },
      };
    }),
    solution: `
function is_even(number):
    return number % 2 == 0

let step = 0
while true:
    if is_even(step):
        start_painting(yellow)
    else:
        start_painting(blue)
    if not front_is_clear():
        break
    forward()
    step = step + 1
`,
    notes: "Stripes of Calculate, its test named: a function of a number, with a parameter and a <code>return</code>, which moves nothing. The comparison itself is the value returned, rather than an <code>if</code> that returns <code>true</code> or <code>false</code>, a habit worth taking early.",
  },
  count: {
    name: "bring-back-the-count",
    title: "Bring back the count",
    goal: "The program is written, its lines locked: it calls <code>walk_to_wall()</code>, then climbs as many cells as the function says. Write the function above it: it walks to the wall, counting its steps, then <code>return</code> leaves it with the count.",
    hint: "The walk and the count of As high as far, in the function, and <code>return</code> the count at its end. The variables of a function are its own.",
    words: ["return"],
    locked: [2, 3, 4, 5],
    starting: `
# Write the function walk_to_wall() above these lines
let steps = walk_to_wall()
turn_left()
repeat steps:
    forward()
`,
    maps: [3, 7, 5].map(far => ({
      terrain: [...Array(9)].map(() => [...Array(10)].map((_, x) => x <= far ? "." : "#").join("")).join("\n"),
      robot: { at: [0, 8], facing: "east" },
      goals: { robot_at: [far, 8 - far] },
    })),
    solution: `
function walk_to_wall():
    let count = 0
    while front_is_clear():
        forward()
        count = count + 1
    return count

let steps = walk_to_wall()
turn_left()
repeat steps:
    forward()
`,
    notes: "As high as far, its walk in a function that moves the robot and brings back a number: a function that does and answers. Its variable is its own, which the rule of the language says: a function sees only its parameters and its variables, and gives back what the program needs with <code>return</code>.",
  },
};
const returnLevel = () => RETURNS[chosen.returns];

LEVELS.push({
  chapter: "functions",
  open: true,
  get name() { return returnLevel().name; },
  get title() { return returnLevel().title; },
  get goal() { return returnLevel().goal; },
  get hint() { return returnLevel().hint; },
  get brings() { return { words: returnLevel().words, commands: [], elements: [] }; },
  get locked() { return returnLevel().locked; },
  get starting_code() { return returnLevel().starting; },
  get maps() { return returnLevel().maps; },
  get solution() { return returnLevel().solution; },
  get notes() { return returnLevel().notes; },
});
