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

// A hall along the bottom row and, where the item lies, a side corridor up to the slot.
function sideCorridor({ item, slot }, width = 10, height = 5) {
  const rows = [];
  for (let y = 0; y < height; y++) {
    rows.push([...Array(width)].map((_, x) => (y === height - 1 || (x === item && y >= slot)) ? "." : "#").join(""));
  }
  return rows.join("\n");
}

LEVELS.push({
  chapter: "carry",
  name: "the-side-corridor",
  title: "The side corridor",
  goal: "The item lies where a side corridor opens on the left, never at the same place: pick it up and drop it in the slot at the end of the side corridor.",
  hint: "The program of One delivery, with a turn after the item.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Bring the item up the side corridor, on every map
`,
  maps: [{ item: 6, slot: 0 }, { item: 3, slot: 2 }, { item: 8, slot: 1 }].map(place => ({
    terrain: sideCorridor(place),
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
  notes: "The owner's idea (2026-11-28): the first delivery on several maps, so that a <code>while</code> brings the robot to the item and another one to the slot. One delivery again with one change, a turn after the item, the side corridor never the same length: the repetition that settles the new words.",
});

LEVELS.push({
  chapter: "carry",
  name: "bring-it-back",
  title: "Bring it back",
  goal: "The item went too far, never at the same place: fetch it and bring it back to the slot by the wall behind the robot.",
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
  notes: "One delivery the other way: the robot fetches the item, makes a half-turn and comes back past its start to the slot behind it, which a learner tends to forget (the robot started one cell in front of it). The same words, a known move, a new place to stop.",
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
  notes: "The loop of level 21 again, without the eraser, between the new words: the learner reuses a program they wrote, the habit that the chapter Functions makes a word of. A long but known program, on the paths of level 13. The path is not erased: the robot never looks behind it. The item lies on the second cell of the path, the robot covering the cell it stands on.",
});

// Level 27, three ideas to compare (the tabs of the page) for the last sensors of the items:
// is_carrying() in two of them, item_in_front() in the third.

// A hall of three rows, its middle row the robot's, closed by a wall from `wall` on when given.
const carryHall = (width, wall) => {
  const row = [...Array(width)].map((_, x) => (wall !== undefined && x >= wall) ? "#" : ".").join("");
  return [row, row, row].join("\n");
};

const ITEM_SENSES = {
  ready: {
    name: "ready-or-not",
    title: "Ready or not",
    goal: "On some maps the robot already carries an item, on others it must fetch one in the hall: drop an item in the slot by the wall, on every map. <code>is_carrying()</code> is true when the robot carries an item.",
    hint: "Fetch an item only when the robot carries none, then go on as in One delivery.",
    words: ["is_carrying()"],
    task: "# Drop an item in the slot by the wall, on every map",
    maps: [
      { carrying: true, slot: 15 },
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
    notes: "The program of One delivery, its first half put under an <code>if</code>: the robot reads what it carries as it reads the map. Without the sensor, the map where it already carries an item fails, the robot walking to the wall in search of an item it holds, or picking up while it carries, an error. The smallest step to the new word, a mix of Decide and of the deliveries.",
  },
  conveyor: {
    name: "the-conveyor-belt",
    title: "The conveyor belt",
    goal: "Move every item one cell to the right, into the slot beside it, the items never the same, then stop on the square at the end of the hall. <code>is_carrying()</code> is true when the robot carries an item.",
    hint: "One loop along the hall: drop when the robot carries an item, pick up when it stands on one, then a step forward.",
    words: ["is_carrying()"],
    task: "# Move every item one cell to the right, on every map",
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
    notes: "One loop that does two things, picking up and dropping, and what the robot carries says which: its first memory, before the variables of Remember. Its trap, met on the way: picking up, stepping and dropping in one round leaves the item under the robot, which picks it up again at the next round and carries it to the wall. The items never side by side, with a free cell between them, so that a drop always finds an empty cell. The square at the end of the hall (asked by the owner on 2026-11-28) shows where the belt ends: the robot runs it whole, and a program that stops after the last item does not pass.",
  },
  queue: {
    name: "join-the-queue",
    title: "Join the queue",
    goal: "The robot carries an item: drop it at the end of the queue of items by the wall, the queue never as long, or by the wall when there is none. <code>item_in_front()</code> is true when the cell in front of the robot holds an item.",
    hint: "Walk as long as the cell in front is free and holds no item.",
    words: ["item_in_front()"],
    task: "# Drop the item at the end of the queue, on every map",
    maps: [
      { queue: [13, 14, 15], slot: 12 },
      { queue: [], wall: 10, slot: 9 },
      { queue: [6, 7], wall: 8, slot: 5 },
    ].map(({ queue, wall, slot }) => ({
      terrain: carryHall(16, wall),
      robot: { at: [0, 1], facing: "east", carrying: true },
      items: queue.map(x => [x, 1]),
      goals: { items_at: [[slot, 1]] },
    })),
    solution: `
while front_is_clear() and not item_in_front():
    forward()
drop()
`,
    notes: "Two reasons to stop in one condition, a wall or an item ahead, the <code>and not</code> of Combine: the first sensor of the items that looks ahead, as <code>front_is_clear()</code> does. Short and mixed; it brings <code>item_in_front()</code> rather than <code>is_carrying()</code>, which another level would bring.",
  },
};
const itemSense = () => ITEM_SENSES[chosen.carrying];

LEVELS.push({
  chapter: "carry",
  get name() { return itemSense().name; },
  get title() { return itemSense().title; },
  get goal() { return itemSense().goal; },
  get hint() { return itemSense().hint; },
  get brings() { return { words: itemSense().words, commands: [], elements: [] }; },
  get starting_code() { return `\n${itemSense().task}\n`; },
  get maps() { return itemSense().maps; },
  get solution() { return itemSense().solution; },
  get notes() { return itemSense().notes; },
});
