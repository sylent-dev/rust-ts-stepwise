// Chapter Carry: pick_up(), drop(), is_carrying(), the item sensors. The item and its slot appear
// on the map for the first time; the loops of Loop until bring the robot where they lie.

// The halls of One delivery: where the item lies, and the slot against the wall at the end.
const DELIVERY_HALLS = [
  { terrain: "................", item: 5, slot: 15 },
  { terrain: ".........#######", item: 2, slot: 8 },
  { terrain: "..............##", item: 11, slot: 13 },
];

LEVELS.push({
  chapter: "carry",
  name: "one-delivery",
  title: "One delivery",
  goal: "An item lies in the hall, never at the same place: pick it up, then drop it in the slot by the wall. <code>pick_up()</code> picks up the item of the robot's cell, <code>drop()</code> drops the item it carries, and <code>item_here()</code> is true when the cell of the robot holds an item.",
  hint: "Walk as long as there is no item here, then pick it up. Walk to the wall, then drop it.",
  brings: { words: ["pick_up()", "drop()", "item_here()"], commands: [], elements: ["item", "slot"] },
  starting_code: `
# Bring the item to the slot by the wall, on every map
`,
  maps: DELIVERY_HALLS.map(({ terrain, item, slot }) => ({
    terrain: [terrain, terrain, terrain].join("\n"),
    robot: { at: [0, 1], facing: "east" },
    items: [[item, 1]],
    goals: { items_at: [[slot, 1]] },
  })),
  solution: `
while not item_here():
    forward()
pick_up()
while front_is_clear():
    forward()
drop()
`,
  notes: "The first item and the first slot, new on the map and in the legend; the first level of the chapter, chosen by the owner on 2026-11-28 over <code>pick_up()</code> and <code>drop()</code> alone on one map, a step back after Loop until. The <code>while</code> of Loop until and the <code>not</code> of Combine bring the robot to the item wherever it lies: the mix around the new words. Three new words, simple ones: an action, its opposite and a sensor. On the way, the first errors of the items: <code>pick_up()</code> on a cell without an item stops the program, and a <code>drop()</code> too early leaves the slot empty, the goal not met.",
});

// Three more deliveries, each kept as a level (chosen by the owner on 2026-11-28), from the closest
// to One delivery to the longest: up a side corridor, back behind the robot, along the red path.

// The levels after One delivery, near copies of it, a step of one line each (the review of
// 2026-11-29). Three ideas for the side corridor (the tabs of the page): on either side, as drawn
// first, or left out for Bring it back alone.

// A hall across the middle row and, where the item lies, a side corridor up or down to the slot.
function corridorEitherSide({ item, slot }, width = 10, height = 9, hall = 4) {
  const [top, bottom] = slot < hall ? [slot, hall] : [hall, slot];
  return [...Array(height)].map((_, y) => [...Array(width)].map((_, x) =>
    y === hall || (x === item && y >= top && y <= bottom) ? "." : "#").join("")).join("\n");
}

const SIDE_CORRIDORS = {
  either: {
    goal: "The item lies where a side corridor opens, on the left or on the right, never at the same place: pick it up and drop it in the slot at the end of the side corridor.",
    hint: "The program of One delivery, with a turn after the item: which one, the walls say.",
    maps: [{ item: 6, slot: 1 }, { item: 3, slot: 8 }, { item: 8, slot: 6 }].map(place => ({
      terrain: corridorEitherSide(place),
      robot: { at: [0, 4], facing: "east" },
      items: [[place.item, 4]],
      goals: { items_at: [[place.item, place.slot]] },
    })),
    solution: `
while not item_here():
    forward()
pick_up()
if left_is_clear():
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
drop()
`,
    notes: "The owner's idea (2026-11-28) of the first delivery on several maps, the side corridor now opening on the left on map 1 and on the right on maps 2 and 3: after the item, an <code>if</code> of Decide on a sensor of Combine, <code>left_is_clear()</code>, chooses the turn. The new words of One delivery again, mixed with a known idea rather than with one line more: a learner who copies One delivery and adds a <code>turn_left()</code> fails the maps on the right, and reads the map. The side corridor never the same length. Its weakness: the second level of a new chapter asks for two known ideas at once. The recommendation.",
  },
  copy: {
    goal: "The item lies where a side corridor opens on the left, never at the same place: pick it up and drop it in the slot at the end of the side corridor.",
    hint: "The program of One delivery, with a turn after the item.",
    maps: [{ item: 6, slot: 0 }, { item: 3, slot: 2 }, { item: 8, slot: 1 }].map(place => ({
      terrain: corridorEitherSide(place, 10, 5, 4),
      robot: { at: [0, 4], facing: "east" },
      items: [[place.item, 4]],
      goals: { items_at: [[place.item, place.slot]] },
    })),
    solution: `
while not item_here():
    forward()
pick_up()
turn_left()
while front_is_clear():
    forward()
drop()
`,
    notes: "As drawn first, the owner's idea (2026-11-28): the first delivery on several maps, so that a <code>while</code> brings the robot to the item and another one to the slot. One delivery again with one change, a turn after the item, the side corridor never the same length: the repetition that settles the new words. Its weakness, seen in the review of 2026-11-29: with Bring it back after it, two levels in a row whose step is one line, the program of One delivery copied and a line added.",
  },
};
const sideCorridor = () => SIDE_CORRIDORS[chosen.corridor];

if (chosen.corridor !== "drop") LEVELS.push({
  chapter: "carry",
  open: true,
  name: "the-side-corridor",
  title: "The side corridor",
  get goal() { return sideCorridor().goal; },
  get hint() { return sideCorridor().hint; },
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Bring the item to the end of the side corridor, on every map
`,
  get maps() { return sideCorridor().maps; },
  get solution() { return sideCorridor().solution; },
  get notes() { return sideCorridor().notes; },
});

LEVELS.push({
  chapter: "carry",
  open: true,
  name: "bring-it-back",
  title: "Bring it back",
  goal: "The item lies further down the hall, never at the same place: fetch it and bring it back to the slot by the wall behind the robot.",
  hint: "Two turns make a half-turn.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Bring the item back to the slot, on every map
`,
  maps: [8, 3, 13].map(item => ({
    terrain: `
      ................
      ................
      ................`,
    robot: { at: [1, 1], facing: "east" },
    items: [[item, 1]],
    goals: { items_at: [[0, 1]] },
  })),
  solution: `
while not item_here():
    forward()
pick_up()
turn_left()
turn_left()
while front_is_clear():
    forward()
drop()
`,
  get notes() {
    return "One delivery the other way: the robot fetches the item, makes a half-turn and comes back past its start to the slot behind it, which a learner tends to forget (the robot started one cell in front of it). The same words, a known move, a new place to stop." + (chosen.corridor === "drop"
      ? " Alone after One delivery, the proposal of the review of 2026-11-29: one level less, the half-turn and the slot behind the robot the most interesting trap of the two. Its weakness: the side corridor on several maps, the owner's idea, goes, against the repetition that the chapters welcome."
      : "");
  },
});

LEVELS.push({
  chapter: "carry",
  name: "carry-it-along",
  title: "Carry it along",
  goal: "An item lies at the start of the red path: carry it along the path to the slot at its end, the path different on each map.",
  hint: "Step onto the item and pick it up, follow the path with your loop of The whole red path, then drop the item.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Carry the item along the red path to the slot, on every map
`,
  maps: RED_PATHS.map(path => ({
    terrain: `
      .......
      .......
      .......
      .......
      .......`,
    robot: { at: path[0], facing: "east" },
    items: [path[1]],
    paints: [{ color: "red", path }],
    goals: { items_at: [path.at(-1)] },
  })),
  solution: `
forward()
pick_up()
while true:
    if front_is(red):
        forward()
    else if left_is(red):
        turn_left()
        forward()
    else if right_is(red):
        turn_right()
        forward()
    else:
        break
drop()
`,
  notes: "The loop of level 22 again, without the eraser, between the new words: the learner reuses a program they wrote, the habit that the chapter Functions makes a word of. A long but known program, on the paths of level 14. The path is not erased: the robot never looks behind it. The item lies on the second cell of the path, the robot covering the cell it stands on.",
});

// Two levels of is_carrying() (chosen by the owner on 2026-11-28, join the queue and its
// item_in_front() set aside): the robot that may carry an item already, then the conveyor belt.

// A hall of three rows, its middle row the robot's, closed by a wall from `wall` on when given.
const carryHall = (width, wall) => {
  const row = [...Array(width)].map((_, x) => (wall !== undefined && x >= wall) ? "#" : ".").join("");
  return [row, row, row].join("\n");
};

LEVELS.push({
  chapter: "carry",
  name: "ready-or-not",
  title: "Ready or not",
  goal: "On one map the robot already carries an item, on the others it must fetch one in the hall: drop an item in the slot by the wall, on every map. The robot carries one item at a time: carrying one, it walks past the others. <code>is_carrying()</code> is true when the robot carries an item.",
  hint: "Fetch an item only when the robot carries none, then go on as in One delivery.",
  brings: { words: ["is_carrying()"], commands: [], elements: [] },
  starting_code: `
# Drop an item in the slot by the wall, on every map
`,
  maps: [
    { carrying: true, item: 6, slot: 15 },
    { item: 6, wall: 12, slot: 11 },
    { item: 10, wall: 14, slot: 13 },
  ].map(({ carrying = false, item, wall, slot }) => ({
    terrain: carryHall(16, wall),
    robot: { at: [0, 1], facing: "east", carrying },
    items: item === undefined ? [] : [[item, 1]],
    goals: { items_at: [[slot, 1]] },
  })),
  solution: `
if not is_carrying():
    while not item_here():
        forward()
    pick_up()
while front_is_clear():
    forward()
drop()
`,
  notes: "The program of One delivery, its first half put under an <code>if</code>: the robot reads what it carries as it reads the map. Without the sensor, the map where it already carries an item fails: another item lies in its hall, and a program that picks up every item it meets picks up while the robot carries, an error (that item added after the review of 2026-11-29, which found such a program passing). The smallest step to the new word, a mix of Decide and of the deliveries.",
});

LEVELS.push({
  chapter: "carry",
  name: "the-conveyor-belt",
  title: "The conveyor belt",
  goal: "Move every item one cell to the right, into the slot beside it, then stop on the square at the end of the hall. The items lie at different places on each map.",
  hint: "One loop along the hall: drop when the robot carries an item, pick up when it stands on one, then a step forward.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Move every item one cell to the right, on every map
`,
  maps: [[2, 5, 9], [1, 3, 7, 10], [4, 11]].map(items => ({
    terrain: carryHall(14),
    robot: { at: [0, 1], facing: "east" },
    items: items.map(x => [x, 1]),
    goals: { items_at: items.map(x => [x + 1, 1]), robot_at: [13, 1] },
  })),
  solution: `
while front_is_clear():
    if is_carrying():
        drop()
    else if item_here():
        pick_up()
    forward()
`,
  notes: "The last level of Carry: one loop that does two things, picking up and dropping, and what the robot carries can say which: its first memory, before the variables of Remember. Its trap, met on the way: picking up, stepping and dropping in one round leaves the item under the robot, which picks it up again at the next round and carries it to the wall. A second step after the drop avoids it, and passes without <code>is_carrying()</code>: the robot's memory is one way here, not the only one (seen in the review of 2026-11-29). The items never side by side, with a free cell between them, so that a drop always finds an empty cell. The square at the end of the hall (asked by the owner on 2026-11-28) shows where the belt ends: the robot runs it whole, and a program that stops after the last item does not pass.",
});
