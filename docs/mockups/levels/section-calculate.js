// Chapter Calculate (a name to find): +, -, *, /, and the remainder % at its center, which finds
// the multiples, an action every two or every three cells. Between Remember, since it computes
// with variables, and Functions, whose parameters and return need something to compute (decided
// by the owner on 2026-11-28).

// Level 32, three first operations to compare (the tabs of the page).

// A hall of three rows, its middle row the robot's, closed by a wall after the cell `last`.
const hallTo = (last, width = 16) => {
  const row = [...Array(width)].map((_, x) => x <= last ? "." : "#").join("");
  return [row, row, row].join("\n");
};

const FIRST_OPERATIONS = {
  half: {
    name: "halfway",
    title: "Halfway",
    goal: "Walk to the wall, then come back to the square in the middle of the hall: the hall is never as long. <code>/</code> divides a whole number: <code>steps / 2</code> is half of <code>steps</code>.",
    hint: "Count the steps to the wall, turn around, then walk back half of them.",
    words: ["/"],
    task: "# Stop in the middle of the hall, on every map",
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
  },
  twice: {
    name: "twice-as-high",
    title: "Twice as high",
    goal: "Walk to the wall, then climb twice as many cells as you walked, to the square: the wall is never as far. <code>*</code> multiplies: <code>steps * 2</code> is twice <code>steps</code>.",
    hint: "The program of As high as far, the count of the climb multiplied.",
    words: ["*"],
    task: "# Climb twice as high as the wall is far, on every map",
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
    notes: "As high as far with one sign more: the repetition of a known level, the operation the most intuitive. Its weakness: two <code>forward()</code> in the climb, or the climb written twice, pass without <code>*</code>.",
  },
  center: {
    name: "the-center-of-the-room",
    title: "The center of the room",
    goal: "Find the square in the center of the room, never the same size: measure its width and its depth from the corner, then come back half of each. <code>/</code> divides a whole number: <code>width / 2</code> is half of <code>width</code>.",
    hint: "Two counts, one per side, as in The far corner; then half of each, on the way back.",
    words: ["/"],
    task: "# Find the center of the room, on every map",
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
    notes: "The far corner of Loop until, measured: two variables and two divisions, in a room whose both sides change. Rooms of an odd number of cells each way, so that the center is a cell. Bold for the first level of the chapter: fifteen lines, a good last level for <code>/</code>.",
  },
};
const firstOperation = () => FIRST_OPERATIONS[chosen.operation];

LEVELS.push({
  chapter: "calculate",
  open: true,
  get name() { return firstOperation().name; },
  get title() { return firstOperation().title; },
  get goal() { return firstOperation().goal; },
  get hint() { return firstOperation().hint; },
  get brings() { return { words: firstOperation().words, commands: [], elements: [] }; },
  get starting_code() { return `\n${firstOperation().task}\n`; },
  get maps() { return firstOperation().maps; },
  get solution() { return firstOperation().solution; },
  get notes() { return firstOperation().notes; },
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
