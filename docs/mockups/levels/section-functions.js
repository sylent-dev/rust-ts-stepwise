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

// A short program to fix, in Functions: a program written in Python (one of three places, the tabs
// of the page).
if (chosen.fix === "python") LEVELS.push({
  chapter: "functions",
  open: true,
  name: "from-python",
  title: "From Python",
  goal: "This program was written in Python, the language that Stepwise looks like, and it doesn't run here. Read the messages of the console, one at a time, and make it a Stepwise program that paints the yellow square.",
  hint: "Each message names the Stepwise word to write instead.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# A program written in Python: make it a Stepwise program
def square():
    start_painting(yellow)
    for side in range(4):
        forward()
        forward()
        forward()
        turn_right()
    stop_painting()

square()
`,
  maps: [{
    terrain: [...Array(6)].map(() => "......").join("\n"),
    robot: { at: [1, 1], facing: "east" },
    goals: { paints: [{ color: "yellow", path: ringStroke([1, 1], 4) }], nothing_else_painted: true },
  }],
  solution: `
function square():
    start_painting(yellow)
    repeat 4:
        forward()
        forward()
        forward()
        turn_right()
    stop_painting()

square()
`,
  notes: "A short program to fix, written in the language that Stepwise looks like: <code>def</code> and <code>for</code> are words of Python, reserved here, each with a message that shows the Stepwise way, the one kind of message that suggests a word (specs.md, Syntax). The learner reads the console as a developer reads a compiler, one message after the other, after Two yellow squares has brought <code>function</code>; and meets the language they will learn next. Its weaknesses: the mistakes are not the learner's own, and the map shows nothing of them, the program never running until it is fixed.",
});

// Two more levels whose program is given, its lines locked, and whose functions the learner
// writes (chosen by the owner on 2026-11-29): a function called in a loop, then two functions that
// name the moves of a step.

LEVELS.push({
  chapter: "functions",
  name: "the-four-corners",
  title: "The four corners",
  goal: "The program is written, its lines locked: it walks around the room and calls <code>corner()</code> in each corner. Write the function above it, so that each call paints a small blue square of side two in its corner. The room is never the same size.",
  hint: "The function must end where it started, facing the same way, so that the walk goes on.",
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

// The items after Carry (the review of 2026-11-29: no solution used pick_up() or drop() after the
// conveyor belt): a delivery function here, and a carry measured in Remember, As far again (both
// kept by the owner on 2026-11-29, over the items counted in Remember, which never picked one up).

// A hall along the bottom row and, at each item, a side corridor up to its slot.
function deliveryHall(places, width = 12, height = 5) {
  return [...Array(height)].map((_, y) => [...Array(width)].map((_, x) =>
    y === height - 1 || places.some(place => place.item === x && y >= place.slot) ? "." : "#").join("")).join("\n");
}

LEVELS.push({
  chapter: "functions",
  name: "deliveries",
  title: "Deliveries",
  goal: "The program is written, its lines locked: it walks the hall and calls <code>deliver()</code> on each item. Write the function above it: it carries the item of the robot's cell up its side corridor to the slot, then comes back down to the hall. The items change on each map.",
  hint: "The side corridor of The side corridor, there and back: the function ends on the cell of the item, facing the end of the hall, so that the walk goes on.",
  brings: { words: [], commands: [], elements: [] },
  locked: [2, 3, 4, 5],
  starting_code: `
# Write the function deliver() above these lines
while front_is_clear():
    forward()
    if item_here():
        deliver()
`,
  maps: [
    [{ item: 3, slot: 1 }, { item: 7, slot: 0 }],
    [{ item: 2, slot: 2 }, { item: 5, slot: 0 }, { item: 9, slot: 1 }],
    [{ item: 6, slot: 1 }],
  ].map(places => ({
    terrain: deliveryHall(places),
    robot: { at: [0, 4], facing: "east" },
    items: places.map(place => [place.item, 4]),
    goals: { items_at: places.map(place => [place.item, place.slot]) },
  })),
  solution: `
function deliver():
    pick_up()
    turn_left()
    while front_is_clear():
        forward()
    drop()
    turn_left()
    turn_left()
    while front_is_clear():
        forward()
    turn_left()

while front_is_clear():
    forward()
    if item_here():
        deliver()
`,
  notes: "<code>pick_up()</code> and <code>drop()</code> back after Carry, in a function that a loop calls once per item, a number that changes on each map: a block written once and called as often as the map asks, the strongest reason for a function among the locked levels. The side corridor of level 25, there and back, and the rule of The four corners: the function ends where it started, facing the same way. A function without parameter, after Over the hill and before the parameters of Your own walk; a mix of Carry, Loop until and Decide. Its weakness: ten lines in the function, the longest of the chapter so far. Kept by the owner on 2026-11-29, with As far again in Remember.",
});

// Three first parameters, each kept as a level in this order (chosen by the owner on 2026-11-29),
// each program given and locked: a walk, squares of every size, a flag.

LEVELS.push({
  chapter: "functions",
  name: "your-own-walk",
  title: "Your own walk",
  goal: "The program is written, its lines locked: it calls <code>walk(3)</code>, then <code>walk(4)</code>, <code>walk(5)</code> and <code>walk(2)</code>. Write the function above it, so that <code>walk(steps)</code> moves the robot that many cells. <code>function walk(steps):</code> gives the function a parameter, <code>steps</code>, a variable that takes the value of each call.",
  hint: "A <code>repeat</code> of <code>steps</code> rounds, in the block of the function.",
  brings: { words: ["parameters"], commands: [], elements: [] },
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
        ###.######
        ###.......
        ###.####.#
        ###.####.#
        ###.####.#
        .....#####`,
    robot: { at: [0, 5], facing: "east" },
    goals: { robot_at: [8, 3] },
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
  notes: "The idea of the backlog (2026-11-22): the learner writes the <code>forward()</code> with a number that the owner asked for and that the language kept without one, and makes the language richer themselves. The simplest parameter, the count of a <code>repeat</code>, on the corridors of Around the corner. A cell left free after each walk, as after the square of level 1, so that a walk to the wall goes too far and the parameter counts (seen in the review of 2026-11-29).",
});

LEVELS.push({
  chapter: "functions",
  name: "squares-of-every-size",
  title: "Squares of every size",
  goal: "The program is written, its lines locked: it calls <code>square(2)</code>, <code>square(3)</code> and <code>square(4)</code>. Write the function above it, so that each call paints a yellow square of that side. <code>function square(side):</code> gives the function a parameter, <code>side</code>, and <code>-</code> subtracts.",
  hint: "The square of Two yellow squares. A side of 4 cells is 3 steps.",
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
    terrain: [...Array(5)].map(() => "............").join("\n"),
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
  notes: "Two yellow squares with a parameter: its square, now of any size, a mix of Calculate (<code>-</code>, which no level had brought) and of the function. The count of steps is one less than the side, the trap: <code>repeat side</code> paints squares one cell too large, flagged on the map, which has room for them (since the review of 2026-11-29).",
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

// Three first returns, each kept as a level in this order (chosen by the owner on 2026-11-29),
// each program given and locked: a sensor of the learner's own, a test of a number, a count
// brought back by a function that walks.

LEVELS.push({
  chapter: "functions",
  name: "your-own-sensor",
  title: "Your own sensor",
  goal: "The program is written, its lines locked: it paints every door blue to the end of the hall, and asks <code>is_door()</code> at each cell. Write the sensor above it: <code>return</code> leaves the function with a value, here <code>true</code> when the robot stands in a door, a wall on its left and a wall on its right.",
  hint: "The condition of Mark the doors, after <code>return</code>.",
  brings: { words: ["return"], commands: [], elements: [] },
  locked: [2, 3, 4, 5, 6],
  starting_code: `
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
  notes: "The doors of Combine come back a last time, their condition named: the learner adds a sensor to the language, as <code>walk()</code> added a move. The function is one line, the <code>return</code> of the condition the learner wrote at level 15: a function that answers a question rather than one that moves the robot.",
});

LEVELS.push({
  chapter: "functions",
  name: "is-it-even",
  title: "Is it even?",
  goal: "The program is written, its lines locked: it paints the stripes of Stripes and asks <code>is_even(step)</code> at each cell. Write the function above it: <code>return</code> leaves the function with a value, here <code>true</code> when its number is even.",
  hint: "A number is even when its remainder by 2 is 0: return that comparison.",
  brings: { words: [], commands: [], elements: [] },
  locked: [2, 3, 4, 5, 6, 7, 8, 9, 10],
  starting_code: `
# Write the function is_even(number) above these lines
let step = 0
while front_is_clear():
    forward()
    step = step + 1
    if is_even(step):
        start_painting(blue)
    else:
        start_painting(yellow)
    stop_painting()
`,
  maps: STRIPES_MAPS,
  solution: `
function is_even(number):
    return number % 2 == 0

let step = 0
while front_is_clear():
    forward()
    step = step + 1
    if is_even(step):
        start_painting(blue)
    else:
        start_painting(yellow)
    stop_painting()
`,
  notes: "Stripes of Calculate, its test named: a function of a number, with a parameter and a <code>return</code>, which moves nothing. The comparison itself is the value returned, rather than an <code>if</code> that returns <code>true</code> or <code>false</code>, a habit worth taking early.",
});

LEVELS.push({
  chapter: "functions",
  name: "measure-the-distance",
  title: "Measure the distance",
  goal: "The program is written, its lines locked: it calls <code>walk_to_wall()</code>, then climbs as many cells as the function says. Write the function above it: it walks to the wall, counting its steps, then <code>return</code> leaves it with the count.",
  hint: "The walk and the count of As high as far, in the function, and <code>return</code> the count at its end. The variables of a function are its own.",
  brings: { words: [], commands: [], elements: [] },
  locked: [2, 3, 4, 5],
  starting_code: `
# Write the function walk_to_wall() above these lines
let steps = walk_to_wall()
turn_left()
repeat steps:
    forward()
`,
  maps: [3, 7, 5].map(far => ({
    terrain: lCorridor(far, 9),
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
  notes: "As high as far, on its L corridor, its walk in a function that moves the robot and brings back a number: a function that does and answers. Its variable is its own, which the rule of the language says: a function sees only its parameters and its variables, and gives back what the program needs with <code>return</code>. Its title from the owner (2026-11-29); the function keeps the name <code>walk_to_wall()</code>, since it moves the robot and a name says what a function does.",
});

// The last two levels of Functions, free (the review of 2026-11-29): the editor holds a comment
// only, and the learner chooses to write a function and names it, which the locked levels never
// asked. They pass without a function, as any level whose goals read the map and the console: the
// success panel says what was used. Of the three ideas drawn, the owner kept two on 2026-11-29:
// Flags of every size, then The center, measured, its coordinates printed; Over any hill was left
// out, each of its functions called in one loop only, its four lines in the loop as short.

const NAME_RULE = "A name says what the function does, in lowercase words joined by <code>_</code>.";

LEVELS.push({
  chapter: "functions",
  name: "flags-of-every-size",
  title: "Flags of every size",
  goal: `Paint a flag of three stripes, red, yellow, then blue from the top, each from the left edge to its wall: the stripes have different lengths on each map. No program is given this time: write a function of your own, with a parameter, and choose its name. ${NAME_RULE}`,
  hint: "The same moves for each stripe, only its color changes: that is the parameter.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Paint the flag, on every map
`,
  maps: [[7, 5, 3], [4, 8, 6], [5, 9, 2]].map(lengths => ({
    terrain: [...lengths.map(length => [...Array(10)].map((_, x) => x < length ? "." : "#").join("")), "." + "#".repeat(9)].join("\n"),
    robot: { at: [0, 0], facing: "east" },
    goals: { paints: lengths.map((length, row) => ({ color: ["red", "yellow", "blue"][row], path: [...Array(length)].map((_, x) => [x, row]) })), nothing_else_painted: true },
  })),
  solution: `
function stripe(color):
    start_painting(color)
    while front_is_clear():
        forward()
    stop_painting()
    turn_left()
    turn_left()
    while front_is_clear():
        forward()
    turn_left()
    forward()
    turn_left()

stripe(red)
stripe(yellow)
stripe(blue)
`,
  notes: "The flag again, free, each stripe now going to its wall, so that the loops of Loop until measure it: without a function, the same eleven lines three times; with one, a function and three calls, its color the parameter. The reason a developer has to write a function: a block written once rather than three times. A row under the flag, where the robot goes down after the last stripe. Kept by the owner on 2026-11-29, the first of the two free levels, with a parameter alone.",
});

LEVELS.push({
  chapter: "functions",
  name: "the-center-measured",
  title: "The center, measured",
  goal: `Find the square in the center of the room, never the same size, then print its coordinates with <code>print(x, y)</code>: <code>x</code> counts the steps from the left edge, <code>y</code> from the top, so that the corner where the robot starts is <code>0 0</code>. No program is given this time: write the measure of a side once, as a function of your own that returns its count, and choose its name. ${NAME_RULE}`,
  hint: "The two measures of The center of the room are the same lines: a function, and <code>return</code> the count. The robot measures from the corner <code>0 0</code>: its counts are coordinates already.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Find the center of the room and print its coordinates, on every map
`,
  maps: [[8, 4], [6, 6], [10, 2]].map(([width, depth]) => ({
    terrain: [...Array(depth + 1)].map(() => ".".repeat(width + 1)).join("\n"),
    robot: { at: [0, 0], facing: "east" },
    goals: { robot_at: [width / 2, depth / 2], last_printed: `${width / 2} ${depth / 2}` },
  })),
  solution: `
function walk_to_wall():
    let count = 0
    while front_is_clear():
        forward()
        count = count + 1
    return count

function walk(steps):
    repeat steps:
        forward()

let width = walk_to_wall()
turn_right()
let depth = walk_to_wall()
turn_right()
walk(width / 2)
turn_right()
walk(depth / 2)
print(width / 2, depth / 2)
`,
  notes: `The center of the room of Calculate, its two measures written once, in a function that returns its count, and the walk of Your own walk with a parameter: the whole chapter in one program, the last of Functions, and of the free game if Challenges goes to the paid version. Its coordinates printed, the idea of the owner (2026-11-29): the goal of the console of How long is the hall?, two values now, so that the program of The center of the room no longer passes, and each count serves twice, to walk and to print. The coordinates are new here: the room fills the map and the robot starts on its top left cell, <code>0 0</code>, so that a count of steps is a coordinate, which the lines every five cells help to check on the map. The goal reads the last line printed, so that the learner may print on the way, and a program that prints every pair still ends on the wrong one: a goal for the core to add in step 24 (<code>last_printed</code>). Rooms of an odd number of cells each way, so that the center is a cell, and two maps that tell <code>x</code> from <code>y</code>. A line typed by hand, <code>print(4, 2)</code>, passes one map at most (the guard asked by the owner, 2026-11-29): the same code passes three maps of three centers, the robot stands on the center, and no command gives its place; a program that tells the maps apart by their width must measure them, which is the algorithm already.`,
});
