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

// Level 24, three more deliveries to compare (the tabs of the page).

// A hall along the bottom row and, where the item lies, a side corridor up to the slot.
function sideCorridor({ item, slot }, width = 10, height = 5) {
  const rows = [];
  for (let y = 0; y < height; y++) {
    rows.push([...Array(width)].map((_, x) => (y === height - 1 || (x === item && y >= slot)) ? "." : "#").join(""));
  }
  return rows.join("\n");
}

const DELIVERIES = {
  side: {
    name: "the-side-corridor",
    title: "The side corridor",
    goal: "The item lies where a side corridor opens on the left, never at the same place: pick it up and drop it in the slot at the end of the side corridor.",
    hint: "The program of One delivery, with a turn after the item.",
    task: "# Bring the item up the side corridor, on every map",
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
    notes: "The owner's idea (2026-11-28): the first delivery on several maps, so that a <code>while</code> brings the robot to the item and another one to the slot. One delivery again with one change, a turn after the item, the side corridor never the same length: the repetition that settles the new words, before <code>is_carrying()</code>.",
  },
  path: {
    name: "carry-it-along",
    title: "Carry it along",
    goal: "An item lies at the start of the red path: carry it along the path to the slot at its end, the path different on each map.",
    hint: "Step onto the item and pick it up, follow the path with your loop of The whole red path, then drop the item.",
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
    notes: "The loop of level 21 again, without the eraser, between the new words: the learner reuses a program they wrote, the habit that the chapter Functions makes a word of. A long but known program, on the paths of level 13. The path is not erased: the robot never looks behind it. The item lies on the second cell of the path, the robot covering the cell it stands on.",
  },
  back: {
    name: "bring-it-back",
    title: "Bring it back",
    goal: "The item went too far, never at the same place: fetch it and bring it back to the slot by the wall behind the robot.",
    hint: "Two turns make a half-turn.",
    task: "# Bring the item back to the slot, on every map",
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
  },
};
const delivery = () => DELIVERIES[chosen.delivery];

LEVELS.push({
  chapter: "carry",
  get name() { return delivery().name; },
  get title() { return delivery().title; },
  get goal() { return delivery().goal; },
  get hint() { return delivery().hint; },
  brings: { words: [], commands: [], elements: [] },
  get starting_code() { return `\n${delivery().task}\n`; },
  get maps() { return delivery().maps; },
  get solution() { return delivery().solution; },
  get notes() { return delivery().notes; },
});
