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

// The first of the two more challenges (step 27f, so that the game counts 70 levels), still open:
// four ideas compared in the tabs of the page, each a classic of algorithmics that no level plays
// yet. The one chosen stays, the others go.

// A hall on the top row up to the cell `last`, and under its first cell an alcove `deep` cells deep.
const hallOverAlcove = (last, deep, width = 16) => [
  [...Array(width)].map((_, x) => x <= last ? "." : "#").join(""),
  ...Array(deep).fill("." + "#".repeat(width - 1)),
  "#".repeat(width),
].join("\n");

// The colors of a hall written as letters, from the cell in front of the robot on, sorted on the
// row below from the passage at the end of the hall back.
const COLOR_LETTERS = { r: "red", y: "yellow", b: "blue" };
const mixedHall = letters => {
  const last = letters.length;
  const cells = [...letters].map((letter, index) => ({ color: COLOR_LETTERS[letter], path: [[index + 1, 0]] }));
  let next = last;
  const sorted = Object.values(COLOR_LETTERS).flatMap(color => {
    const count = cells.filter(cell => cell.color === color).length;
    const path = [...Array(count)].map(() => [next--, 2]);
    return count ? [{ color, path }] : [];
  });
  const row = [...Array(16)].map((_, x) => x <= last ? "." : "#").join("");
  return {
    terrain: [row, [...Array(16)].map((_, x) => x === last ? "." : "#").join(""), row].join("\n"),
    robot: { at: [0, 0], facing: "east" },
    paints: cells,
    // The colors of the hall stay as they are: goals too, or they would be paint in excess.
    goals: { paints: [...cells, ...sorted], nothing_else_painted: true },
  };
};

const FIRST_NEW_CHALLENGE = {
  "moving-day": {
    title: "Moving day",
    title_fr: "Le déménagement",
    goal: "Bring every item to the slots, one item per slot. The items change on each map.",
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
    notes: "The only challenge that carries: the eight others paint, measure or read colors, and the pincer isn't seen again after Teach the robot. One trip per item, each alike but for one number, the depth of the slot, which grows by one at each trip: a big problem cut into the same small one, done again. Two ways at least: count the items stored, or go down the alcove until the wall or an item is in front, without any variable, the items piling up from the bottom. On map 3, an item lies on the last cell, against the wall: a program that stops at the wall without looking at its cell leaves it there. A slot forgotten is seen at once: the second <code>drop()</code> on the same cell stops the program. Its weakness: a long run, 362 steps on map 2, for which the speeds are made; and twenty-five lines, as The longer side, most of them known.",
  },
  "color-by-color": {
    title: "Color by color",
    title_fr: "Couleur par couleur",
    goal: "Sort the colors of the hall on the row below: first the red ones, then the yellow ones, then the blue ones, from the passage on. The colors change on each map.",
    starting_code: `
# Sort the colors of the hall on the row below, on every map
`,
    maps: ["rbyrrbybry", "byybrbyyrbbyb", "brrbrbbr"].map(mixedHall),
    solution: `
function stripe(color, length):
    repeat length:
        start_painting(color)
        stop_painting()
        forward()

let reds = 0
let yellows = 0
let blues = 0
while front_is_clear():
    forward()
    if here_is(red):
        reds = reds + 1
    else if here_is(yellow):
        yellows = yellows + 1
    else:
        blues = blues + 1
turn_right()
forward()
forward()
turn_right()
stripe(red, reds)
stripe(yellow, yellows)
stripe(blue, blues)
`,
    notes: "A sort, the most famous family of algorithms, in its simplest form: count each color, then write each as many times as it was counted, no cell ever compared with another (a counting sort). The vote counted two colors to choose a way; here the three counts are the drawing itself, and The flag gives the stripe of a color and a length. Map 3 has no yellow: the stripe of The flag, which puts its brush down before it counts, passes the two other maps and stops there on an error, the classic bug of the empty case. Its weakness: the hall and the stripes have been seen before, and the program is long without being hard, three counts alike.",
  },
  "prime-numbers": {
    title: "Prime numbers",
    title_fr: "Les nombres premiers",
    goal: "Number the cells of the hall, the cell in front of the robot being 1, and paint the prime numbers yellow: those above 1 that only 1 and themselves divide. The hall has a different length on each map.",
    starting_code: `
# Paint the prime numbers of the hall, on every map
`,
    maps: [15, 9, 13].map(last => ({
      terrain: hallTo(last),
      robot: { at: [0, 1], facing: "east" },
      goals: { paints: [2, 3, 5, 7, 11, 13].filter(number => number <= last).map(x => ({ color: "yellow", path: [[x, 1]] })), nothing_else_painted: true },
    })),
    solution: `
function is_prime(number):
    if number < 2:
        return false
    let divisor = 2
    while divisor < number:
        if number % divisor == 0:
            return false
        divisor = divisor + 1
    return true

let number = 0
while front_is_clear():
    forward()
    number = number + 1
    if is_prime(number):
        start_painting(yellow)
        stop_painting()
`,
    notes: "The exercise that often follows Fizz buzz in a programming course: a function of your own that answers true or false, as Is it even?, but which must search for its answer, trying each divisor, and may give it up early with <code>return</code> in the middle of a loop, seen nowhere else in the game. The robot thinks long and moves little. Its weaknesses: mathematics before the robot, for a learner who may not remember what a prime number is; the hall of Fizz buzz and of Blue dots once more; and halls of 15 cells at most, where a test of 2 and of 3 alone passes.",
  },
  "zeros-and-ones": {
    title: "Zeros and ones",
    title_fr: "Des zéros et des uns",
    goal: "A number is written in binary on the floor, a red cell for 1 and a bare one for 0, up to the wall: print it in decimal. The number changes on each map.",
    starting_code: `
# Print the number written in binary on the floor, on every map
`,
    maps: [["101", 5], ["1101", 13], ["101010", 42]].map(([digits, value]) => ({
      terrain: hallTo(digits.length),
      robot: { at: [0, 1], facing: "east" },
      paints: [...digits].flatMap((digit, index) => digit === "1" ? [{ color: "red", path: [[index + 1, 1]] }] : []),
      // No square at the end of the hall: it would hide the last digit under it.
      goals: { last_printed: `${value}` },
    })),
    solution: `
let value = 0
while front_is_clear():
    forward()
    value = value * 2
    if here_is(red):
        value = value + 1
print(value)
`,
    notes: "What a computer does with every number, done by a robot that reads paint: the value doubles at each digit, and one more when the cell is red. Seven lines, as short as The snail, and an idea to find rather than lines to write: no need of the powers of two, nor of the length of the number. A lesson on binary finds its exercise there. Its weakness: nothing in the game teaches binary, so a learner who has never met it can't even start, where every other level is played with what the game gave; and the goal has no drawing, only a number in the console, as New record! just before it.",
  },
};

LEVELS.push({
  chapter: "challenges",
  name: chosen["first-new-challenge"],
  open: true,
  brings: { words: [], commands: [], elements: [] },
  ...FIRST_NEW_CHALLENGE[chosen["first-new-challenge"]],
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
