// Chapter Teach the robot (Functions until the names round of 2026-11-29, which named its levels):
// function, parameters, return. A function never lets a program do what it could not do without it:
// it names a block, so that the program reads as its task and a block is written once. No map can
// ask for one; a starting code that calls it can.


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
  name: "two-sunny-squares",
  title: "Two sunny squares",
  title_fr: "Deux carrés d'or",
  goal: "The program is written and calls <code>square()</code> twice, its lines locked: write the function above it, so that each call paints a yellow square of side four. <code>function square():</code> names the block under it; <code>square()</code> runs it, wherever it is called. A function is defined above the lines that call it.",
  hint: "Look at the cells that the map flags after the run: what is the brush doing as the robot walks between the squares?",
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
  notes: "Sunny square comes back, twice, as its card promised. The program is given and calls a function that does not exist yet, so the learner writes the function, which no map could ask for: the one level of the chapter that starts with code, the code being the task. Written under the calls, the function meets the rule of the language, <i>defined on line 6 but called on line 2</i>. Forgetting <code>stop_painting()</code> in the function paints the walk between the squares. The calls are locked (decided by the owner on 2026-11-29): the goals read only the map, and without the lock a learner could erase them and paint both squares without a function. One map, the squares drawn by the calls.",
});

// Two more levels whose program is given, its lines locked, and whose functions the learner
// writes (chosen by the owner on 2026-11-29): a function called in a loop, then two functions that
// name the moves of a step.

LEVELS.push({
  chapter: "functions",
  name: "the-four-corners",
  title: "The four corners",
  title_fr: "Aux quatre coins",
  goal: "The program is written, its lines locked: it walks around the room and calls <code>corner()</code> in each corner. Write the function above it, so that each call paints a small blue square of side two in its corner. The room is never the same size.",
  hint: "Press <b>Step</b> through the first <code>corner()</code>: does the robot end where it started, facing the same way?",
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
  notes: "A function called in a loop, four times, on rooms of three sizes: the walk of Blue frame is given, and the learner writes the block of the corners. The function must end where it started, facing the wall, so that the walk goes on: its four turns to the right bring the robot back. Its calls locked as in Two sunny squares.",
});

LEVELS.push({
  chapter: "functions",
  name: "over-the-hill",
  title: "Over the hill",
  title_fr: "Par-dessus la colline",
  goal: "The program is written, its lines locked: it climbs over the hill with <code>step_up()</code> and <code>step_down()</code>. Write both functions above it: a step up is a step forward and a cell up, a step down a step forward and a cell down.",
  hint: "Which moves climb one stair, and which of them turn the other way to step down?",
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
  notes: "The staircase of Step by step, up and down: two functions whose names say the moves, and a program that reads as the hill. Functions for reading rather than for writing less; the learner writes two at once, each defined above the lines that call it. Its calls locked as in Two sunny squares. One map, the program being given.",
});

// The items after Special delivery (the review of 2026-11-29: no solution used pick_up() or
// drop() after Everything in its place): a delivery function here, and a carry measured in
// Count and remember, Just as far (both kept by the owner on 2026-11-29, over the items counted
// in that chapter, which never picked one up).

// A hall along the bottom row and, at each item, a side corridor up to its slot.
function deliveryHall(places, width = 12, height = 5) {
  return [...Array(height)].map((_, y) => [...Array(width)].map((_, x) =>
    y === height - 1 || places.some(place => place.item === x && y >= place.slot) ? "." : "#").join("")).join("\n");
}

LEVELS.push({
  chapter: "functions",
  name: "delivery-day",
  title: "Delivery day",
  title_fr: "La tournée",
  goal: "The program is written, its lines locked: it walks the hall and calls <code>deliver()</code> on each item. Write the function above it: it carries the item of the robot's cell up its side corridor to the slot, then comes back down to the hall. The items change on each map.",
  hint: "Put a breakpoint on <code>deliver()</code>, then press <b>Step</b> through it: where does the robot stand, and which way does it face, when it comes back to the hall?",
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
  notes: "<code>pick_up()</code> and <code>drop()</code> back after Special delivery, in a function that a loop calls once per item, a number that changes on each map: a block written once and called as often as the map asks, the strongest reason for a function among the locked levels. The side corridors again, walked there and back, and the rule of The four corners: the function ends where it started, facing the same way. A function without parameter, after Over the hill and before the parameters of the next level; a mix of Special delivery, of Keep going and of Look and decide. Its weakness: ten lines in the function, the longest of the chapter so far. Kept by the owner on 2026-11-29, with Just as far in Count and remember.",
});

// Three first parameters, each kept as a level in this order (chosen by the owner on 2026-11-29),
// each program given and locked: a walk, squares of every size, a flag.

LEVELS.push({
  chapter: "functions",
  name: "parameterized-upgrade",
  title: "Parameterized upgrade",
  title_fr: "Amélioration paramétrée",
  goal: "The program is written, its lines locked: it calls <code>walk(3)</code>, then <code>walk(4)</code>, <code>walk(5)</code> and <code>walk(2)</code>. Write the function above it, so that <code>walk(steps)</code> moves the robot that many cells. <code>function walk(steps):</code> gives the function a parameter, <code>steps</code>, a variable that takes the value of each call.",
  hint: "In the function, <code>steps</code> holds the number of each call: which word that you know runs lines that many times?",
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
  name: "small-medium-large",
  title: "Small, medium, large",
  title_fr: "Petit, moyen, grand",
  goal: "The program is written, its lines locked: it calls <code>square(2)</code>, <code>square(3)</code> and <code>square(4)</code>. Write the function above it, so that each call paints a yellow square of that side. <code>function square(side):</code> gives the function a parameter, <code>side</code>, and <code>-</code> subtracts.",
  hint: "Look at the cells that the map flags after the run: how many steps does the robot take along a side of <code>side</code> cells, standing on its first cell?",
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
  notes: "Two sunny squares with a parameter: its square, now of any size, a mix of Do the math (<code>-</code>, which no level had brought) and of the function. The count of steps is one less than the side, the trap: <code>repeat side</code> paints squares one cell too large, flagged on the map, which has room for them (since the review of 2026-11-29).",
});

// A function to fix (step 24e2, decided on 2026-12-05: a level of debugging, so that the basics
// count 60 levels). Four programs and places to compare, the tabs of the page: From Python here,
// after Small, medium, large; Wrong order after The flag; The lost count and Too soon after
// Measuring tape.
if (chosen.function === "from-python") LEVELS.push({
  chapter: "functions",
  open: true,
  name: "from-python",
  title: "From Python",
  title_fr: "Venu de Python",
  goal: "This program was written in Python, the language that Stepwise looks like, and it doesn't run here. Read the messages of the console, one at a time, and make it a Stepwise program. Once it runs, watch the squares: it has one more mistake.",
  hint: "Press <b>Step</b> through <code>square(2)</code>: how many steps does the robot take along a side, and how many cells does that side have?",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# A program written in Python: make it a Stepwise program
def square(side):
    start_painting(yellow)
    for corner in range(4):
        for step in range(side):
            forward()
        turn_right()
    stop_painting()

square(2)
for step in range(3):
    forward()
square(3)
for step in range(4):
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
  notes: "The variant set aside on 2026-11-29 for Bug hunt, drawn again: a program written in Python, the language that Stepwise looks like and that the learner may learn next. <code>def</code> and <code>for</code> are words of Python, reserved here, each with a message that shows the Stepwise way, the one kind of message that suggests a word (specs.md, Syntax): the learner reads the console as a developer reads a compiler, one message after the other, five times, since a syntax error hides the ones after it. Once translated, the program runs and paints squares one cell too large: <code>range(side)</code> took one step too many in Python too, which <b>Step</b> through <code>square(2)</code> shows, the robot taking two steps along a side of two cells. A mistake that the run shows, added to the drawing of 2026-11-29, which had none, so that the tools of the screen serve here too. Its weaknesses: the words of another language are not the learner's own mistakes, <b>Variables</b> and the breakpoints are hardly needed, and the squares too large are the trap of Small, medium, large, the level before.",
});

LEVELS.push({
  chapter: "functions",
  name: "the-flag",
  title: "The flag",
  title_fr: "Le drapeau",
  goal: "The program is written, its lines locked: it calls <code>stripe(red, 7)</code>, then yellow and blue stripes, each shorter. Write the function above it, so that each call paints a stripe of that color and length from the robot, then brings the robot back to the start of the next row. A function may take several parameters, separated by commas.",
  hint: "Press <b>Step</b> through <code>stripe(red, 7)</code>: where does the robot stand when the call ends, and where does <code>stripe(yellow, 5)</code> expect it?",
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

// A function to fix (step 24e2): the values of a call in the wrong parameters.
if (chosen.function === "wrong-order") LEVELS.push({
  chapter: "functions",
  open: true,
  name: "wrong-order",
  title: "Wrong order",
  title_fr: "Dans le désordre",
  goal: "This program paints a flag with a function of two parameters, a color and a length, one stripe at each call. It has two mistakes: fix them. The editor underlines the first one before the run, on three lines: hold the mouse over one to read its message. Only the run shows the second one: read the console when the robot stops.",
  hint: "Open <b>Variables</b> when the robot stops: which value does each parameter of <code>stripe()</code> hold?",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Two mistakes: the editor underlines one, the run shows the other
stripe(yellow, 6)
stripe(red, 4)
stripe(blue, 2)

function stripe(length, color):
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
`,
  maps: [{
    terrain: [...Array(4)].map(() => "........").join("\n"),
    robot: { at: [0, 0], facing: "east" },
    goals: { paints: [["yellow", 6], ["red", 4], ["blue", 2]].map(([color, length], row) => ({ color, path: [...Array(length)].map((_, x) => [x, row]) })), nothing_else_painted: true },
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

stripe(yellow, 6)
stripe(red, 4)
stripe(blue, 2)
`,
  notes: "The values of a call go to the parameters in their order, never by their names: <code>function stripe(length, color)</code> takes <code>yellow</code> as its length and <code>6</code> as its color, and the run stops in the function, on <code>start_painting(color)</code>, given a number, far from the line to fix. The function of The flag, the level before, its parameters swapped; the editor first finds it defined under its calls, the rule met at Two sunny squares, and moving it is the first fix. <b>Variables</b>, its dot on the tab at the error, shows <code>length</code> at <code>yellow</code> and <code>color</code> at 6, and <b>Calls</b> the call of <code>stripe()</code> that stopped. Fixed in the definition or at the three calls, both pass. Its weakness: the message of the error and the panel give the mistake at once, without <b>Step</b> nor a breakpoint; one map, the lengths written in the calls.",
});

// Three first returns, each kept as a level in this order (chosen by the owner on 2026-11-29),
// each program given and locked: a sensor of the learner's own, a test of a number, a count
// brought back by a function that walks.

LEVELS.push({
  chapter: "functions",
  name: "is-it-a-door",
  title: "Is it a door?",
  title_fr: "C'est une porte\u00a0?",
  goal: "The program is written, its lines locked: it paints every door blue to the end of the hall, and asks <code>is_door()</code> at each cell. Write the sensor above it: <code>return</code> leaves the function with a value, here <code>true</code> when the robot stands in a door, a wall on its left and a wall on its right.",
  hint: "In Blue doors, how did your program know that the robot stood in a door?",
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
  notes: "The blue doors come back a last time, their condition named: the learner adds a sensor to the language, as <code>walk()</code> added a move. The function is one line, the <code>return</code> of the condition the learner wrote at Blue doors: a function that answers a question rather than one that moves the robot.",
});

LEVELS.push({
  chapter: "functions",
  name: "is-it-even",
  title: "Is it even?",
  title_fr: "C'est pair\u00a0?",
  goal: "The program is written, its lines locked: it paints the stripes of Garland and asks <code>is_even(step)</code> at each cell. Write the function above it: <code>return</code> leaves the function with a value, here <code>true</code> when its number is even.",
  hint: "How did your program of Garland know that a step was even?",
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
  notes: "Garland again, its test named: a function of a number, with a parameter and a <code>return</code>, which moves nothing. The comparison itself is the value returned, rather than an <code>if</code> that returns <code>true</code> or <code>false</code>, a habit worth taking early.",
});

LEVELS.push({
  chapter: "functions",
  name: "measuring-tape",
  title: "Measuring tape",
  title_fr: "Le mètre ruban",
  goal: "The program is written, its lines locked: it calls <code>walk_to_wall()</code>, then climbs as many cells as the function says. Write the function above it: it walks to the wall, counting its steps, then <code>return</code> leaves it with the count.",
  hint: "Press <b>Step</b> into <code>walk_to_wall()</code> and watch <b>Variables</b>: which count does the function keep, and does it give it back when it ends?",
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

// A function to fix (step 24e2): a count that stays in its function.
if (chosen.function === "lost-count") LEVELS.push({
  chapter: "functions",
  open: true,
  name: "the-lost-count",
  title: "The lost count",
  title_fr: "Le compte perdu",
  goal: "This program counts the doors of the hall with a function, then goes down the corridor at its end, as many cells as it counted, to the square. It has two mistakes: fix them, on every map. The editor underlines the first one before the run: hold the mouse over it to read its message. Only the run shows the second one: watch where the robot stops.",
  hint: "Put a breakpoint in <code>count_doors()</code>, then click <b>main program</b> under <b>Calls</b> in <b>Variables</b>: which <code>doors</code> goes up?",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Two mistakes: the editor underlines one, the run shows the other
function is_door():
    return not left_is_clear() and not right_is_clear()

function count_doors(doors):
    while front_is_clear():
        forward()
        if is_door():
            doors = doors + 1

let doors = 0
count_doors()
turn_right()
repeat doors:
    forward()
`,
  maps: [
    { doors: [3, 7, 11], fromTop: [5], fromBottom: [9] },
    { doors: [2, 5, 8, 10], fromTop: [], fromBottom: [12] },
    { doors: [1, 4, 6, 9, 12], fromTop: [11], fromBottom: [] },
  ].map(({ doors, fromTop, fromBottom }) => ({
    terrain: doorShaft(14, doors, fromTop, fromBottom),
    robot: { at: [0, 2], facing: "east" },
    goals: { robot_at: [13, 2 + doors.length] },
  })),
  solution: `
function is_door():
    return not left_is_clear() and not right_is_clear()

function count_doors():
    let doors = 0
    while front_is_clear():
        forward()
        if is_door():
            doors = doors + 1
    return doors

let doors = count_doors()
turn_right()
repeat doors:
    forward()
`,
  notes: "The bug that functions alone bring: the count of the program given to <code>count_doors()</code>, whose parameter rises at each door, while the <code>doors</code> of the program stays at 0. A parameter is a variable of its function, which takes the value of the call: changing it changes nothing outside, the two <code>doors</code> being two variables, as the rule of the language says. The editor finds the call without its value, whose message gives the count of the values; the fix it asks for runs, and the robot stops at the top of the corridor, where <code>repeat doors</code> walks no cell. A breakpoint in the function skips the walk, which <b>Step</b> would enter at each cell through <code>is_door()</code>, and <b>Calls</b> of <b>Variables</b> serve for the first time: a click on the main program shows its <code>doors</code> at 0 while the one of the function rises. Measuring tape, just before, brought the way out, <code>return</code> and its value kept where the function is called; a <code>return doors</code> whose value is dropped still loses the count. The hall of Off by one again, in a program of two functions and fourteen lines, the longest to read so far. Its weakness: the hardest of the four, its fix two changes, in the function and at its call.",
});

// A function to fix (step 24e2): a return one block too deep.
if (chosen.function === "too-soon") LEVELS.push({
  chapter: "functions",
  open: true,
  name: "too-soon",
  title: "Too soon",
  title_fr: "Trop tôt",
  goal: "This program walks to the wall with a function that counts its steps, then climbs as many cells, to the square. It has two mistakes: fix them, on every map. The editor underlines the first one before the run: hold the mouse over it to read its message. Only the run shows the second one: watch how far the robot walks.",
  hint: "Press <b>Step</b> through <code>walk_to_wall()</code>: when does the robot leave the function?",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Two mistakes: the editor underlines one, the run shows the other
function walk_to_wall():
    let count = 0
    while front_is_clear():
        forward()
        count = count + 1
        return count

let steps = walk_to_wall
turn_left()
repeat steps:
    forward()
`,
  maps: [4, 6, 2].map(far => ({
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
  notes: "A <code>return</code> one block too deep, in the loop of Measuring tape: the function leaves at its first step with 1, and the robot climbs one cell and bumps on the <code>forward()</code> of the program, far from the line to fix, as in Bug hunt. The editor first finds the function named without its parentheses, <code>let steps = walk_to_wall</code>. <b>Step</b> through the function shows the robot leave it after one cell, and a breakpoint on the <code>return</code> pauses there once, <code>count</code> at 1 in <b>Variables</b>: <code>return</code> leaves the function at once, from inside a loop too. The mistake of Bug hunt, a line in the wrong block, now in a function. Its weakness: the program is the one the learner wrote at Measuring tape, just before, and may write again rather than read; <b>Calls</b> is not needed.",
});

// The last two levels of the chapter, free (the review of 2026-11-29): the editor holds a comment
// only, and the learner chooses to write a function and names it, which the locked levels never
// asked. They pass without a function, as any level whose goals read the map and the console: the
// success panel says what was used. Of the three ideas drawn, the owner kept two on 2026-11-29:
// Your own flag, then Where am I? and its coordinates printed; Over any hill was left
// out, each of its functions called in one loop only, its four lines in the loop as short.

const NAME_RULE = "A name says what the function does, in lowercase words joined by <code>_</code>.";

LEVELS.push({
  chapter: "functions",
  name: "your-own-flag",
  title: "Your own flag",
  title_fr: "Ton propre drapeau",
  goal: `Paint a flag of three stripes, red, yellow, then blue from the top, each from the left edge to its wall: the stripes have different lengths on each map. No program is given this time: write a function of your own, with a parameter, and choose its name. ${NAME_RULE}`,
  hint: "What stays the same from one stripe to the next, and what changes?",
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
  notes: "The flag again, free, each stripe now going to its wall, so that the loops of Keep going measure it: without a function, the same eleven lines three times; with one, a function and three calls, its color the parameter. The reason a developer has to write a function: a block written once rather than three times. A row under the flag, where the robot goes down after the last stripe. Kept by the owner on 2026-11-29, the first of the two free levels, with a parameter alone.",
});

LEVELS.push({
  chapter: "functions",
  name: "where-am-i",
  title: "Where am I?",
  title_fr: "Où suis-je\u00a0?",
  goal: `Find the square in the center of the room, never the same size, then print its coordinates with <code>print(x, y)</code>: <code>x</code> counts the steps from the left edge, <code>y</code> from the top, so that the corner where the robot starts is <code>0 0</code>. No program is given this time: write the measure of a side once, as a function of your own that returns its count, and choose its name. ${NAME_RULE}`,
  hint: "Look at the <b>Console</b> after the run: which two numbers did your program print, and where does the robot stand on the map?",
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
  notes: `Right in the middle again, its two measures written once, in a function that returns its count, and the walk of Parameterized upgrade: the whole chapter in one program, the last of the chapter, and of the free game if Challenges goes to the paid version. Its coordinates printed, the idea of the owner (2026-11-29): the goal of the console of Tell me how far, two values now, so that the program of Right in the middle no longer passes, and each count serves twice, to walk and to print. The coordinates are new here: the room fills the map and the robot starts on its top left cell, <code>0 0</code>, so that a count of steps is a coordinate, which the lines every five cells help to check on the map. The goal reads the last line printed, so that the learner may print on the way, and a program that prints every pair still ends on the wrong one: a goal for the core to add in step 24 (<code>last_printed</code>). Rooms of an odd number of cells each way, so that the center is a cell, and two maps that tell <code>x</code> from <code>y</code>. A line typed by hand, <code>print(4, 2)</code>, passes one map at most (the guard asked by the owner, 2026-11-29): the same code passes three maps of three centers, the robot stands on the center, and no command gives its place; a program that tells the maps apart by their width must measure them, which is the algorithm already.`,
});
