// Chapter Carry: pick_up(), drop(), is_carrying(), the item sensors. The item and its slot appear
// on the map for the first time; the loops of Loop until bring the robot where they lie.

// Level 23, three first deliveries to compare (the tabs of the page).

// The halls of One delivery: where the item lies, and the slot against the wall at the end.
const DELIVERY_HALLS = [
  { terrain: "................", item: 5, slot: 15 },
  { terrain: ".........#######", item: 2, slot: 8 },
  { terrain: "..............##", item: 11, slot: 13 },
];

const FIRST_DELIVERIES = {
  hall: {
    name: "one-delivery",
    title: "One delivery",
    goal: "An item lies in the hall, never at the same place: pick it up, then drop it in the slot by the wall. <code>pick_up()</code> picks up the item of the robot's cell, <code>drop()</code> drops the item it carries, and <code>item_here()</code> is true when the cell of the robot holds an item.",
    hint: "Walk as long as there is no item here, then pick it up. Walk to the wall, then drop it.",
    words: ["pick_up()", "drop()", "item_here()"],
    task: "# Bring the item to the slot by the wall, on every map",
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
    notes: "The first item and the first slot, new on the map and in the legend. The <code>while</code> of Loop until and the <code>not</code> of Combine bring the robot to the item wherever it lies: the mix around the new words. Three new words, simple ones: an action, its opposite and a sensor. On the way, the first errors of the items: <code>pick_up()</code> on a cell without an item stops the program, and a <code>drop()</code> too early leaves the slot empty, the goal not met.",
  },
  first: {
    name: "first-delivery",
    title: "First delivery",
    goal: "Pick up the item and drop it in the slot. <code>pick_up()</code> picks up the item of the robot's cell, and <code>drop()</code> drops the item it carries on its cell.",
    hint: "The robot stands on the item to pick it up, and on the slot to drop it.",
    words: ["pick_up()", "drop()"],
    task: "# Bring the item to the slot",
    maps: [{
      terrain: `
        .......
        .......
        .......`,
      robot: { at: [0, 2], facing: "east" },
      items: [[3, 2]],
      goals: { items_at: [[3, 0]] },
    }],
    solution: `
repeat 3:
    forward()
pick_up()
turn_left()
forward()
forward()
drop()
`,
    notes: "<code>pick_up()</code> and <code>drop()</code> alone, on one map and without a sensor: the smallest step, as the first level of First steps, the sensors of the items left to the next level. No mix: after the levels of Loop until, the learner may find it slow.",
  },
  path: {
    name: "carry-it-along",
    title: "Carry it along",
    goal: "An item lies at the start of the red path: carry it along the path to the slot at its end, the path different on each map. <code>pick_up()</code> picks up the item of the robot's cell, and <code>drop()</code> drops the item it carries.",
    hint: "Step onto the item and pick it up, follow the path with your loop of The whole red path, then drop the item.",
    words: ["pick_up()", "drop()"],
    task: "# Carry the item along the red path to the slot, on every map",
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
    notes: "The loop of level 21 again, without the eraser, between two new lines: the learner reuses a program they wrote, the habit that the chapter Functions makes a word of. Two new words in a long but known program, on the paths of level 13. The path is not erased: the robot never looks behind it. The item lies on the second cell of the path, the robot covering the cell it stands on.",
  },
};
const firstDelivery = () => FIRST_DELIVERIES[chosen.carry];

LEVELS.push({
  chapter: "carry",
  get name() { return firstDelivery().name; },
  get title() { return firstDelivery().title; },
  get goal() { return firstDelivery().goal; },
  get hint() { return firstDelivery().hint; },
  get brings() { return { words: firstDelivery().words, commands: [], elements: ["item", "slot"] }; },
  get starting_code() { return `\n${firstDelivery().task}\n`; },
  get maps() { return firstDelivery().maps; },
  get solution() { return firstDelivery().solution; },
  get notes() { return firstDelivery().notes; },
});
