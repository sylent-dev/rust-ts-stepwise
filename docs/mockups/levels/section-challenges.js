// Chapter Challenges (its name kept in the names round of 2026-11-29): every idea mixed, in rules
// that work on any map. The bolder ideas found for break (asked by the owner on 2026-11-28, "en
// faisant monter la température"), kept for the end of the game, after Teach the robot: there they
// block no level, and a difficulty that Keep going would have made a gap too large comes at the end
// of this first draft (decided on 2026-11-28; more levels will follow, the owner, 2026-11-29). From
// the closest to what the learner knows to the boldest: the signs, the longer side (drawn for
// Do the math), the tight spiral (Bigger and bigger, tighter), the dots around a room and the
// dashes (moved from Do the math), the longest stripe (drawn for Do the math), the snail, the maze:
// the order kept once every chapter was drawn (decided on 2026-12-01, at step 24d).

// The cells that the snail paints, from the top left corner of its room, found by running its rule:
// walk to the wall or to the paint, turn right, and stop when a turn faces a wall or the paint.
function spiralPath(terrain, at) {
  const rows = terrain.trim().split("\n").map(row => row.trim());
  const steps = { east: [1, 0], south: [0, 1], west: [-1, 0], north: [0, -1] };
  const turns = ["east", "south", "west", "north"];
  const path = [at];
  const painted = new Set([`${at}`]);
  let [x, y] = at;
  let facing = "east";
  const open = () => {
    const [dx, dy] = steps[facing];
    return rows[y + dy]?.[x + dx] === "." && !painted.has(`${[x + dx, y + dy]}`);
  };
  for (;;) {
    while (open()) {
      x += steps[facing][0];
      y += steps[facing][1];
      path.push([x, y]);
      painted.add(`${[x, y]}`);
    }
    facing = turns[(turns.indexOf(facing) + 1) % 4];
    if (!open()) return path;
  }
}

const SNAIL_ROOMS = [
  {
    terrain: `
      #######
      #.....#
      #.....#
      #.....#
      #.....#
      #######`,
    at: [1, 1],
  },
  {
    terrain: `
      .........
      .........
      .........
      .........
      .........
      .........`,
    at: [0, 0],
  },
  {
    terrain: `
      ########
      ##...###
      ##...###
      ##...###
      ########`,
    at: [2, 1],
  },
];

// Mazes without a loop, drawn by a random walk that carves its corridors, each with its red door
// in the bottom right corner, at the end of a straight corridor: a hand on the wall on the right
// reaches it head on from the top left corner, and stops in front of it (checked by running the
// rule; a door on the right of a corner would be walked into).
const MAZES = [
  { stop: [7, 6], terrain: `
    ...#...#.
    ##.#.#.#.
    .#...#.#.
    .#####.#.
    ...#...#.
    .#.#.###.
    .#.......` },
  { stop: [9, 6], terrain: `
    ...#.......
    ##.#.#.###.
    .#.#.#.#...
    .#.###.#.##
    .#...#.#.#.
    .###.#.#.#.
    .......#...` },
  { stop: [12, 7], terrain: `
    .....#.......
    ####.#.#.####
    .....#.#.#...
    .#####.#.#.#.
    ...#.#.#...#.
    ##.#.#.#####.
    .#.#.....#...
    .#.#######.#.
    ...........#.` },
];

// The signs on the floor of Follow the signs, read in front of the robot: yellow turns it left,
// blue right, red stops it, before the sign, so that the square where it stops leaves the red in
// view. Map 3 holds a U-turn, two blue signs at a corner (chosen by the owner on 2026-12-01, over
// one on map 1 and a short map 2 with the red sign right behind the robot).
const SIGNS = [
  { at: [0, 5], stop: [8, 4], signs: [["yellow", [5, 5]], ["blue", [4, 0]], ["blue", [9, 1]], ["red", [8, 5]]] },
  { at: [0, 1], stop: [8, 4], signs: [["blue", [4, 1]], ["yellow", [3, 6]], ["yellow", [7, 5]], ["blue", [6, 1]], ["blue", [9, 2]], ["red", [8, 5]]] },
  { at: [0, 3], stop: [5, 1], signs: [["yellow", [8, 3]], ["yellow", [7, 0]], ["yellow", [4, 1]], ["blue", [5, 6]], ["blue", [4, 5]], ["red", [5, 0]]] },
];


LEVELS.push({
  chapter: "challenges",
  name: "follow-the-signs",
  title: "Follow the signs",
  title_fr: "Jeu de piste",
  goal: "Signs are painted on the floor, different on each map. When the cell in front of the robot holds a sign, yellow turns it to its left, blue to its right, and red stops it. Follow them to the red one.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Follow the signs to the red one, on every map
`,
  maps: SIGNS.map(({ at, stop, signs }) => ({
    terrain: `
      ..........
      ..........
      ..........
      ..........
      ..........
      ..........
      ..........`,
    robot: { at, facing: "east" },
    paints: signs.map(([color, cell]) => ({ color, path: [cell] })),
    goals: { robot_at: stop },
  })),
  solution: `
while true:
    if front_is(red):
        break
    else if front_is(yellow):
        turn_left()
    else if front_is(blue):
        turn_right()
    else:
        forward()
`,
  notes: "The floor is a program and the robot its interpreter: each color an instruction, red the end of the program, which <code>break</code> says as the first case of the round. The robot reads the sign in front and never steps on it, so the square where it stops leaves the red sign in view. A program of the learner that runs a program of paint, the idea of the whole game seen from inside. The route stays hidden until the run, and crosses itself on map 3. Bold: the learner reads the map as code, which a teacher can take further (draw your own signs). Map 3 holds a U-turn, two blue signs at the bottom of its column, the second in front of the robot as soon as it has turned: a turn and a step in the same round walk onto it and on to a wall, so that the one action of the hint is the rule of the goal (seen in the second code review of step 24d; chosen by the owner on 2026-12-01, over a U-turn on map 1, which made the gentlest map the longest, and a short map 2 with the red sign right behind the robot, which lost its long route). No hint: the challenges leave the learner alone, the basics known (decided by the owner on 2026-12-05). The hint drafted that day, not reviewed, kept for a version that would want it back: “Watch the robot on map 3, where two blue signs meet: after a turn, does your program look again before it steps?”.",
});

// The two levels drawn for the comparison of Do the math that it didn't keep, moved here by the
// owner on 2026-11-29: their thinking is a challenge's, however short their goal.

LEVELS.push({
  chapter: "challenges",
  name: "the-longer-side",
  title: "The longer side",
  title_fr: "Le côté le plus long",
  goal: "Go to the end of the longer side of the hall; when both sides are as long, come back to the cell where the robot started and paint it red. The robot stands at a different place on each map.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# The end of the longer side, or the start painted red if equal, on every map
`,
  maps: [[13, 4], [12, 8], [11, 5]].map(([length, at]) => {
    const [left, right] = [at, length - 1 - at];
    return {
      terrain: ".".repeat(length),
      robot: { at: [at, 0], facing: "west" },
      goals: left === right
        ? { robot_at: [at, 0], paints: [{ color: "red", path: [[at, 0]] }], nothing_else_painted: true }
        : { robot_at: [left > right ? 0 : length - 1, 0], nothing_else_painted: true },
    };
  }),
  solution: `
function walk_to_wall():
    let count = 0
    while front_is_clear():
        forward()
        count = count + 1
    return count

function turn_around():
    turn_left()
    turn_left()

function walk(steps):
    repeat steps:
        forward()

let left = walk_to_wall()
turn_around()
walk(left)
let right = walk_to_wall()
if left > right:
    turn_around()
    walk_to_wall()
else if left == right:
    turn_around()
    walk(right)
    start_painting(red)
    stop_painting()
`,
  notes: "Two measures of Keep going with the way back of Copy and paste between them, then the comparison of two lengths that the robot walks. Drawn for the comparison of Do the math, where <code>&gt;=</code> passed, sixteen lines walked back for half of them, and a robot that tries one step on each side, then two, found the shorter side without a comparison; moved here by the owner on 2026-11-29. With the functions of Teach the robot, the measure that returns its count and the walk of a number of steps, the program itself is ten lines under them. Map 3 has two sides alike, three cases as in The vote: <code>&gt;=</code> fails there, and the robot, back on its start, paints it, since a goal of standing there alone would be met before the run. No cell painted on the two other maps, so that painting the start at once fails them. The robot that tries both sides step by step is now a clever program, welcome in a challenge. No hint: the challenges leave the learner alone, the basics known (decided by the owner on 2026-12-05). The hint drafted that day, not reviewed, kept for a version that would want it back: “Which two numbers must the robot know before it chooses, and where does it stand once it knows them?”, or “Run your program on the map where both sides are as long: where does the robot end, and is its start painted?”.",
});

// Bigger and bigger went back to the end of its chapter, and a tighter spiral takes its place here
// (chosen by the owner on 2026-11-29, after the review).
LEVELS.push({
  chapter: "challenges",
  name: "cinnamon-roll",
  title: "Cinnamon roll",
  title_fr: "Pain aux raisins",
  goal: "Paint the yellow spiral, each length twice, one cell longer every second side, until the robot faces the wall. The spiral has a different size on each map.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Paint the tight spiral up to the wall, on every map
`,
  maps: [8, 11, 9].map(sides => spiralOf([...Array(sides)].map((_, index) => Math.floor(index / 2) + 1))),
  solution: `
let side = 1
let turns = 0
start_painting(yellow)
while front_is_clear():
    repeat side:
        forward()
    turn_right()
    turns = turns + 1
    if turns % 2 == 0:
        side = side + 1
`,
  notes: "Bigger and bigger again, tighter: each length twice, 1, 1, 2, 2, 3, 3, so that the rings touch. The side grows every second turn: a count of the turns and its remainder by 2, a mix of the variables and of <code>%</code>. Maps of 8, 11 and 9 sides, two of them ending after the first side of a length, so that a round of two sides bumps into the wall there. The spiral outward, before the snail inward. Its weaknesses: a drawing the learner has painted already, its rule only changed; and a round of two sides that checks the wall between them passes without <code>%</code>, a clever program, welcome in a challenge. Chosen by the owner on 2026-11-29, with Bigger and bigger back in its chapter, over that move alone and over the spiral staying here. No hint: the challenges leave the learner alone, the basics known (decided by the owner on 2026-12-05). The hint drafted that day, not reviewed, kept for a version that would want it back: “What can the robot count to know when the side must grow?”.",
});


// Two more uses of the remainder, drawn for Do the math and moved here by the owner on 2026-11-28,
// so that the chapter keeps its length: every third cell around a room, and the dashes.

LEVELS.push({
  chapter: "challenges",
  name: "keep-the-rhythm",
  title: "Keep the rhythm",
  title_fr: "Garde le rythme",
  goal: "Walk around the room along its walls, back to the corner the robot started from, and paint every third cell blue, the cell in front of the robot being the first: the dots keep their rhythm past the corners. The room is never the same size.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Every third cell around the room, on every map
`,
  maps: ROOMS.map(({ terrain, corners }) => ({
    terrain,
    robot: { at: corners[0], facing: "east" },
    goals: { robot_at: corners[0], paints: ringPath(...corners).filter((_, index) => index > 0 && index % 3 === 0).map(cell => ({ color: "blue", path: [cell] })), nothing_else_painted: true },
  })),
  solution: `
let step = 0
repeat 4:
    while front_is_clear():
        forward()
        step = step + 1
        if step % 3 == 0:
            start_painting(blue)
            stop_painting()
    turn_right()
`,
  notes: "Blue dots with the turns of Blue frame (the owner's idea of a turn, 2026-11-28): the count goes on across the corners, so a count started again at each side breaks the rhythm. The rooms of Blue frame. The robot ends on its corner, a goal of its cell, so that the walk is whole after the last dot, as the goal says (seen in the code review of step 24d, 2026-12-01). No hint: the challenges leave the learner alone, the basics known (decided by the owner on 2026-12-05). The hint drafted that day, not reviewed, kept for a version that would want it back: “Press <b>Step</b> past the first corner and watch your count in <b>Variables</b>: does it go on, or start again?”.",
});

LEVELS.push({
  chapter: "challenges",
  name: "dashed-line",
  title: "Dashed line",
  title_fr: "Pointillés",
  goal: "Paint a dashed blue line to the wall, two cells painted and one left bare, from the robot's cell on. The hall has a different length on each map.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# A dashed line to the wall, on every map
`,
  maps: [15, 10, 13].map(last => ({
    terrain: hallTo(last),
    robot: { at: [0, 1], facing: "east" },
    goals: {
      paints: [...Array(Math.floor(last / 3) + 1)].map((_, index) => 3 * index).map(x => ({ color: "blue", path: x + 1 <= last ? [[x, 1], [x + 1, 1]] : [[x, 1]] })),
      nothing_else_painted: true,
    },
  })),
  solution: `
start_painting(blue)
let step = 0
while front_is_clear():
    if step % 3 == 1:
        stop_painting()
    forward()
    step = step + 1
    if step % 3 == 0:
        start_painting(blue)
`,
  notes: "The owner's idea of dashes rather than dots (2026-11-28): the brush as a mode, a dash a real stroke of two cells. Two tests of the remainder, since <code>start_painting()</code> paints its own cell: lift before the bare cell, put down after it. Subtle; stamping each painted cell passes too, as dots side by side rather than strokes. No hint: the challenges leave the learner alone, the basics known (decided by the owner on 2026-12-05). The hint drafted that day, not reviewed, kept for a version that would want it back: “Look at the cells that the map flags, then press <b>Step</b> around one: is the brush down when the robot steps onto it?”.",
});

LEVELS.push({
  chapter: "challenges",
  name: "new-record",
  title: "New record!",
  title_fr: "Nouveau record\u00a0!",
  goal: "Walk to the wall, then print the length of the longest red stripe of the hall: the stripes change on each map.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Print the length of the longest red stripe, on every map
`,
  maps: [
    { last: 13, stripes: [[1, 2], [4, 7], [9, 9]], longest: 4 },
    { last: 11, stripes: [[2, 4], [6, 6], [8, 10]], longest: 3 },
    { last: 15, stripes: [[1, 1], [3, 4], [6, 8], [11, 15]], longest: 5 },
  ].map(({ last, stripes, longest }) => ({
    terrain: hallTo(last),
    robot: { at: [0, 1], facing: "east" },
    paints: stripes.map(([from, to]) => ({ color: "red", path: [...Array(to - from + 1)].map((_, index) => [from + index, 1]) })),
    goals: { robot_at: [last, 1], last_printed: `${longest}` },
  })),
  solution: `
let stripe = 0
let longest = 0
while front_is_clear():
    forward()
    if here_is(red):
        stripe = stripe + 1
        if stripe > longest:
            longest = stripe
    else:
        stripe = 0
print(longest)
`,
  notes: "The record, the classic of the programming lessons after the count: the longest so far, replaced by a greater one, here in paint, and printed, the goal of the console met since Tell me how far. Drawn for the comparison of Do the math, where a count back to 0 and a record were two ideas at once and the console a goal before Teach the robot; moved here by the owner on 2026-11-29. The longest stripe stands in the middle on map 1; map 2 has two of the same length, the first and the last; on map 3 it touches the wall, the classic bug of a record kept only when a stripe ends, which forgets the last one: a program that updates it off the red prints 3 there. Neither the first stripe, nor the last, nor all the red cells give the answer on every map. No hint: the challenges leave the learner alone, the basics known (decided by the owner on 2026-12-05). The hint drafted that day, not reviewed, kept for a version that would want it back: “Watch your counts in <b>Variables</b> on map 3, where the longest stripe touches the wall: when does your record change?”, or “Which two numbers must the robot keep along the hall, and when does each change?”.",
});

// The first of the two more challenges that make 70 levels (step 27f).

// A hall on the top row up to the cell `last`, and under its first cell an alcove `deep` cells deep.
const hallOverAlcove = (last, deep, width = 16) => [
  [...Array(width)].map((_, x) => x <= last ? "." : "#").join(""),
  ...Array(deep).fill("." + "#".repeat(width - 1)),
  "#".repeat(width),
].join("\n");

LEVELS.push({
  chapter: "challenges",
  name: "moving-day",
  title: "Moving day",
  title_fr: "Le déménagement",
  goal: "Bring every item to the slots, one item per slot. The items change on each map.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Bring every item to its slot, on every map
`,
  maps: [[9, [3, 6, 8]], [14, [2, 5, 6, 10, 13]], [11, [1, 4, 9, 11]]].map(([last, items]) => ({
    terrain: hallOverAlcove(last, items.length),
    robot: { at: [0, 0], facing: "east" },
    items: items.map(x => [x, 0]),
    goals: { items_at: items.map((_, index) => [0, index + 1]) },
  })),
  solution: `
function walk(steps):
    repeat steps:
        forward()

function walk_to_wall():
    while front_is_clear():
        forward()

function turn_around():
    turn_left()
    turn_left()

let stored = 0
while true:
    while front_is_clear() and not item_here():
        forward()
    if not item_here():
        break
    pick_up()
    turn_around()
    walk_to_wall()
    turn_left()
    stored = stored + 1
    walk(stored)
    drop()
    turn_around()
    walk_to_wall()
    turn_right()
`,
  notes: "The only challenge that carries: the eight others paint, measure or read colors, and the pincer isn't seen again after Teach the robot. One trip per item, each alike but for one number, the depth of the slot, which grows by one at each trip: a big problem cut into the same small one, done again. Two ways at least: count the items stored, or go down the alcove until the wall or an item is in front, without any variable, the items piling up from the bottom. On map 3, an item lies on the last cell, against the wall: a program that stops at the wall without looking at its cell leaves it there. A slot forgotten is seen at once: the second <code>drop()</code> on the same cell stops the program. Its weakness: a long run, 362 steps on map 2, for which the speeds are made; and twenty-five lines, as The longer side, most of them known. Chosen by the owner on 2026-12-24 over three other classics: a sort of the colors of a hall, the prime numbers painted in one, and a number written in binary on the floor. No hint: the challenges leave the learner alone.",
});

LEVELS.push({
  chapter: "challenges",
  name: "the-snail",
  title: "The snail",
  title_fr: "L'escargot",
  goal: "Paint the whole room blue as a snail does, from its edge to its middle, the room never the same size: walk to the wall or to the paint, turn right, and again, until a turn faces a wall or the paint.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Paint the room as a snail, on every map
`,
  maps: SNAIL_ROOMS.map(({ terrain, at }) => ({
    terrain,
    robot: { at, facing: "east" },
    goals: { paints: [{ color: "blue", path: spiralPath(terrain, at) }], nothing_else_painted: true },
  })),
  solution: `
start_painting(blue)
while true:
    while front_is_clear() and not front_is(blue):
        forward()
    turn_right()
    if not front_is_clear() or front_is(blue):
        break
`,
  notes: "A spiral that fills a room of any size, the goal drawing it before the run. Its own paint becomes a wall for the robot, which reads it with the sensors of Look and decide. Every chapter in six lines: the brush, a <code>while</code> in a <code>while</code>, <code>and not</code> to go on, <code>or</code> to stop, the two faces of one condition as the chapter And, or, not showed them, and <code>break</code> after the turn, where the loop learns that it is done. Bold: two loops one in the other, and conditions that the learner must turn around. A stop on the paint alone passes too: in a room filled whole, the robot turns on its cell until it faces the paint, so the wall of the condition is the sentence of the goal, which no map asks (decided on 2026-12-01, at the code review of step 24d); a stop on the wall alone never ends. No hint: the challenges leave the learner alone, the basics known (decided by the owner on 2026-12-05). The hint drafted that day, not reviewed, kept for a version that would want it back: “When the robot goes round without end, press <b>Pause</b>: what stands in front of it, and which of your conditions reads it?”.",
});

// The second of the two more challenges (step 27f), still open: a Christmas tree, the idea of the
// owner (2026-12-24), its branches shorter and shorter by a rule, on the largest maps of the game.
// Five trees compared in the tabs of the page, from the calmest to the boldest. The one chosen
// stays, the others go.

// The goals of a tree whose robot climbs the trunk from `foot`, `up` cells first: a branch on each
// side of `lengths` cells, from the bottom to the top, `climb` cells between two of them, then its star.
// The branches and the trunk are one blue path, which comes back on its cells as the robot does.
function treeGoals([x, foot], lengths, climb, up = 0) {
  let y = foot - up;
  const blue = [...Array(up)].map((_, step) => [x, foot - step]);
  const tips = [];
  for (const length of lengths) {
    for (const side of [1, -1]) {
      const cells = [...Array(length)].map((_, step) => [x + side * step, y]);
      blue.push(...cells, ...cells.slice(0, -1).reverse());
      tips.push([x + side * length, y]);
    }
    for (let step = 1; step < climb; step += 1) blue.push([x, y - step]);
    y -= climb;
  }
  // The same cell twice in a row is one.
  const path = blue.filter((cell, index) => index === 0 || `${cell}` !== `${blue[index - 1]}`);
  return {
    paints: [{ color: "blue", path }, ...tips.map(cell => ({ color: "red", path: [cell] })), { color: "yellow", path: [[x, y]] }],
    nothing_else_painted: true,
  };
}
const openRoom = (width, height) => Array(height).fill(".".repeat(width)).join("\n");

// A tree cut in the walls: its trunk in the middle, a corridor per branch, from the top to the bottom.
function treeInWalls(lengths, width = 15) {
  const x = (width - 1) / 2;
  const height = 2 * lengths.length + 2;
  const rows = [...Array(height)].map(() => Array(width).fill("#"));
  rows.forEach(row => { row[x] = "."; });
  const tips = lengths.flatMap((length, index) => {
    const y = 2 * index + 2;
    for (let cell = x - length; cell <= x + length; cell += 1) rows[y][cell] = ".";
    return [[x - length, y], [x + length, y]];
  });
  return {
    terrain: rows.map(row => row.join("")).join("\n"),
    robot: { at: [x, height - 1], facing: "north" },
    goals: { paints: [...tips.map(cell => ({ color: "red", path: [cell] })), { color: "yellow", path: [[x, 0]] }], nothing_else_painted: true },
  };
}

// The garland that winds from the bottom left corner up to the star, its sides two cells shorter
// each time, two cells apart.
function garlandOf(base) {
  const path = [[0, base]];
  let [x, y] = [0, base];
  for (let side = base, way = 1; side >= 0; side -= 2, way = -way) {
    for (let step = 0; step < side; step += 1) path.push([x += way, y]);
    if (side > 0) for (let step = 0; step < 2; step += 1) path.push([x, y -= 1]);
  }
  return {
    terrain: openRoom(base + 1, base + 1),
    robot: { at: [0, base], facing: "east" },
    goals: { paints: [{ color: "red", path: path.slice(0, -1) }, { color: "yellow", path: path.slice(-1) }], nothing_else_painted: true },
  };
}

// A tree made of three trees half its size, down to one cell.
const treeOfTrees = ([x, y], size) => size === 1 ? [[x, y]]
  : [[0, 0], [-1, 1], [1, 1]].flatMap(([across, down]) => treeOfTrees([x + across * size / 2, y + down * size / 2], size / 2));

const SECOND_NEW_CHALLENGE = {
  "christmas-tree": {
    title: "Christmas tree",
    title_fr: "Mon beau sapin",
    goal: "Paint the tip of every branch red, and the top of the tree yellow. The tree is different on each map.",
    starting_code: `
# Decorate the tree, on every map
`,
    maps: [[1, 2, 3, 4, 5], [1, 3, 5, 7], [1, 3, 5, 4, 7]].map(lengths => treeInWalls(lengths)),
    solution: `
function paint_tip():
    let length = 0
    while front_is_clear():
        forward()
        length = length + 1
    start_painting(red)
    stop_painting()
    turn_left()
    turn_left()
    repeat length:
        forward()

while front_is_clear():
    forward()
    if left_is_clear():
        turn_left()
        paint_tip()
        paint_tip()
        turn_right()
start_painting(yellow)
stop_painting()
`,
    notes: "The idea of the owner as they said it: the tips of the branches of a tree, painted. The tree is the floor itself, cut in the walls, and reads at a glance before the run. One function for the two sides of a branch: the robot comes back from the first facing the second. The walls say where a branch ends, so the program needs no rule of the lengths, and each map can have a tree of its own shape. The calmest of the five, near Street lights and Measuring tape. Its weakness: the coherence of the branches, 10, 8, 6, 4, 2, is seen and never used.",
  },
  "blue-tree": {
    title: "The blue tree",
    title_fr: "Le sapin bleu",
    goal: "Paint the tree: blue branches with red tips, and a yellow star at the top. The tree is as wide as the room, never the same size.",
    starting_code: `
# Paint the tree, on every map
`,
    maps: [5, 3, 4].map(base => ({
      terrain: openRoom(2 * base + 1, 2 * base + 1),
      robot: { at: [base, 2 * base], facing: "east" },
      goals: treeGoals([base, 2 * base], [...Array(base)].map((_, index) => base - index), 2),
    })),
    solution: `
function walk(steps):
    repeat steps:
        forward()

function turn_around():
    turn_left()
    turn_left()

function branch(length):
    start_painting(blue)
    walk(length)
    start_painting(red)
    stop_painting()
    turn_around()
    walk(length)

let length = 0
while front_is_clear():
    forward()
    length = length + 1
turn_around()
walk(length)
turn_around()
while length > 0:
    branch(length)
    branch(length)
    turn_left()
    start_painting(blue)
    walk(2)
    turn_right()
    length = length - 1
start_painting(yellow)
stop_painting()
`,
    notes: "The rule of the owner made the heart of the level: the branches measure 10, 8, 6, 4, 2 from tip to tip, and nothing in the room says where one ends, so the program must compute it. The first branch touches the walls, the only one that the robot can measure; every other follows from it. The whole tree is painted, in the three colors, and it shows in the goal before the run. Its weakness: its silhouette, a comb more than a fir.",
  },
  "red-garland": {
    title: "One long garland",
    title_fr: "Une seule guirlande",
    goal: "Paint the red garland that winds up to the yellow star. The tree is as wide as the room, never the same size.",
    starting_code: `
# Paint the garland up to the star, on every map
`,
    maps: [10, 6, 8].map(garlandOf),
    solution: `
let side = 0
start_painting(red)
while front_is_clear():
    forward()
    side = side + 1
let turns = 0
while side > 0:
    side = side - 2
    if turns % 2 == 0:
        turn_left()
        forward()
        forward()
        turn_left()
    else:
        turn_right()
        forward()
        forward()
        turn_right()
    repeat side:
        forward()
    turns = turns + 1
start_painting(yellow)
stop_painting()
`,
    notes: "The tree drawn without lifting the brush: its garland alone, which winds from the ground to the star, each side two cells shorter, 10, 8, 6, 4, 2, then none, where the star stands. The robot turns left twice, then right twice, and so on: a count and its remainder, or two sides written one after the other in the loop, which passes only if it stops between them. The prettiest to watch, one stroke that never stops. Its weakness: Cinnamon roll unrolled, the length that changes at each turn, a few levels before.",
  },
  "king-of-the-forest": {
    title: "King of the forest",
    title_fr: "Roi des forêts",
    goal: "Paint the great tree: blue branches with red tips, and a yellow star at the top. The tree is as wide as the room, never the same size.",
    starting_code: `
# Paint the great tree, on every map
`,
    maps: [7, 5, 6].map(base => {
      const stages = base - 4;
      return {
        terrain: openRoom(2 * base + 1, 3 * stages + 3),
        robot: { at: [base, 3 * stages + 2], facing: "east" },
        goals: treeGoals([base, 3 * stages + 2], [...Array(stages)].flatMap((_, index) => [base - index, base - index - 2, base - index - 4]), 1, 2),
      };
    }),
    solution: `
function walk(steps):
    repeat steps:
        forward()

function turn_around():
    turn_left()
    turn_left()

function branch(length):
    start_painting(blue)
    walk(length)
    start_painting(red)
    stop_painting()
    turn_around()
    walk(length)

function row(length):
    branch(length)
    branch(length)
    turn_left()
    start_painting(blue)
    forward()
    turn_right()

let base = 0
while front_is_clear():
    forward()
    base = base + 1
turn_around()
walk(base)
turn_right()
start_painting(blue)
walk(2)
turn_right()
while base > 4:
    row(base)
    row(base - 2)
    row(base - 4)
    base = base - 1
start_painting(yellow)
stop_painting()
`,
    notes: "The real silhouette of a fir, on the largest map of the game, 15 cells by 12: stages that overlap, each of three rows two cells shorter on each side than the one below, and each stage starting one cell shorter than the stage below. A rule inside a rule, read on the drawing: 7, 5, 3, then 6, 4, 2, then 5, 3, 1. The whole of Teach the robot in one program: a function for a branch, a function for a row that calls it, a loop for the stages; the learner who cuts the drawing into pieces writes each of them once. Its weakness: the longest program of the game, and a rule to find that a goal in one sentence doesn't say.",
  },
  "tree-of-trees": {
    title: "A tree of trees",
    title_fr: "Un sapin de sapins",
    goal: "Paint the tree made of three smaller trees, each made of three smaller ones, down to one cell. The tree is as wide as the room, never the same size.",
    starting_code: `
# Paint the tree of trees, on every map
`,
    maps: [4, 8, 2].map(size => ({
      terrain: openRoom(2 * size - 1, size),
      robot: { at: [size - 1, 0], facing: "south" },
      goals: { paints: treeOfTrees([size - 1, 0], size).map(cell => ({ color: "blue", path: [cell] })), nothing_else_painted: true },
    })),
    solution: `
function walk(steps):
    repeat steps:
        forward()

function tree(size):
    if size == 1:
        start_painting(blue)
        stop_painting()
        return
    let half = size / 2
    tree(half)
    walk(half)
    turn_right()
    walk(half)
    turn_left()
    tree(half)
    turn_left()
    walk(size)
    turn_right()
    tree(half)
    turn_right()
    walk(half)
    turn_right()
    walk(half)
    turn_right()
    turn_right()

let size = 1
while front_is_clear():
    forward()
    size = size + 1
turn_left()
turn_left()
walk(size - 1)
turn_left()
turn_left()
tree(size)
`,
    notes: "The boldest: a fractal, the triangle of Sierpinski, which happens to look like a fir. A function that calls itself three times on a tree half as large: the sentence of the goal is the program. The robot comes back to the top of its tree each time, or the next one starts in the wrong place. Its weakness, a serious one: no level teaches that a function may call itself, the manual only says it in Errors, for a call without end; a learner would meet the hardest idea of programming alone, without a hint. A level for a chapter on recursion, after version 1.",
  },
};

LEVELS.push({
  chapter: "challenges",
  name: chosen["second-new-challenge"],
  open: true,
  brings: { words: [], commands: [], elements: [] },
  ...SECOND_NEW_CHALLENGE[chosen["second-new-challenge"]],
});

LEVELS.push({
  chapter: "challenges",
  name: "escape-the-maze",
  title: "Escape the maze",
  title_fr: "Le labyrinthe",
  goal: "Find the red door of the maze, never the same maze, and stop in front of it. The robot keeps a hand on the wall on its right: it turns right whenever it can, goes forward otherwise, and turns left when neither is free.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Find the red door of the maze, on every map
`,
  maps: MAZES.map(({ stop, terrain }) => {
    const rows = terrain.trim().split("\n");
    const door = [rows[0].trim().length - 1, rows.length - 1];
    return {
      terrain,
      robot: { at: [0, 0], facing: "east" },
      paints: [{ color: "red", path: [door] }],
      goals: { robot_at: stop },
    };
  }),
  solution: `
while true:
    if front_is(red):
        break
    if right_is_clear():
        turn_right()
        forward()
    else if front_is_clear():
        forward()
    else:
        turn_left()
`,
  notes: "The rule of the hand on the wall, which finds the exit of any maze without a loop: a real algorithm, said in a sentence by the goal and written by the learner in eight lines, the finale of the game. The robot walks into the dead ends and out again, 40 to 50 moves a maze: the speeds and <b>Instant</b> earn their place. <code>while not front_is(red)</code> passes too, the check at the top of the round; <code>break</code> is one way here, not the only one. The robot stops in front of the door rather than on it: the square of the goal would hide a red cell under it. Bold: the learner trusts a rule rather than a path seen on the map. No hint: the challenges leave the learner alone, the basics known (decided by the owner on 2026-12-05). The hint drafted that day, not reviewed, kept for a version that would want it back: “After a turn to the right, what is on the robot's right if it stays on its cell?”, or “Press <b>Step</b> where the robot first leaves the wall on its right: which move did your program choose, and which does the rule ask?”.",
});
