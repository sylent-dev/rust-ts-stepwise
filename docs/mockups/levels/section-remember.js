// Chapter Count and remember (Remember until the names round of 2026-11-29, which named its
// levels): let, changing a variable, print, then the comparisons. A variable earns its place on
// the map, a count that a later loop uses, or in the console, which one goal reads (Tell me how
// far). Six levels: a count climbed, printed, copied, carried, compared, then the spiral that grows
// (back here from Challenges, chosen by the owner on 2026-11-29).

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
  title_fr: "Aussi haut que loin",
  goal: "Walk to the wall, then climb as many cells as the robot walked, to the square. The wall is at a different distance on each map. <code>let steps = 0</code> declares a variable, a name that holds a value; <code>steps = steps + 1</code> changes it, <code>+</code> adding 1 to its value. Run the program with <b>Step</b>: the tab <b>Variables</b> opens and shows <code>steps</code> rising.",
  hint: "Until now, <code>repeat</code> took a number written by hand: which count does the robot hold when it reaches the wall?",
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
  notes: "The first variable, a count that a later loop uses: the walk to the wall of Keep going counts its steps, and the climb repeats as many, a <code>repeat</code> with a name rather than a number. The corridor goes on above the square, so a <code>while</code> overshoots it, and climbs in a shaft one cell wide, so a staircase bumps at its first step: only the count stops the robot on the square (an L corridor since the review of 2026-11-29, the open room before it letting a staircase pass without a variable). The smallest step to the new words, in eight lines. It brings the tab <b>Variables</b>, which opens by itself when <b>Step</b> pauses the program: the count seen rising (the commands of the screen spread where each becomes useful, decided by the owner on 2026-11-29). <code>print</code> left to the next level, whose goal reads it: three new words here and the tab <b>Variables</b>.",
});

// print, which As high as far brought beside let and no solution used before the end of
// Teach the robot (the review of 2026-11-29), in a level of its own whose goal reads the console
// (chosen by the owner on 2026-11-29).
LEVELS.push({
  chapter: "remember",
  name: "tell-me-how-far",
  title: "Tell me how far",
  title_fr: "C'est encore loin\u00a0?",
  goal: "Walk to the wall, then print how many steps the robot took: the wall is at a different distance on each map. <code>print(steps)</code> writes the value of <code>steps</code> to the console.",
  hint: "Which number does the <b>Console</b> show after the run, and how many steps did the robot take on the map?",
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
  notes: "<code>print</code> in a level of its own, the review of 2026-11-29 having found it brought by As high as far and used by no solution before the end of Teach the robot: the count of the level before, written to the console rather than climbed, and the goal of the console, met first in five lines. A number typed by hand passes one map at most, the three walls at three distances. The step after As high as far is one word, and the robot shows nothing new: the console does. Chosen by the owner on 2026-11-29 over <code>print</code> as a tool at Copy and paste, which no goal read, over <code>print</code> brought by the last level of Teach the robot, with the goal of the console at once in a large level, and over As high as far as drawn.",
});

LEVELS.push({
  chapter: "remember",
  name: "copy-and-paste",
  title: "Copy and paste",
  title_fr: "Copier-coller",
  goal: "Measure the upper hall, then paint a blue line of the same length on the lower row, starting under the passage. The hall has a different length on each map.",
  hint: "Look at the cells that the map flags after the run: does your line start under the passage, and is it as long as the hall above?",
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
  notes: "A measure copied: the variable carries the length of one hall to a row that has no wall to stop the brush, a mix of Keep going, of Colors and of the new words. The line has as many cells as the hall, the cell of the passage included. As high as far again, with the brush and a walk down the passage.",
});

// The items after Special delivery (the review of 2026-11-29): a carry measured, here, and a
// delivery function in Teach the robot, both kept by the owner on 2026-11-29.

// A hall of three rows, its middle row the robot's.
const itemHall = width => { const row = ".".repeat(width); return [row, row, row].join("\n"); };

LEVELS.push({
  chapter: "remember",
  name: "just-as-far",
  title: "Just as far",
  title_fr: "Autant de pas",
  goal: "An item lies in the hall, never at the same place: pick it up and carry it as many cells further as the robot walked to reach it, to the slot.",
  hint: "Press <b>Step</b> and watch your count in <b>Variables</b> when the robot picks up the item: is it the number of cells it walked?",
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
  notes: "<code>pick_up()</code> and <code>drop()</code> back in this chapter: First delivery measured, the variable carrying a distance from the walk to the carry, as Copy and paste carries it from a hall to a row. The slot never against a wall, so that only the count finds it. The chapter gets a fourth level, which the review of 2026-11-29 found short. Its weakness: Copy and paste again with an item, the step between them the words of Special delivery. Kept by the owner on 2026-11-29, with Delivery day in Teach the robot, over the items counted, which the robot walked over without picking one up.",
});

// The first comparison: no level had brought one, though the example of the language in specs.md
// counts its sides with one (seen on 2026-11-28). Door number three, chosen by the owner the same
// day over the majority of two colors; the stripes went to the chapter Do the math, with the
// remainder.

// The rooms of Blue doors again, longer: the doors, and the walls that come from one side only.
function doorRooms(width, doors, fromTop, fromBottom) {
  const side = walls => [...Array(width)].map((_, x) => doors.includes(x) || walls.includes(x) ? "#" : ".").join("");
  return [side(fromTop), side(fromTop), ".".repeat(width), side(fromBottom), side(fromBottom)].join("\n");
}

LEVELS.push({
  chapter: "remember",
  name: "door-number-three",
  title: "Door number three",
  title_fr: "La troisième porte",
  goal: "Stop on the third door, never at the same place. <code>&lt;</code> compares two numbers: <code>doors &lt; 3</code> is true while <code>doors</code> is less than 3.",
  hint: "Press <b>Step</b> and watch <code>doors</code> in <b>Variables</b>: does it go up at each door, and only there?",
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
  notes: "The blue doors come back, counted: the condition of the <code>while</code> reads a variable rather than a sensor, the first comparison, <code>&lt;</code>, the one of the example of the language (<code>while sides &lt; 4</code>). More doors after the third, so a walk to the wall fails; the walls that stop half way still catch a program that reads one sensor. <code>==</code> and a <code>break</code> pass too.",
});

// The door band of Door number three, then a shaft down its last column to the bottom of the map.
function doorShaft(width, doors, fromTop, fromBottom, height = 9) {
  const band = doorRooms(width, doors, fromTop, fromBottom).split("\n");
  const shaft = [...Array(height - band.length)].map(() => "#".repeat(width - 1) + ".");
  return [...band, ...shaft].join("\n");
}

// A variable to fix (step 24e1, decided on 2026-12-05: a level of debugging, so that the basics
// count 60 levels), chosen by the owner on 2026-12-05.
LEVELS.push({
  chapter: "remember",
  name: "off-by-one",
  title: "Off by one",
  title_fr: "Un de trop",
  goal: "This program counts the doors of the hall, then goes down the corridor at its end, as many cells as it counted, to the square. It has two mistakes: fix them, on every map. The editor underlines the first one before the run: hold the mouse over it to read its message. Only the run shows the second one: watch where the robot stops.",
  hint: "Press <b>Step</b> until <code>doors</code> shows in <b>Variables</b>: how many doors has the robot gone through by then?",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Two mistakes: the editor underlines one, the run shows the other
let doors = 1
while front_is_clear():
    forward()
    if not left_is_clear() and not right_is_clear():
        doors = dors + 1
turn_right()
repeat doors:
    forward()
`,
  maps: [
    { doors: [2, 6, 10], fromTop: [8], fromBottom: [4] },
    { doors: [1, 4, 7, 9, 12], fromTop: [], fromBottom: [10] },
    { doors: [3, 5, 8, 11], fromTop: [1], fromBottom: [7] },
  ].map(({ doors, fromTop, fromBottom }) => ({
    terrain: doorShaft(14, doors, fromTop, fromBottom),
    robot: { at: [0, 2], facing: "east" },
    goals: { robot_at: [13, 2 + doors.length] },
  })),
  solution: `
let doors = 0
while front_is_clear():
    forward()
    if not left_is_clear() and not right_is_clear():
        doors = doors + 1
turn_right()
repeat doors:
    forward()
`,
  notes: "The two mistakes set aside on 2026-11-29 for Bug hunt, a variable mistyped, which the editor underlines, and a count that starts at 1, which runs without error and stops the robot one cell under the square, in a program the learner has never written: the doors of Door number three counted to the end of the hall, then As high as far going down rather than up. Nine lines with a loop, a condition and a count used later, the longest program to read so far: the learner reads it rather than writes it again, and <b>Step</b> with <b>Variables</b> shows <code>doors</code> at 1 before the first door, the line to fix far above the place where the robot stops, as in Bug hunt. The corridor goes on under the square, so that a walk to the bottom goes past it; a wall on one side only catches a door counted by one sensor, the left one on maps 1 and 3, the right one on every map; and declaring the name mistyped, <code>let dors = 0</code>, keeps every count at 1. Keeping the count from 1 and walking <code>repeat doors - 1</code> passes too, once <code>-</code> is known. The title is the name that developers give this bug, kept on purpose though it is a phrase of the trade (decided by the owner on 2026-12-05), as Parameterized upgrade keeps a technical word. Its weakness: the typo is the kind of Bug hunt again, on a variable this time. Chosen by the owner on 2026-12-05 over As high as far, again, the variant as drawn on 2026-11-29, whose program the learner had written two levels before; over Every step counts, a <code>let</code> missing and the count raised out of its <code>if</code>, in the program of Door number three; and over The wild spiral, the side lengthened in the inner loop of Bigger and bigger, at the end of the chapter.",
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

// Bigger and bigger, drawn here first, moved to Challenges on 2026-11-28, and back at the end of
// this chapter (chosen by the owner on 2026-11-29, after the review), a tighter spiral in
// Challenges.
LEVELS.push({
  chapter: "remember",
  name: "bigger-and-bigger",
  title: "Bigger and bigger",
  title_fr: "De plus en plus grand",
  goal: "Paint the yellow spiral, each side one cell longer than the one before, until the robot faces the wall. The spiral has a different size on each map.",
  hint: "Which number changes from one side to the next, and where can the robot keep it?",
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
  notes: "A variable that changes at each round and counts the inner loop, in a <code>while</code>. Three spirals of 5, 9 and 7 sides, each stopping where a wall faces the robot after its last turn: on one map, a program that wrote each side by hand passed without a variable (seen by the owner). Back at the end of the chapter, the proposal of the review of 2026-11-29: moved to Challenges on 2026-11-28 when it followed one level of variables only, it now comes after four, and each of its pieces is known, a variable raised in a loop, a <code>repeat</code> of a variable's count, a <code>while</code> to the wall. One idea is new: a variable that sets the length of the next side. The finale of the chapter, a drawing rather than a count, and a variable that no program written by hand replaces. Chosen by the owner on 2026-11-29, Cinnamon roll taking its place in Challenges, before the snail.",
});

