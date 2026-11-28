// Chapter Loop until: while, break. From this chapter on, a level mixes the ideas of the chapters
// before into its task, around the one it brings (asked by the owner on 2026-11-28).

LEVELS.push({
  chapter: "loop-until",
  name: "the-far-corner",
  title: "The far corner",
  goal: "Go to the far corner of the room, never the same size. <code>while</code> runs its block as long as its condition is true: it checks the condition before each round, and stops as soon as it is false. No count to find.",
  hint: "Walk to the wall in front, turn, then walk to the next wall: the same loop twice.",
  brings: { words: ["while"], commands: [], elements: [] },
  starting_code: `
# Go to the far corner of the room, on every map
`,
  maps: [
    {
      terrain: `
        ............
        ............
        ............
        ............
        ............
        ............`,
      robot: { at: [0, 0], facing: "east" },
      goals: { robot_at: [11, 5] },
    },
    {
      terrain: `
        ....########
        ....########
        ....########
        ############
        ############
        ############`,
      robot: { at: [0, 0], facing: "east" },
      goals: { robot_at: [3, 2] },
    },
    {
      terrain: `
        .........###
        .........###
        .........###
        .........###
        .........###
        ############`,
      robot: { at: [0, 0], facing: "east" },
      goals: { robot_at: [8, 4] },
    },
  ],
  solution: `
while front_is_clear():
    forward()
turn_right()
while front_is_clear():
    forward()
`,
  notes: "The walk of To the wall, twice, in a room whose width and depth change with the map: no count fits both sides of every room, and the learner writes the same loop twice, after a turn. Chosen by the owner on 2026-11-28 over the walk to the wall alone, a near copy of level 11. A count that is large enough still passes, guarded by an <code>if</code> as in Decide: <code>while</code> is the shorter way, not the only one. The first <code>while</code> alone, before the levels that mix it with the chapters before.",
});


// The cells of the border of a room, from its top left corner around to it again, clockwise.
function ringPath([left, top], [right, bottom]) {
  const path = [];
  for (let x = left; x < right; x++) path.push([x, top]);
  for (let y = top; y < bottom; y++) path.push([right, y]);
  for (let x = right; x > left; x--) path.push([x, bottom]);
  for (let y = bottom; y >= top; y--) path.push([left, y]);
  return path;
}

// The rooms of Paint the border, each with its top left and bottom right corners.
const ROOMS = [
  {
    terrain: `
      ############
      #..........#
      #..........#
      #..........#
      #..........#
      #..........#
      ############`,
    corners: [[1, 1], [10, 5]],
  },
  {
    terrain: `
      ############
      ############
      ###....#####
      ###....#####
      ###....#####
      ############
      ############`,
    corners: [[3, 2], [6, 4]],
  },
  {
    terrain: `
      ####........
      ####........
      ####........
      ####........
      ####........
      ####........
      ####........`,
    corners: [[4, 0], [11, 6]],
  },
];

LEVELS.push({
  chapter: "loop-until",
  name: "paint-the-border",
  title: "Paint the border",
  goal: "Paint the border of the room blue, all around, and nothing else: the room is never the same size. A <code>while</code> can go in the block of a <code>repeat</code>, as a <code>repeat</code> went in another.",
  hint: "One side: walk to the wall with the brush down, then turn right. Four sides.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Paint the border of the room, on every map
`,
  maps: ROOMS.map(({ terrain, corners }) => ({
    terrain,
    robot: { at: corners[0], facing: "east" },
    goals: { paints: [{ color: "blue", path: ringPath(...corners) }], nothing_else_painted: true },
  })),
  solution: `
start_painting(blue)
repeat 4:
    while front_is_clear():
        forward()
    turn_right()
`,
  notes: "A yellow square of Paint, in a room of any size: the inner <code>repeat</code> becomes a <code>while</code>, which walks each side to its wall. The far corner walked two sides; four sides are a <code>repeat 4</code>, the <code>while</code> in its block. The first level that mixes the chapters before around the new word (asked by the owner on 2026-11-28, chosen over the doors of Combine in a hall of any length, a mix of the chapter just before): the moves, a <code>repeat</code>, the brush, a <code>while</code>, in five lines. The square comes back again in the chapter Functions.",
});

// The small waves of Repeat, as many as each map has, then a hall of another length.
const WAVE = { top: "...#", bottom: ".#.." };
const wavesTerrain = (waves, width = 16) => {
  const hall = width - 4 * waves;
  return `
    ${WAVE.top.repeat(waves)}${"#".repeat(hall)}
    ${WAVE.bottom.repeat(waves)}${".".repeat(hall)}`;
};

LEVELS.push({
  chapter: "loop-until",
  name: "as-many-waves",
  title: "As many waves",
  goal: "Ride the waves, never as many, then go along the hall to the square. A wave starts where the way goes up on the robot's left.",
  hint: "The block of Small waves, in a <code>while</code>: one round for each wave, as long as the robot can climb. Then a second <code>while</code> for the hall.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Ride the waves, then along the hall, on every map
`,
  maps: [2, 3, 1].map(waves => ({
    terrain: wavesTerrain(waves),
    robot: { at: [0, 1], facing: "east" },
    goals: { robot_at: [15, 1] },
  })),
  solution: `
while left_is_clear():
    turn_left()
    forward()
    turn_right()
    forward()
    forward()
    turn_right()
    forward()
    turn_left()
    forward()
    forward()
while front_is_clear():
    forward()
`,
  notes: "Small waves of Repeat, two, three or one, then a hall of another length: no count fits, a <code>while</code> does, as the cards of Repeat promised; a nod to them after Paint the border (chosen by the owner on 2026-11-28: the pedagogy is repetition). The condition is the learner's to find: at the foot of each wave, the way up is on the left, and the hall has a wall there. The block of Repeat inside, a second <code>while</code> after it.",
});

// Level 20, three places for break to compare (the tabs of the page): the end of the red path, a
// blue mark to stop before, the top of a staircase.

// The red paths of Erase the red path again, of three lengths, each turning both ways and never
// touching itself, so that the robot reads one way on at each cell.
const LONG_RED_PATHS = [
  [[0, 1], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [4, 3], [5, 3]],
  [[0, 5], [1, 5], [2, 5], [2, 4], [2, 3], [2, 2], [3, 2], [4, 2], [5, 2], [5, 3], [5, 4], [6, 4], [7, 4], [8, 4], [8, 3], [8, 2], [8, 1]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [6, 1], [6, 2], [6, 3], [5, 3], [4, 3], [3, 3], [3, 4], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [8, 4], [8, 3]],
];

// The halls of Up to the blue mark: where the mark is, or where the wall is when there is none.
const MARKED_HALLS = [
  { terrain: "................", mark: 9 },
  { terrain: "...........#....", wall: 11 },
  { terrain: "................", mark: 4 },
];

// A staircase of `steps` steps, two cells a row, its top row a landing to the right edge.
function staircase(steps, width = 10) {
  const rows = [];
  for (let y = 0; y <= steps; y++) {
    rows.push([...Array(width)].map((_, x) => (y === 0 ? x >= steps : x === steps - y || x === steps - y + 1) ? "." : "#").join(""));
  }
  return rows.join("\n");
}

// The bolder ideas for break, asked by the owner on 2026-11-28 ("en faisant monter la température").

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

// The signs on the floor of Follow the signs, read in front of the robot: yellow turns it left, blue
// right, red stops it, before the sign, so that the square where it stops leaves the red in view.
const SIGNS = [
  { at: [0, 5], stop: [8, 4], signs: [["yellow", [5, 5]], ["blue", [4, 0]], ["blue", [9, 1]], ["red", [8, 5]]] },
  { at: [0, 1], stop: [8, 4], signs: [["blue", [4, 1]], ["yellow", [3, 6]], ["yellow", [7, 5]], ["blue", [6, 1]], ["blue", [9, 2]], ["red", [8, 5]]] },
  { at: [0, 3], stop: [2, 5], signs: [["yellow", [8, 3]], ["yellow", [7, 0]], ["yellow", [4, 1]], ["blue", [5, 6]], ["red", [1, 5]]] },
];

const BREAKS = {
  path: {
    name: "the-whole-red-path",
    title: "The whole red path",
    goal: "Erase the red path again, never the same length. <code>while true</code> runs its block until a <code>break</code> leaves it: the loop ends where the path ends, when no red is left in front of the robot, on its left nor on its right.",
    hint: "The rounds of Erase the red path, with a fourth case: no red around, the loop is done.",
    words: ["true", "break"],
    task: "# Erase the red path to its end, on every map",
    maps: LONG_RED_PATHS.map(path => ({
      terrain: `
        ..........
        ..........
        ..........
        ..........
        ..........
        ..........`,
      robot: { at: path[0], facing: "east" },
      paints: [{ color: "red", path }],
      goals: { robot_at: path.at(-1), nothing_else_painted: true },
    })),
    solution: `
start_erasing()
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
`,
    notes: "Erase the red path of Decide, of any length: 8, 17 and 22 cells, as its card promised. The loop ends at a fourth case of its <code>if</code>, which <code>break</code> sorts out: there, <code>break</code> is the natural way, the condition of a <code>while</code> having to join the three sensors with <code>or</code> to say the same, a mix of Combine that passes too. The third path of the game, after levels 13 and 16.",
  },
  blue: {
    name: "up-to-the-blue-mark",
    title: "Up to the blue mark",
    goal: "Paint the hall yellow up to the blue mark, without painting over it; on a map without a mark, up to the wall. <code>break</code> leaves the loop at once, wherever it stands in the block.",
    hint: "The brush paints the cell the robot moves into: look in front before each step.",
    words: ["break"],
    task: "# Paint the hall yellow up to the blue mark, on every map",
    maps: MARKED_HALLS.map(({ terrain, mark, wall }) => {
      const end = mark ?? wall;
      return {
        terrain: [terrain, terrain, terrain].join("\n"),
        robot: { at: [0, 1], facing: "east" },
        paints: mark ? [{ color: "blue", path: [[mark, 1]] }] : [],
        goals: {
          paints: [
            { color: "yellow", path: [...Array(end)].map((_, x) => [x, 1]) },
            ...(mark ? [{ color: "blue", path: [[mark, 1]] }] : []),
          ],
          nothing_else_painted: true,
        },
      };
    }),
    solution: `
start_painting(yellow)
while front_is_clear():
    if front_is(blue):
        break
    forward()
`,
    notes: "Two reasons to stop: the wall, which the condition of the <code>while</code> says, and the blue mark, which a <code>break</code> says in the middle of the block. The brush paints the cell it moves into, so the robot looks before each step: the order of the lines matters, as in Paint. A <code>while</code> whose condition says both, with <code>and not</code>, passes too: <code>break</code> is one way, not the only one. The simplest <code>break</code> of the three, a loop of four lines; it brings no <code>while true</code>.",
  },
  stairs: {
    name: "any-staircase",
    title: "Any staircase",
    goal: "Climb the staircase, never as many steps, then go along the landing to the square. <code>while true</code> runs its block until a <code>break</code> leaves it, wherever the <code>break</code> stands in the block.",
    hint: "Each round: a step forward, then the climb. When there is nothing to climb on the left after the step forward, the staircase is done.",
    words: ["true", "break"],
    task: "# Climb the staircase, then along the landing, on every map",
    maps: [3, 6, 2].map(steps => ({
      terrain: staircase(steps),
      robot: { at: [0, steps], facing: "east" },
      goals: { robot_at: [9, 0] },
    })),
    solution: `
while true:
    forward()
    if not left_is_clear():
        break
    turn_left()
    forward()
    turn_right()
while front_is_clear():
    forward()
`,
    notes: "The staircase of Repeat, three, six or two steps, then a landing of another length: the loop and a half, the textbook case of <code>break</code>. The robot learns whether to go on only in the middle of a round, after its step forward: neither a count nor the condition of a <code>while</code>, read before the round, fits. A program can do without <code>break</code> by taking the first step before the loop, the step forward written twice, a way the learner may find. The subtlest of the three.",
  },
  snail: {
    name: "the-snail",
    title: "The snail",
    goal: "Paint the whole room blue as a snail does, from its edge to its middle, the room never the same size: walk to the wall or to the paint, turn right, and again, until a turn faces a wall or the paint. <code>while true</code> runs its block until a <code>break</code> leaves it.",
    hint: "After each turn, look in front: a wall or blue paint there, and the snail is done.",
    words: ["true", "break"],
    task: "# Paint the room as a snail, on every map",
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
    notes: "A spiral that fills a room of any size, the goal drawing it before the run. Its own paint becomes a wall for the robot, which reads it with the sensors of Decide. Every chapter in six lines: the brush, a <code>while</code> in a <code>while</code>, <code>and not</code> to go on, <code>or</code> to stop, the two faces of one condition as Combine showed them, and <code>break</code> after the turn, where the loop learns that it is done. Bold: two loops one in the other, and conditions that the learner must turn around.",
  },
  maze: {
    name: "escape-the-maze",
    title: "Escape the maze",
    goal: "Find the red door of the maze, never the same maze, and stop in front of it. Keep a hand on the wall on your right: turn right whenever you can, go forward otherwise, turn left at a dead end. <code>while true</code> runs its block until a <code>break</code> leaves it.",
    hint: "Each round, one choice: right if it is free, else forward, else a turn to the left. Before it, the red door ends the loop.",
    words: ["true", "break"],
    task: "# Find the red door of the maze, on every map",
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
    notes: "The rule of the hand on the wall, which finds the exit of any maze without a loop: a real algorithm, said in a sentence by the goal and written by the learner in eight lines, the wow of the chapter. The robot walks into the dead ends and out again, 40 to 50 moves a maze: the speeds and <b>Instant</b> earn their place. <code>while not front_is(red)</code> passes too, the check at the top of the round; <code>break</code> is one way here, not the only one. The robot stops in front of the door rather than on it: the square of the goal would hide a red cell under it. Bold: the learner trusts a rule rather than a path seen on the map.",
  },
  signs: {
    name: "follow-the-signs",
    title: "Follow the signs",
    goal: "Signs are painted on the floor, different on each map. When the cell in front of the robot holds a sign, yellow turns it to its left, blue to its right, and red stops it. Follow them to the red one. <code>while true</code> runs its block until a <code>break</code> leaves it.",
    hint: "Each round, one action: stop, turn as the sign in front says, or a step forward when there is no sign.",
    words: ["true", "break"],
    task: "# Follow the signs to the red one, on every map",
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
    notes: "The floor is a program and the robot its interpreter: each color an instruction, red the end of the program, which <code>break</code> says as the first case of the round. The robot reads the sign in front and never steps on it, so the square where it stops leaves the red sign in view. A program of the learner that runs a program of paint, the idea of the whole game seen from inside. The route stays hidden until the run, and crosses itself on map 3. Bold: the learner reads the map as code, which a teacher can take further (draw your own signs).",
  },
};
const breakLevel = () => BREAKS[chosen.brk];

LEVELS.push({
  chapter: "loop-until",
  get name() { return breakLevel().name; },
  get title() { return breakLevel().title; },
  get goal() { return breakLevel().goal; },
  get hint() { return breakLevel().hint; },
  get brings() { return { words: breakLevel().words, commands: [], elements: [] }; },
  get starting_code() { return `\n${breakLevel().task}\n`; },
  get maps() { return breakLevel().maps; },
  get solution() { return breakLevel().solution; },
  get notes() { return breakLevel().notes; },
});
