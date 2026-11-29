// Chapter Keep going (Loop until before the names round of 2026-11-29, which named its levels):
// while, break. From this chapter on, a level mixes the ideas of the chapters before into its
// task, around the one it brings (asked by the owner on 2026-11-28).

LEVELS.push({
  chapter: "loop-until",
  name: "corner-to-corner",
  title: "Corner to corner",
  title_fr: "D'un coin à l'autre",
  goal: "Go to the far corner of the room, never the same size. <code>while</code> runs its block as long as its condition is true: it checks the condition before each round, and stops as soon as it is false. No count to find. A loop whose condition stays true never ends: <b>Pause</b> stops the robot where it is, and <b>Reset</b> puts the map back to its start.",
  hint: "Walk to the wall in front, turn, then walk to the next wall: the same loop twice.",
  brings: { words: ["while"], commands: [["Pause", "Ctrl+Enter"], ["Reset", "Ctrl+Shift+Enter"]], elements: [] },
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
  notes: "The walk to the wall, twice, in a room whose width and depth change with the map: no count fits both sides of every room, and the learner writes the same loop twice, after a turn. Chosen by the owner on 2026-11-28 over the walk to the wall alone, a near copy of Where is the wall? A count that is large enough still passes, guarded by an <code>if</code> as in Look and decide: <code>while</code> is the shorter way, not the only one. The first <code>while</code> alone, before the levels that mix it with the chapters before. It brings <b>Pause</b> and <b>Reset</b> with the first loop that may never end, <code>while front_is_clear(): turn_left()</code> for one (the commands of the screen spread where each becomes useful, decided by the owner on 2026-11-29).",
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

// The rooms of Blue frame, each with its top left and bottom right corners.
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
  name: "blue-frame",
  title: "Blue frame",
  title_fr: "Le cadre bleu",
  goal: "Paint the border of the room blue, all around, and nothing else: the room is never the same size. A <code>while</code> can go in the block of a <code>repeat</code>, as a <code>repeat</code> went in another.",
  hint: "The square of Sunny square, its sides ending at a wall rather than after a count.",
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
  notes: "The square of Sunny square, in a room of any size: the inner <code>repeat</code> becomes a <code>while</code>, which walks each side to its wall. Corner to corner walked two sides; four sides are a <code>repeat 4</code>, the <code>while</code> in its block. The first level that mixes the chapters before around the new word (asked by the owner on 2026-11-28, chosen over the blue doors in a hall of any length, a mix of the chapter just before): the moves, a <code>repeat</code>, the brush, a <code>while</code>, in five lines. The square comes back again in the chapter Teach the robot.",
});

// The small waves of Again and again, as many as each map has, then a hall of another length.
const WAVE = { top: "...#", bottom: ".#.." };
const wavesTerrain = (waves, width = 16) => {
  const hall = width - 4 * waves;
  return `
    ${WAVE.top.repeat(waves)}${"#".repeat(hall)}
    ${WAVE.bottom.repeat(waves)}${".".repeat(hall)}`;
};

LEVELS.push({
  chapter: "loop-until",
  name: "wave-after-wave",
  title: "Wave after wave",
  title_fr: "Vague après vague",
  goal: "Ride the waves, then go along the hall to the square: a different number of waves on each map. A wave starts where the way goes up on the robot's left.",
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
  notes: "Small waves of Again and again, two, three or one, then a hall of another length: no count fits, a <code>while</code> does, as the cards of Again and again promised; a nod to them after Blue frame (chosen by the owner on 2026-11-28: the pedagogy is repetition). The condition is the learner's to find: at the foot of each wave, the way up is on the left, and the hall has a wall there. The block of Small waves inside, a second <code>while</code> after it.",
});

// Three places for break, each kept as a level (chosen by the owner on 2026-11-28), from the
// simplest to the subtlest, so that no level is a gap too large: a blue mark to stop before, the
// end of the red path, the top of a staircase.

// The red paths of No red left again, of three lengths, each turning both ways and never
// touching itself, so that the robot reads one way on at each cell.
const LONG_RED_PATHS = [
  [[0, 1], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [4, 3], [5, 3]],
  [[0, 5], [1, 5], [2, 5], [2, 4], [2, 3], [2, 2], [3, 2], [4, 2], [5, 2], [5, 3], [5, 4], [6, 4], [7, 4], [8, 4], [8, 3], [8, 2], [8, 1]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [6, 1], [6, 2], [6, 3], [5, 3], [4, 3], [3, 3], [3, 4], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [8, 4], [8, 3]],
];

// The halls of Stop at blue: where the mark is, or where the wall is when there is none.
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


LEVELS.push({
  chapter: "loop-until",
  name: "stop-at-blue",
  title: "Stop at blue",
  title_fr: "Stop au bleu",
  goal: "Paint the hall yellow up to the blue mark, without painting over it; on a map without a mark, up to the wall. <code>break</code> leaves the loop at once, wherever it stands in the block.",
  hint: "The brush paints the cell the robot moves into: look in front before each step.",
  brings: { words: ["break"], commands: [], elements: [] },
  starting_code: `
# Paint the hall yellow up to the blue mark, on every map
`,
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
  notes: "Two reasons to stop: the wall, which the condition of the <code>while</code> says, and the blue mark, which a <code>break</code> says in the middle of the block. The brush paints the cell it moves into, so the robot looks before each step: the order of the lines matters, as in Colors. A <code>while</code> whose condition says both, with <code>and not</code>, passes too: <code>break</code> is one way, not the only one. The first <code>break</code> and the simplest of the chapter, a loop of four lines without <code>while true</code>, which the next level brings.",
});

LEVELS.push({
  chapter: "loop-until",
  name: "no-red-left-again",
  title: "No red left, again",
  title_fr: "Décapage, le retour",
  goal: "Erase the red path again, never the same length. <code>while true</code> runs its block until a <code>break</code> leaves it: the loop ends where the path ends, when no red is left in front of the robot, on its left or on its right. <code>right_is(red)</code> is true when the cell on its right is red. The path is long: <b>Speed</b>, in the status bar, makes the robot go faster.",
  hint: "The rounds of No red left, with a fourth case: no red around, the loop is done.",
  brings: { words: ["true", "right_is()"], commands: [["Speed", ""]], elements: [] },
  starting_code: `
# Erase the red path to its end, on every map
`,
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
  notes: "The path of No red left, of any length: 8, 17 and 22 cells, as its card promised. The loop ends at a fourth case of its <code>if</code>, which <code>break</code> sorts out: there, <code>break</code> is the natural way, the condition of a <code>while</code> having to join the three sensors with <code>or</code> to say the same, which passes too. The fourth path of the game, after the two red paths of Look and decide and the one in yellow and blue; the second <code>break</code>, now with <code>while true</code>. It brings <b>Speed</b> with the longest program of the chapter, 22 cells on map 3 (the commands of the screen spread where each becomes useful, decided by the owner on 2026-11-29).",
});

LEVELS.push({
  chapter: "loop-until",
  name: "to-the-top",
  title: "To the top",
  title_fr: "Tout en haut",
  goal: "Climb the staircase, then go along the landing to the square: a different number of steps on each map. <code>while true</code> runs its block until a <code>break</code> leaves it, wherever the <code>break</code> stands in the block.",
  hint: "Each round: a step forward, then the climb. When there is nothing to climb on the left after the step forward, the staircase is done.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Climb the staircase, then along the landing, on every map
`,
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
  notes: "The staircase of Step by step, three, six or two steps, then a landing of another length: the loop and a half, the textbook case of <code>break</code>. The robot learns whether to go on only in the middle of a round, after its step forward: neither a count nor the condition of a <code>while</code>, read before the round, fits. A program can do without <code>break</code> by taking the first step before the loop, the step forward written twice, a way the learner may find. The last level of the chapter and the subtlest, its picture known and its hint carrying the idea, so that the step stays small (the order of the three chosen by the owner on 2026-11-28: no gap too large).",
});
