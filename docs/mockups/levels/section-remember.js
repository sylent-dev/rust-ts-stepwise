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
  goal: "Walk to the wall, then climb as many cells as the robot walked, to the square. The wall is at a different distance on each map. <code>let steps = 0</code> declares a variable, a name that holds a value; <code>steps = steps + 1</code> changes it, <code>+</code> adding 1 to its value. Run the program with <b>Step</b>: the tab <b>Variables</b> opens and shows <code>steps</code> rising.",
  hint: "Count each step of the walk in the variable, then climb with a <code>repeat</code> of that count.",
  brings: { words: ["let", "=", "+"], commands: [["Variables", ""]], elements: [] },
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
turn_left()
repeat steps:
    forward()
`,
  notes: "The first variable, a count that a later loop uses: the walk to the wall of Loop until counts its steps, and the climb repeats as many, a <code>repeat</code> with a name rather than a number. The corridor goes on above the square, so a <code>while</code> overshoots it, and climbs in a shaft one cell wide, so a staircase bumps at its first step: only the count stops the robot on the square (an L corridor since the review of 2026-11-29, the open room before it letting a staircase pass without a variable). The smallest step to the new words, in eight lines. It brings the tab <b>Variables</b>, which opens by itself when <b>Step</b> pauses the program: the count seen rising (the commands of the screen spread where each becomes useful, decided by the owner on 2026-11-29). <code>print</code> left to the next level, whose goal reads it: three new words here and the tab <b>Variables</b>.",
});

// print, which As high as far brought beside let and no solution used before the end of Functions
// (the review of 2026-11-29), in a level of its own whose goal reads the console (chosen by the
// owner on 2026-11-29).
LEVELS.push({
  chapter: "remember",
  name: "how-long-is-the-hall",
  title: "How long is the hall?",
  goal: "Walk to the wall, then print how many steps the robot took: the wall is at a different distance on each map. <code>print(steps)</code> writes the value of <code>steps</code> to the console.",
  hint: "The count of As high as far, then a <code>print</code> rather than a climb.",
  brings: { words: ["print()"], commands: [], elements: [] },
  starting_code: `
# Print the length of the hall, on every map
`,
  maps: [6, 11, 8].map(far => ({
    terrain: [...Array(3)].map(() => [...Array(16)].map((_, x) => x <= far ? "." : "#").join("")).join("\n"),
    robot: { at: [0, 1], facing: "east" },
    goals: { robot_at: [far, 1], last_printed: `${far}` },
  })),
  solution: `
let steps = 0
while front_is_clear():
    forward()
    steps = steps + 1
print(steps)
`,
  notes: "<code>print</code> in a level of its own, the review of 2026-11-29 having found it brought by As high as far and used by no solution before the end of Functions: the count of the level before, written to the console rather than climbed, and the goal of the console, met first in five lines. A number typed by hand passes one map at most, the three walls at three distances. The step after As high as far is one word, and the robot shows nothing new: the console does. Chosen by the owner on 2026-11-29 over <code>print</code> as a tool at Copy the length, which no goal read, over <code>print</code> brought by The center, measured, with the goal of the console at once in a large level, and over As high as far as drawn.",
});

// A short program to fix, in Remember (one of three places, the tabs of the page).
if (chosen.fix === "remember") LEVELS.push({
  chapter: "remember",
  open: true,
  name: "two-mistakes",
  title: "Two mistakes",
  goal: "This program of As high as far has two mistakes: fix them, on every map. The editor underlines the first one before the run: hold the mouse over it to read its message. Only the run shows the second one: watch where the robot stops.",
  hint: "Count by hand on map 1: what does the count hold before the robot's first step?",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Two mistakes: the editor underlines one, the run shows the other
let steps = 1
while front_is_clear():
    forward()
    steps = stpes + 1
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
let steps = 0
while front_is_clear():
    forward()
    steps = steps + 1
turn_left()
repeat steps:
    forward()
`,
  notes: "A short program to fix, the code being the task: As high as far, which the learner wrote two levels before, with a variable mistyped, which the editor underlines (reading a name that is no variable, the error that catches the typos), and a count that starts at 1, which runs without error and stops the robot one cell above the square, the goal not met. The two errors that variables bring, before Copy the length. Its weakness: the program is known, so the learner may write it again rather than read it.",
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

// The items after Carry (the review of 2026-11-29): a carry measured, here, and a delivery function
// in Functions, both kept by the owner on 2026-11-29.

// A hall of three rows, its middle row the robot's.
const itemHall = width => { const row = ".".repeat(width); return [row, row, row].join("\n"); };

LEVELS.push({
  chapter: "remember",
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
  notes: "<code>pick_up()</code> and <code>drop()</code> back in Remember: One delivery measured, the variable carrying a distance from the walk to the carry, as Copy the length carries it from a hall to a row. The slot never against a wall, so that only the count finds it. Remember gets a fourth level, which the review of 2026-11-29 found short. Its weakness: Copy the length again with an item, the step between them the words of Carry. Kept by the owner on 2026-11-29, with Deliveries in Functions, over the items counted, which the robot walked over without picking one up.",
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

// A spiral from its middle, facing east, a side of each length given and a turn to the right after
// it, then a wall where its next side would start; the map is as large as the spiral and its wall.
function spiralOf(lengths) {
  const steps = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const path = [[0, 0]];
  let [x, y] = [0, 0];
  lengths.forEach((length, side) => {
    const [dx, dy] = steps[side % 4];
    for (let step = 0; step < length; step++) path.push([x += dx, y += dy]);
  });
  const [dx, dy] = steps[lengths.length % 4];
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

// A spiral of `sides` sides, each one cell longer than the one before.
const growingSpiral = sides => spiralOf([...Array(sides)].map((_, index) => index + 1));

// The growing spiral, drawn here first, moved to Challenges on 2026-11-28, and back at the end of
// this chapter (chosen by the owner on 2026-11-29, after the review), a tighter spiral in Challenges.
LEVELS.push({
  chapter: "remember",
  name: "the-growing-spiral",
  title: "The growing spiral",
  goal: "Paint the yellow spiral, each side one cell longer than the one before, until the robot faces the wall. The spiral has a different size on each map.",
  hint: "Each round of the loop: a side of as many cells as a variable says, a turn to the right, and one more cell for the next side.",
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
  notes: "A variable that changes at each round and counts the inner loop, in a <code>while</code>. Three spirals of 5, 9 and 7 sides, each stopping where a wall faces the robot after its last turn: on one map, a program that wrote each side by hand passed without a variable (seen by the owner). Back at the end of Remember, the proposal of the review of 2026-11-29: moved to Challenges on 2026-11-28 when it followed one level of variables only, it now comes after four, and each of its pieces is known, a variable raised in a loop, a <code>repeat</code> of a variable's count, a <code>while</code> to the wall. One idea is new: a variable that sets the length of the next side. The finale of Remember, a drawing rather than a count, and a variable that no program written by hand replaces. Chosen by the owner on 2026-11-29, The tight spiral taking its place in Challenges, before the snail.",
});
