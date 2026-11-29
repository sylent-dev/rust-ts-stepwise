// Chapter Remember: let, changing a variable, print, then the comparisons. No goal reads the
// console: a variable earns its place on the map, a count that a later loop uses, and print shows
// it to the learner. Two first variables, each a count that a later loop uses: a count climbed,
// a length copied (the spiral that grows went to Challenges, decided on 2026-11-28).

// The L corridor of As high as far: the bottom row up to the wall after the cell `far`, then a
// shaft up the column `far` to the top of the map. The shaft goes on above the square, so that a
// walk to the wall overshoots it, and is one cell wide, so that a staircase bumps at once (the open
// room before it let a staircase pass without a variable, seen in the review of 2026-11-29).
const lCorridor = (far, height, width = 10) => [...Array(height)]
  .map((_, y) => [...Array(width)].map((_, x) => (y === height - 1 ? x <= far : x === far) ? "." : "#").join(""))
  .join("\n");

LEVELS.push({
  chapter: "remember",
  name: "as-high-as-far",
  title: "As high as far",
  goal: "Walk to the wall, then climb as many cells as the robot walked, to the square. The wall is at a different distance on each map. <code>let steps = 0</code> declares a variable, a name that holds a value; <code>steps = steps + 1</code> changes it, <code>+</code> adding 1 to its value. <code>print(steps)</code> writes its value to the console. Run the program with <b>Step</b>: the tab <b>Variables</b> opens and shows <code>steps</code> rising.",
  hint: "Count each step of the walk in the variable, then climb with a <code>repeat</code> of that count.",
  brings: { words: ["let", "=", "+", "print()"], commands: [["Variables", ""]], elements: [] },
  starting_code: `
# Climb as high as the wall is far, on every map
`,
  maps: [3, 7, 5].map(far => ({
    terrain: lCorridor(far, 9),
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
  notes: "The first variable, a count that a later loop uses: the walk to the wall of Loop until counts its steps, and the climb repeats as many, a <code>repeat</code> with a name rather than a number. The corridor goes on above the square, so a <code>while</code> overshoots it, and climbs in a shaft one cell wide, so a staircase bumps at its first step: only the count stops the robot on the square (an L corridor since the review of 2026-11-29, the open room before it letting a staircase pass without a variable). <code>print</code> shows the count in the console, which no goal reads: a tool to look, as the panel of the variables, not a task. The smallest step to the new words, in eight lines. It brings the tab <b>Variables</b>, which opens by itself when <b>Step</b> pauses the program: the count seen rising (the commands of the screen spread where each becomes useful, decided by the owner on 2026-11-29).",
});

LEVELS.push({
  chapter: "remember",
  name: "copy-the-length",
  title: "Copy the length",
  goal: "Measure the upper hall, then paint a blue line of the same length on the lower row, starting under the passage. The hall has a different length on each map.",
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

// The items after Carry, two of the three ideas (the third, a delivery function, in Functions).

// A hall of three rows, its middle row the robot's.
const itemHall = width => { const row = ".".repeat(width); return [row, row, row].join("\n"); };

if (chosen.items === "farther") LEVELS.push({
  chapter: "remember",
  open: true,
  name: "as-far-again",
  title: "As far again",
  goal: "An item lies in the hall, never at the same place: pick it up and carry it as many cells further as the robot walked to reach it, to the slot.",
  hint: "Count the steps to the item, then carry it with a <code>repeat</code> of that count.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Carry the item as far again, on every map
`,
  maps: [3, 6, 5].map(far => ({
    terrain: itemHall(16),
    robot: { at: [0, 1], facing: "east" },
    items: [[far, 1]],
    goals: { items_at: [[2 * far, 1]] },
  })),
  solution: `
let steps = 0
while not item_here():
    forward()
    steps = steps + 1
pick_up()
repeat steps:
    forward()
drop()
`,
  notes: "<code>pick_up()</code> and <code>drop()</code> back in Remember: One delivery measured, the variable carrying a distance from the walk to the carry, as Copy the length carries it from a hall to a row. The slot never against a wall, so that only the count finds it. Remember gets a fourth level, which the review of 2026-11-29 found short. Its weakness: Copy the length again with an item, the step between them the words of Carry.",
});

if (chosen.items === "count") LEVELS.push({
  chapter: "remember",
  open: true,
  name: "count-the-items",
  title: "Count the items",
  goal: "Count the items of the hall as the robot walks to the wall, then climb as many cells as there are items. The items change on each map.",
  hint: "As high as far, the count going up on an item rather than at each step.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Climb as many cells as there are items, on every map
`,
  maps: [
    { far: 7, items: [2, 5] },
    { far: 8, items: [1, 3, 4, 7] },
    { far: 6, items: [1, 3, 5] },
  ].map(({ far, items }) => ({
    terrain: lCorridor(far, 9),
    robot: { at: [0, 8], facing: "east" },
    items: items.map(x => [x, 8]),
    goals: { robot_at: [far, 8 - items.length] },
  })),
  solution: `
let items = 0
while front_is_clear():
    forward()
    if item_here():
        items = items + 1
turn_left()
repeat items:
    forward()
`,
  notes: "As high as far, counting items rather than steps: the proposal of the review of 2026-11-29 as written, the items back on the map after Carry, read by <code>item_here()</code>. The count never the distance, and the shaft taller than any count, so that a climb to the wall fails. Its weakness: <code>pick_up()</code> and <code>drop()</code> still never come back, the robot walking over the items; and As high as far copied with an <code>if</code>.",
});

// The first comparison: no level had brought one, though the example of the language in specs.md
// counts its sides with one (seen on 2026-11-28). The third door, chosen by the owner the same day
// over the majority of two colors; the stripes went to the chapter Calculate, with the remainder.

// The rooms of Mark the doors again, longer: the doors, and the walls that come from one side only.
function doorRooms(width, doors, fromTop, fromBottom) {
  const side = walls => [...Array(width)].map((_, x) => doors.includes(x) || walls.includes(x) ? "#" : ".").join("");
  return [side(fromTop), side(fromTop), ".".repeat(width), side(fromBottom), side(fromBottom)].join("\n");
}

LEVELS.push({
  chapter: "remember",
  name: "the-third-door",
  title: "The third door",
  goal: "Stop on the third door, never at the same place. <code>&lt;</code> compares two numbers: <code>doors &lt; 3</code> is true while <code>doors</code> is less than 3.",
  hint: "Count the doors in a variable, and walk as long as the count is less than 3.",
  brings: { words: ["<"], commands: [], elements: [] },
  starting_code: `
# Stop on the third door, on every map
`,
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
});
