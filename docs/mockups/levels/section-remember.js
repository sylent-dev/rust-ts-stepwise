// Chapter Remember: let, changing a variable, print, then the comparisons. No goal reads the
// console: a variable earns its place on the map, a count that a later loop uses, and print shows
// it to the learner. Three first variables, each kept as a level (chosen by the owner on
// 2026-11-28): a count climbed, a length copied, a side that grows.

LEVELS.push({
  chapter: "remember",
  name: "as-high-as-far",
  title: "As high as far",
  goal: "Walk to the wall, then climb as many cells as you walked, to the square: the wall is never as far. <code>let steps = 0</code> makes a variable, a name that holds a value; <code>steps = steps + 1</code> changes it. <code>print(steps)</code> writes its value in the console.",
  hint: "Count each step of the walk in the variable, then climb with a <code>repeat</code> of that count.",
  brings: { words: ["let", "print()"], commands: [], elements: [] },
  starting_code: `
# Climb as high as the wall is far, on every map
`,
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
});

LEVELS.push({
  chapter: "remember",
  name: "copy-the-length",
  title: "Copy the length",
  goal: "Measure the upper hall, never as long, then paint a blue line as long on the lower row, from the passage on.",
  hint: "Count the steps to the wall, go down the passage, then paint with a <code>repeat</code> of that count.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Paint a line as long as the upper hall, on every map
`,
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
turn_right()
forward()
forward()
turn_left()
start_painting(blue)
repeat length:
    forward()
`,
  notes: "A measure copied: the variable carries the length of one hall to a row that has no wall to stop the brush, a mix of Loop until, Paint and the new words. The line has as many cells as the hall, the cell of the passage included. As high as far again, with the brush and a walk down the passage.",
});

// A spiral of `sides` sides from its middle, facing east, each side one cell longer and a turn to
// the right after it, then a wall where its next side would start; the map is as large as the
// spiral and its wall.
function growingSpiral(sides) {
  const steps = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const path = [[0, 0]];
  let [x, y] = [0, 0];
  for (let side = 1; side <= sides; side++) {
    const [dx, dy] = steps[(side - 1) % 4];
    for (let step = 0; step < side; step++) path.push([x += dx, y += dy]);
  }
  const [dx, dy] = steps[sides % 4];
  const wall = [x + dx, y + dy];
  const cells = [...path, wall];
  const [left, top] = [Math.min(...cells.map(([cx]) => cx)), Math.min(...cells.map(([, cy]) => cy))];
  const [width, height] = [Math.max(...cells.map(([cx]) => cx)) - left + 1, Math.max(...cells.map(([, cy]) => cy)) - top + 1];
  const shift = ([cx, cy]) => [cx - left, cy - top];
  const [wx, wy] = shift(wall);
  return {
    terrain: [...Array(height)].map((_, row) => [...Array(width)].map((_, column) => column === wx && row === wy ? "#" : ".").join("")).join("\n"),
    robot: { at: shift([0, 0]), facing: "east" },
    goals: { paints: [{ color: "yellow", path: path.map(shift) }], nothing_else_painted: true },
  };
}

LEVELS.push({
  chapter: "remember",
  name: "the-growing-spiral",
  title: "The growing spiral",
  goal: "Paint the yellow spiral, each side one cell longer than the one before, until the robot faces the wall: the spiral is never as large.",
  hint: "Each round of the loop: a side of as many cells as the variable says, a turn to the right, and one more cell for the next side.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Paint the spiral up to the wall, on every map
`,
  maps: [5, 9, 7].map(growingSpiral),
  solution: `
let side = 1
start_painting(yellow)
while front_is_clear():
    repeat side:
        forward()
    turn_right()
    side = side + 1
`,
  notes: "A variable that changes at each round, rather than a count kept for later: the nested loops of A yellow square, the inner count growing. Three spirals of 5, 9 and 7 sides, each stopping where a wall faces the robot after its last turn: on one map, a program that writes each side by hand passed without a variable (seen by the owner on 2026-11-28); on three, the variable is the short way. Close to the snail of Challenges, inward there and outward here.",
});

// Level 32, three first comparisons to compare (the tabs of the page): no level had brought them,
// though the example of the language in specs.md counts its sides with one (seen on 2026-11-28).

// The rooms of Mark the doors again, longer: the doors, and the walls that come from one side only.
function doorRooms(width, doors, fromTop, fromBottom) {
  const side = walls => [...Array(width)].map((_, x) => doors.includes(x) || walls.includes(x) ? "#" : ".").join("");
  return [side(fromTop), side(fromTop), ".".repeat(width), side(fromBottom), side(fromBottom)].join("\n");
}

// A hall of painted cells that ends on a corridor across it, up and down.
const voteHall = () => {
  const across = [...Array(12)].map((_, x) => x === 11 ? "." : "#").join("");
  return [across, across, ".".repeat(12), across, across].join("\n");
};

const COMPARISONS = {
  door: {
    name: "the-third-door",
    title: "The third door",
    goal: "Stop on the third door, never at the same place. <code>&lt;</code> compares two numbers: <code>doors &lt; 3</code> is true while <code>doors</code> is less than 3.",
    hint: "Count the doors in a variable, and walk as long as the count is less than 3.",
    words: ["<"],
    task: "# Stop on the third door, on every map",
    maps: [
      { doors: [2, 5, 9, 13], fromTop: [7], fromBottom: [11] },
      { doors: [3, 6, 8, 12, 14], fromTop: [], fromBottom: [4] },
      { doors: [4, 7, 11, 14], fromTop: [2, 9], fromBottom: [] },
    ].map(({ doors, fromTop, fromBottom }) => ({
      terrain: doorRooms(16, doors, fromTop, fromBottom),
      robot: { at: [0, 2], facing: "east" },
      goals: { robot_at: [doors[2], 2] },
    })),
    solution: `
let doors = 0
while doors < 3:
    forward()
    if not left_is_clear() and not right_is_clear():
        doors = doors + 1
`,
    notes: "The doors of Combine come back, counted: the condition of the <code>while</code> reads a variable rather than a sensor, the first comparison, <code>&lt;</code>, the one of the example of the language (<code>while sides &lt; 4</code>). More doors after the third, so a walk to the wall fails; the walls that stop half way still catch a program that reads one sensor. <code>==</code> and a <code>break</code> pass too.",
  },
  vote: {
    name: "the-majority",
    title: "The majority",
    goal: "Count the red cells and the blue cells of the hall, never the same, then go up the corridor at its end when red has more, down when blue has more. <code>&gt;</code> compares two numbers, and <code>here_is(red)</code> is true when the cell of the robot is red.",
    hint: "Two variables, one per color, each counted as the robot steps onto its cells; at the end of the hall, one <code>if</code> compares them.",
    words: [">", "here_is()"],
    task: "# Go where the majority says, on every map",
    maps: [
      { reds: [2, 5, 8], blues: [3, 9], up: true },
      { reds: [4], blues: [1, 3, 6, 9], up: false },
      { reds: [1, 3, 6, 8], blues: [2, 5, 10], up: true },
    ].map(({ reds, blues, up }) => ({
      terrain: voteHall(),
      robot: { at: [0, 2], facing: "east" },
      paints: [...reds.map(x => ({ color: "red", path: [[x, 2]] })), ...blues.map(x => ({ color: "blue", path: [[x, 2]] }))],
      goals: { robot_at: [11, up ? 0 : 4] },
    })),
    solution: `
let reds = 0
let blues = 0
while front_is_clear():
    forward()
    if here_is(red):
        reds = reds + 1
    else if here_is(blue):
        blues = blues + 1
if reds > blues:
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
`,
    notes: "Two variables and a comparison that decides: a vote, which a class reads at once. A mix of Decide (the colors, <code>else if</code>), Loop until and the new words; it brings <code>here_is()</code> too, the color of the robot's own cell, which no level had needed. Never a tie, and never two cells of a color side by side, which the map would join in one stroke. Longer than The third door, with two counts to keep apart.",
  },
  stripes: {
    name: "stripes",
    title: "Stripes",
    goal: "Paint the hall in stripes to the wall, one cell yellow, the next blue, and so on: the hall is never as long. <code>%</code> gives the remainder of a division, and <code>==</code> compares two values: <code>step % 2 == 0</code> is true for every other step.",
    hint: "Count the steps in a variable: an even step paints yellow, an odd step blue. Change the color before each step, and stop at the wall once the last cell has its color.",
    words: ["%", "=="],
    task: "# Paint the hall in yellow and blue stripes, on every map",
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
  },
};
const comparison = () => COMPARISONS[chosen.compare];

LEVELS.push({
  chapter: "remember",
  get name() { return comparison().name; },
  get title() { return comparison().title; },
  get goal() { return comparison().goal; },
  get hint() { return comparison().hint; },
  get brings() { return { words: comparison().words, commands: [], elements: [] }; },
  get starting_code() { return `\n${comparison().task}\n`; },
  get maps() { return comparison().maps; },
  get solution() { return comparison().solution; },
  get notes() { return comparison().notes; },
});
