// Chapter Remember: let, changing a variable, print. No goal reads the console: a variable earns
// its place on the map, a count that a later loop uses, and print shows it to the learner.

// Level 29, three first variables to compare (the tabs of the page).

// The cells that a path of straight sides walks through, from a cell facing east, turning right
// after each side.
function sidesPath(at, sides) {
  const steps = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const path = [at];
  let [x, y] = at;
  sides.forEach((length, turn) => {
    const [dx, dy] = steps[turn % 4];
    for (let step = 0; step < length; step++) path.push([x += dx, y += dy]);
  });
  return path;
}

const FIRST_VARIABLES = {
  high: {
    name: "as-high-as-far",
    title: "As high as far",
    goal: "Walk to the wall, then climb as many cells as you walked, to the square: the wall is never as far. <code>let steps = 0</code> makes a variable, a name that holds a value; <code>steps = steps + 1</code> changes it. <code>print(steps)</code> writes its value in the console.",
    hint: "Count each step of the walk in the variable, then climb with a <code>repeat</code> of that count.",
    words: ["let", "print()"],
    task: "# Climb as high as the wall is far, on every map",
    maps: [3, 7, 5].map(far => ({
      terrain: [...Array(9)].map(() => [...Array(10)].map((_, x) => x <= far ? "." : "#").join("")).join("\n"),
      robot: { at: [0, 8], facing: "east" },
      goals: { robot_at: [far, 8 - far] },
    })),
    solution: `
let steps = 0
while front_is_clear():
    forward()
    steps = steps + 1
print(steps)
turn_left()
repeat steps:
    forward()
`,
    notes: "The first variable, a count that a later loop uses: the walk to the wall of Loop until counts its steps, and the climb repeats as many, a <code>repeat</code> with a name rather than a number. The wall beside the climb goes on above the square, so a <code>while</code> overshoots it: only the count stops the robot there. <code>print</code> shows the count in the console, which no goal reads: a tool to look, as the panel of the variables, not a task. The smallest step to the new words, in eight lines.",
  },
  copy: {
    name: "copy-the-length",
    title: "Copy the length",
    goal: "Measure the upper hall, never as long, then paint a blue line as long on the lower row, from the passage on. <code>let length = 0</code> makes a variable, a name that holds a value; <code>length = length + 1</code> changes it. <code>print(length)</code> writes its value in the console.",
    hint: "Count the steps to the wall, go down the passage, then paint with a <code>repeat</code> of that count.",
    words: ["let", "print()"],
    task: "# Paint a line as long as the upper hall, on every map",
    maps: [3, 7, 5].map(length => ({
      terrain: [
        [...Array(16)].map((_, x) => x <= length ? "." : "#").join(""),
        [...Array(16)].map((_, x) => x === length ? "." : "#").join(""),
        ".".repeat(16),
      ].join("\n"),
      robot: { at: [0, 0], facing: "east" },
      goals: { paints: [{ color: "blue", path: [...Array(length + 1)].map((_, step) => [length + step, 2]) }], nothing_else_painted: true },
    })),
    solution: `
let length = 0
while front_is_clear():
    forward()
    length = length + 1
print(length)
turn_right()
forward()
forward()
turn_left()
start_painting(blue)
repeat length:
    forward()
`,
    notes: "A measure copied: the variable carries the length of one hall to a row that has no wall to stop the brush, a mix of Loop until, Paint and the new words. The line has as many cells as the hall, the cell of the passage included. Longer than As high as far by the walk down the passage.",
  },
  spiral: {
    name: "the-growing-spiral",
    title: "The growing spiral",
    goal: "Paint the yellow spiral, each side one cell longer than the one before. <code>let side = 1</code> makes a variable, a name that holds a value; <code>side = side + 1</code> changes it, here after each side. <code>print(side)</code> writes its value in the console.",
    hint: "Each round of the loop: a side of <code>side</code> cells, a turn to the right, and one more cell for the next side.",
    words: ["let", "print()"],
    task: "# Paint the spiral, each side one cell longer",
    maps: [{
      terrain: [...Array(9)].map(() => "........").join("\n"),
      robot: { at: [4, 4], facing: "east" },
      goals: { paints: [{ color: "yellow", path: sidesPath([4, 4], [1, 2, 3, 4, 5, 6, 7, 8]) }], nothing_else_painted: true },
    }],
    solution: `
let side = 1
start_painting(yellow)
repeat 8:
    repeat side:
        forward()
    turn_right()
    side = side + 1
`,
    notes: "A variable that changes at each round, rather than a count kept for later: the nested <code>repeat</code> of A yellow square, its inner count growing. One map, since the program reads nothing of it: the spiral is the same everywhere. Close to the snail of Challenges, inward there and outward here.",
  },
};
const firstVariable = () => FIRST_VARIABLES[chosen.remember];

LEVELS.push({
  chapter: "remember",
  get name() { return firstVariable().name; },
  get title() { return firstVariable().title; },
  get goal() { return firstVariable().goal; },
  get hint() { return firstVariable().hint; },
  get brings() { return { words: firstVariable().words, commands: [], elements: [] }; },
  get starting_code() { return `\n${firstVariable().task}\n`; },
  get maps() { return firstVariable().maps; },
  get solution() { return firstVariable().solution; },
  get notes() { return firstVariable().notes; },
});
