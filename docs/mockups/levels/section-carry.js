// Chapter Special delivery (Carry until the names round of 2026-11-29, which named its levels):
// pick_up(), drop(), is_carrying(), the item sensors. The item and its slot appear on the map for
// the first time; the loops of Keep going bring the robot where they lie.

// The halls of First delivery: where the item lies, and the slot against the wall at the end.
const DELIVERY_HALLS = [
  { terrain: "................", item: 5, slot: 15 },
  { terrain: ".........#######", item: 2, slot: 8 },
  { terrain: "..............##", item: 11, slot: 13 },
];

LEVELS.push({
  chapter: "carry",
  name: "first-delivery",
  title: "First delivery",
  title_fr: "Première livraison",
  goal: "An item lies in the hall, never at the same place: pick it up, then drop it in the slot by the wall. <code>pick_up()</code> picks up the item of the robot's cell, <code>drop()</code> drops the item it carries, and <code>item_here()</code> is true when the cell of the robot holds an item.",
  hint: "The item is never at the same place: what can the robot ask at each step to know that it stands on it?",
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
  notes: "The first item and the first slot, new on the map and in the legend; the first level of the chapter, chosen by the owner on 2026-11-28 over <code>pick_up()</code> and <code>drop()</code> alone on one map, a step back after Keep going. The <code>while</code> of Keep going and a <code>not</code> bring the robot to the item wherever it lies: the mix around the new words. Three new words, simple ones: an action, its opposite and a sensor. On the way, the first errors of the items: <code>pick_up()</code> on a cell without an item stops the program, and a <code>drop()</code> too early leaves the slot empty, the goal not met.",
});

// Three more deliveries, each kept as a level (chosen by the owner on 2026-11-28), from the closest
// to First delivery to the longest: up a side corridor, back behind the robot, along the red path.

// A hall across the middle row and, where the item lies, a side corridor up or down to the slot.
function corridorEitherSide({ item, slot }, width = 10, height = 9, hall = 4) {
  const [top, bottom] = slot < hall ? [slot, hall] : [hall, slot];
  return [...Array(height)].map((_, y) => [...Array(width)].map((_, x) =>
    y === hall || (x === item && y >= top && y <= bottom) ? "." : "#").join("")).join("\n");
}

LEVELS.push({
  chapter: "carry",
  name: "which-side",
  title: "Which side?",
  title_fr: "De quel côté\u00a0?",
  goal: "The item lies where a side corridor opens, on the left or on the right, never at the same place: pick it up and drop it in the slot at the end of the side corridor.",
  hint: "Look at the walls around the item on each map: what tells the robot which way to turn?",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Bring the item to the end of the side corridor, on every map
`,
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
  notes: "The owner's idea (2026-11-28) of the first delivery on several maps, the side corridor opening on the left on map 1 and on the right on maps 2 and 3: after the item, an <code>if</code> of Look and decide on a sensor of Blue doors, <code>left_is_clear()</code>, chooses the turn. The new words of First delivery again, mixed with a known idea rather than with one line more: a learner who copies First delivery and adds a <code>turn_left()</code> fails the maps on the right, and reads the map. The side corridor never the same length. Chosen by the owner on 2026-11-29 over the level as drawn first, a turn to the left only, which made it and the next level, Fetch!, two levels in a row whose step was one line (the review of 2026-11-29), and over keeping Fetch! alone.",
});

LEVELS.push({
  chapter: "carry",
  name: "fetch",
  title: "Fetch!",
  title_fr: "Va chercher\u00a0!",
  goal: "The item lies further down the hall, never at the same place: fetch it and bring it back to the slot by the wall behind the robot.",
  hint: "The robot has no half-turn: how can it face the slot behind it, with the turns it knows?",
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
  notes: "First delivery the other way: the robot fetches the item, makes a half-turn and comes back past its start to the slot behind it, which a learner tends to forget (the robot started one cell in front of it). The same words, a known move, a new place to stop.",
});

LEVELS.push({
  chapter: "carry",
  name: "take-the-red-path",
  title: "Take the red path",
  title_fr: "Suis le rouge",
  goal: "An item lies at the start of the red path: carry it along the path to the slot at its end, the path different on each map.",
  hint: "The robot already follows any path with your loop of No red left, again: what must it do before that loop, and after it?",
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
  notes: "The loop that erased the red path of any length, back without the eraser, between the new words: the learner reuses a program they wrote, the habit that the chapter Teach the robot makes a word of. A long but known program, on the paths of No red left. The path is not erased: the robot never looks behind it. The item lies on the second cell of the path, the robot covering the cell it stands on.",
});

// Two levels of is_carrying() (chosen by the owner on 2026-11-28, join the queue and its
// item_in_front() set aside): the robot that may carry an item already, then the items moved one
// cell each.

// A hall of three rows, its middle row the robot's, closed by a wall from `wall` on when given.
const carryHall = (width, wall) => {
  const row = [...Array(width)].map((_, x) => (wall !== undefined && x >= wall) ? "#" : ".").join("");
  return [row, row, row].join("\n");
};

LEVELS.push({
  chapter: "carry",
  name: "empty-or-full",
  title: "Empty or full?",
  title_fr: "Vide ou plein\u00a0?",
  goal: "On one map the robot already carries an item, on the others it must fetch one in the hall: drop an item in the slot by the wall, on every map. The robot carries one item at a time: carrying one, it walks past the others. <code>is_carrying()</code> is true when the robot carries an item.",
  hint: "On the map where the robot already carries an item, which part of your program of First delivery should it skip?",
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
  notes: "The program of First delivery, its first half put under an <code>if</code>: the robot reads what it carries as it reads the map. Without the sensor, the map where it already carries an item fails: another item lies in its hall, and a program that picks up every item it meets picks up while the robot carries, an error (that item added after the review of 2026-11-29, which found such a program passing). The smallest step to the new word, a mix of Look and decide and of the deliveries.",
});

LEVELS.push({
  chapter: "carry",
  name: "everything-in-its-place",
  title: "Everything in its place",
  title_fr: "Chaque chose à sa place",
  goal: "Move every item one cell to the right, into the slot beside it, then stop on the square at the end of the hall. The items lie at different places on each map.",
  hint: "On each cell, how can the robot know whether to pick up or to drop?",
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
  notes: "The last level of the chapter: one loop that does two things, picking up and dropping, and what the robot carries can say which: its first memory, before the variables of Count and remember. Its trap, met on the way: picking up, stepping and dropping in one round leaves the item under the robot, which picks it up again at the next round and carries it to the wall. A second step after the drop avoids it, and passes without <code>is_carrying()</code>: the robot's memory is one way here, not the only one (seen in the review of 2026-11-29). The items never side by side, with a free cell between them, so that a drop always finds an empty cell. The square at the end of the hall (asked by the owner on 2026-11-28) shows where the belt ends: the robot runs it whole, and a program that stops after the last item does not pass.",
});
