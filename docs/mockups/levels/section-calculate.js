// Chapter Calculate (a name to find): +, -, *, /, and the remainder % at its center, which finds
// the multiples, an action every two or every three cells. Between Remember, since it computes
// with variables, and Functions, whose parameters and return need something to compute (decided
// by the owner on 2026-11-28).

// Three first operations, each kept as a level (chosen by the owner on 2026-11-28): the middle
// of a hall, a climb twice as high, the center of a room.

// A hall of three rows, its middle row the robot's, closed by a wall after the cell `last`.
const hallTo = (last, width = 16) => {
  const row = [...Array(width)].map((_, x) => x <= last ? "." : "#").join("");
  return [row, row, row].join("\n");
};

LEVELS.push({
  chapter: "calculate",
  name: "halfway",
  title: "Halfway",
  goal: "Walk to the wall, then come back to the square in the middle of the hall: the hall is never as long. <code>/</code> divides a whole number: <code>steps / 2</code> is half of <code>steps</code>.",
  hint: "Count the steps to the wall, turn around, then walk back half of them.",
  brings: { words: ["/"], commands: [], elements: [] },
  starting_code: `
# Stop in the middle of the hall, on every map
`,
  maps: [14, 8, 10].map(last => ({
    terrain: hallTo(last),
    robot: { at: [0, 1], facing: "east" },
    goals: { robot_at: [last / 2, 1] },
  })),
  solution: `
let steps = 0
while front_is_clear():
  forward()
  steps = steps + 1
turn_left()
turn_left()
repeat steps / 2:
  forward()
`,
  notes: "As high as far again, a division in the count of the <code>repeat</code>: no other way finds the middle, which nothing on the map marks but the square. The halls have an even number of steps, so that the middle is a cell; the whole division of the language (<code>7 / 2</code> is <code>3</code>) waits for a level that needs it. The smallest step to the chapter, one new sign.",
});

LEVELS.push({
  chapter: "calculate",
  name: "twice-as-high",
  title: "Twice as high",
  goal: "Walk to the wall, then climb twice as many cells as you walked, to the square: the wall is never as far. <code>*</code> multiplies: <code>steps * 2</code> is twice <code>steps</code>.",
  hint: "The program of As high as far, the count of the climb multiplied.",
  brings: { words: ["*"], commands: [], elements: [] },
  starting_code: `
# Climb twice as high as the wall is far, on every map
`,
  maps: [2, 4, 3].map(far => ({
    terrain: [...Array(11)].map(() => [...Array(10)].map((_, x) => x <= far ? "." : "#").join("")).join("\n"),
    robot: { at: [0, 10], facing: "east" },
    goals: { robot_at: [far, 10 - 2 * far] },
  })),
  solution: `
let steps = 0
while front_is_clear():
  forward()
  steps = steps + 1
turn_left()
repeat steps * 2:
  forward()
`,
  notes: "As high as far with one sign more: the repetition of a known level, the operation the most intuitive, after the division of Halfway. Its weakness: two <code>forward()</code> in the climb, or the climb written twice, pass without <code>*</code>.",
});

LEVELS.push({
  chapter: "calculate",
  name: "the-center-of-the-room",
  title: "The center of the room",
  goal: "Find the square in the center of the room, never the same size: measure its width and its depth from the corner, then come back half of each. <code>/</code> divides a whole number: <code>width / 2</code> is half of <code>width</code>.",
  hint: "Two counts, one per side, as in The far corner; then half of each, on the way back.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Find the center of the room, on every map
`,
  maps: [[6, 4], [10, 6], [4, 8]].map(([width, depth]) => ({
    terrain: [...Array(depth + 1)].map(() => ".".repeat(width + 1)).join("\n"),
    robot: { at: [0, 0], facing: "east" },
    goals: { robot_at: [width / 2, depth / 2] },
  })),
  solution: `
let width = 0
while front_is_clear():
  forward()
  width = width + 1
turn_right()
let depth = 0
while front_is_clear():
  forward()
  depth = depth + 1
turn_right()
repeat width / 2:
  forward()
turn_right()
repeat depth / 2:
  forward()
`,
  notes: "The far corner of Loop until, measured: two variables and two divisions, in a room whose both sides change. Rooms of an odd number of cells each way, so that the center is a cell. Fifteen lines, the last level of the division.",
});

// The stripes, drawn for the first comparison of Remember, moved here with the remainder (decided
// by the owner on 2026-11-28): every other cell, % 2.
LEVELS.push({
  chapter: "calculate",
  name: "stripes",
  title: "Stripes",
  goal: "Paint the hall in stripes to the wall, one cell yellow, the next blue, and so on: the hall is never as long. <code>%</code> gives the remainder of a division, and <code>==</code> compares two values: <code>step % 2 == 0</code> is true for every other step.",
  hint: "Count the steps in a variable: an even step paints yellow, an odd step blue. Change the color before each step, and stop at the wall once the last cell has its color.",
  brings: { words: ["%", "=="], commands: [], elements: [] },
  starting_code: `
# Paint the hall in yellow and blue stripes, on every map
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
let step = 0
while true:
  if step % 2 == 0:
      start_painting(yellow)
  else:
      start_painting(blue)
  if not front_is_clear():
      break
  forward()
  step = step + 1
`,
  notes: "Every other cell, the classic use of the remainder: <code>%</code> and <code>==</code> at once. The brush paints the cell it moves into with the color it holds, and <code>start_painting()</code> paints its own cell again with the new color: the stripes come from changing the color before each step. The last cell, at the wall, takes its color before the <code>break</code>. The boldest of the three, two new signs and a subtle order.",
});

// Level 36, three ideas for the remainder after the stripes, to compare (the tabs of the page): an
// action every three cells, the parity of a count, and the classic fizz buzz.

// A hall of painted cells that ends on a corridor across it, up and down.
const voteHall = () => {
  const across = [...Array(12)].map((_, x) => x === 11 ? "." : "#").join("");
  return [across, across, ".".repeat(12), across, across].join("\n");
};

// One dot of each color on the cells of the middle row given for it.
const dotsOf = colors => Object.entries(colors).flatMap(([color, cells]) => cells.map(x => ({ color, path: [[x, 1]] })));

const REMAINDERS = {
  third: {
    name: "every-third-cell",
    title: "Every third cell",
    goal: "Walk to the wall and paint every third cell blue, counting from the robot: the hall is never as long.",
    hint: "Count the steps in a variable: a step whose count divides by 3, its remainder 0, paints its cell.",
    words: [],
    task: "# Paint every third cell blue, on every map",
    maps: [15, 10, 13].map(last => ({
      terrain: hallTo(last),
      robot: { at: [0, 1], facing: "east" },
      goals: { paints: dotsOf({ blue: [...Array(Math.floor(last / 3))].map((_, index) => 3 * (index + 1)) }), nothing_else_painted: true },
    })),
    solution: `
let step = 0
while front_is_clear():
    forward()
    step = step + 1
    if step % 3 == 0:
        start_painting(blue)
        stop_painting()
`,
    notes: "The remainder of Stripes with 3: an action every three cells, the multiples that the owner named (2026-11-28). The brush put down and lifted at once of Mark the doors, and the count after each step, so that no <code>break</code> is needed. The smallest step after Stripes.",
  },
  alternate: {
    name: "red-then-yellow",
    title: "Red, then yellow",
    goal: "Walk to the wall and paint every third cell, counting from the robot: the first red, the next yellow, then red again, and so on. The hall is never as long.",
    hint: "Two counts: the steps, whose remainder by 3 says where to paint, and the dots painted, whose remainder by 2 says the color.",
    words: [],
    task: "# Every third cell, red then yellow, on every map",
    maps: [15, 10, 13].map(last => {
      const thirds = [...Array(Math.floor(last / 3))].map((_, index) => 3 * (index + 1));
      return {
        terrain: hallTo(last),
        robot: { at: [0, 1], facing: "east" },
        goals: { paints: dotsOf({ red: thirds.filter((_, index) => index % 2 === 0), yellow: thirds.filter((_, index) => index % 2 === 1) }), nothing_else_painted: true },
      };
    }),
    solution: `
let step = 0
let dots = 0
while front_is_clear():
    forward()
    step = step + 1
    if step % 3 == 0:
        if dots % 2 == 0:
            start_painting(red)
        else:
            start_painting(yellow)
        stop_painting()
        dots = dots + 1
`,
    notes: "The owner's idea (2026-11-28): every third cell, the colors taking turns, a remainder in a remainder. Two counts, or one with the division of Halfway, <code>(step / 3) % 2</code>, which the learner may find. The red back after a long while. Every third cell and Stripes in one program.",
  },
  around: {
    name: "dots-around-the-room",
    title: "Dots around the room",
    goal: "Walk around the room along its walls, back to your corner, and paint every third cell blue, counting from the robot: the dots keep their rhythm past the corners. The room is never the same size.",
    hint: "The loops of Paint the border, and one count of the steps for the whole walk, never started again at a corner.",
    words: [],
    task: "# Every third cell around the room, on every map",
    maps: ROOMS.map(({ terrain, corners }) => ({
      terrain,
      robot: { at: corners[0], facing: "east" },
      goals: { paints: ringPath(...corners).filter((_, index) => index > 0 && index % 3 === 0).map(cell => ({ color: "blue", path: [cell] })), nothing_else_painted: true },
    })),
    solution: `
let step = 0
repeat 4:
    while front_is_clear():
        forward()
        step = step + 1
        if step % 3 == 0:
            start_painting(blue)
            stop_painting()
    turn_right()
`,
    notes: "Every third cell with the turns of Paint the border (the owner's idea of a turn, 2026-11-28): the count goes on across the corners, so a count started again at each side breaks the rhythm. The rooms of level 18.",
  },
  dashes: {
    name: "dashes",
    title: "Dashes",
    goal: "Paint a dashed blue line to the wall, two cells painted and one left bare, from the robot's cell on: the hall is never as long.",
    hint: "The brush paints its own cell as soon as it is down: lift it before stepping onto a bare cell, and put it down once the robot stands on the next dash.",
    words: [],
    task: "# A dashed line to the wall, on every map",
    maps: [15, 10, 13].map(last => ({
      terrain: hallTo(last),
      robot: { at: [0, 1], facing: "east" },
      goals: {
        paints: [...Array(Math.floor(last / 3) + 1)].map((_, index) => 3 * index).map(x => ({ color: "blue", path: x + 1 <= last ? [[x, 1], [x + 1, 1]] : [[x, 1]] })),
        nothing_else_painted: true,
      },
    })),
    solution: `
start_painting(blue)
let step = 0
while front_is_clear():
    if step % 3 == 1:
        stop_painting()
    forward()
    step = step + 1
    if step % 3 == 0:
        start_painting(blue)
`,
    notes: "The owner's idea of dashes rather than dots (2026-11-28): the brush as a mode, a dash a real stroke of two cells. Two tests of the remainder, since <code>start_painting()</code> paints its own cell: lift before the bare cell, put down after it. Subtle; stamping each painted cell passes too, as dots side by side rather than strokes.",
  },
  parity: {
    name: "odd-or-even",
    title: "Odd or even",
    goal: "Count the red cells of the hall, never as many, then go up the corridor at its end when the count is even, down when it is odd. <code>here_is(red)</code> is true when the cell of the robot is red.",
    hint: "Count the red cells as the robot steps onto them; at the end of the hall, a count is even when its remainder by 2 is 0.",
    words: ["here_is()"],
    task: "# Up when the red cells are even, down when odd, on every map",
    maps: [
      { reds: [2, 5, 8], blues: [4], up: false },
      { reds: [1, 4, 6, 9], blues: [2], up: true },
      { reds: [3, 7], blues: [5, 9], up: true },
    ].map(({ reds, blues, up }) => ({
      terrain: voteHall(),
      robot: { at: [0, 2], facing: "east" },
      paints: [...reds.map(x => ({ color: "red", path: [[x, 2]] })), ...blues.map(x => ({ color: "blue", path: [[x, 2]] }))],
      goals: { robot_at: [11, up ? 0 : 4] },
    })),
    solution: `
let reds = 0
while front_is_clear():
    forward()
    if here_is(red):
        reds = reds + 1
if reds % 2 == 0:
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
`,
    notes: "The remainder as a test on a count rather than on the steps: even or odd decides the way, a mix of Decide, Loop until and Remember. The blue cells catch a program that counts every painted cell, on maps 1 and 2. It brings <code>here_is()</code>, the color of the robot's own cell, which no level had needed since the majority was set aside.",
  },
  fizz: {
    name: "fizz-buzz",
    title: "Fizz buzz",
    goal: "Number the cells from the robot, and paint a multiple of 3 yellow, a multiple of 5 blue, and a multiple of both red: the hall is never as long.",
    hint: "Test the multiple of both first: it is a multiple of 3 too.",
    words: [],
    task: "# Fizz buzz in paint, on every map",
    maps: [15, 10, 12].map(last => {
      const multiples = factor => [...Array(last)].map((_, index) => index + 1).filter(number => number % factor === 0);
      return {
        terrain: hallTo(last),
        robot: { at: [0, 1], facing: "east" },
        goals: {
          paints: dotsOf({
            red: multiples(15),
            yellow: multiples(3).filter(number => number % 5 !== 0),
            blue: multiples(5).filter(number => number % 3 !== 0),
          }),
          nothing_else_painted: true,
        },
      };
    }),
    solution: `
let number = 0
while front_is_clear():
    forward()
    number = number + 1
    if number % 3 == 0 and number % 5 == 0:
        start_painting(red)
        stop_painting()
    else if number % 3 == 0:
        start_painting(yellow)
        stop_painting()
    else if number % 5 == 0:
        start_painting(blue)
        stop_painting()
`,
    notes: "The classic of the programming lessons, in paint: two remainders, <code>and</code>, and the order of the cases of <code>else if</code>, the multiple of both tested first, or it is painted yellow. The red cell, 15, only on map 1. Bold: thirteen lines, a mix of Combine, Decide and the chapter.",
  },
};
const remainder = () => REMAINDERS[chosen.remainder];

LEVELS.push({
  chapter: "calculate",
  open: true,
  get name() { return remainder().name; },
  get title() { return remainder().title; },
  get goal() { return remainder().goal; },
  get hint() { return remainder().hint; },
  get brings() { return { words: remainder().words, commands: [], elements: [] }; },
  get starting_code() { return `\n${remainder().task}\n`; },
  get maps() { return remainder().maps; },
  get solution() { return remainder().solution; },
  get notes() { return remainder().notes; },
});
