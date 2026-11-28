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

// Level 18, three mixes to compare (the tabs of the page): while with the brush and repeat, with
// the waves of Repeat, or with the doors of Combine.

// The cells of the border of a room, from its top left corner around to it again, clockwise.
function ringPath([left, top], [right, bottom]) {
  const path = [];
  for (let x = left; x < right; x++) path.push([x, top]);
  for (let y = top; y < bottom; y++) path.push([right, y]);
  for (let x = right; x > left; x--) path.push([x, bottom]);
  for (let y = bottom; y >= top; y--) path.push([left, y]);
  return path;
}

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

// The small waves of Repeat, as many as each map has, then a hall of another length.
const WAVE = { top: "...#", bottom: ".#.." };
const wavesTerrain = (waves, width = 16) => {
  const hall = width - 4 * waves;
  return `
    ${WAVE.top.repeat(waves)}${"#".repeat(hall)}
    ${WAVE.bottom.repeat(waves)}${".".repeat(hall)}`;
};

const MIXES = {
  border: {
    name: "paint-the-border",
    title: "Paint the border",
    goal: "Paint the border of the room blue, all around, and nothing else: the room is never the same size. A <code>while</code> can go in the block of a <code>repeat</code>, as a <code>repeat</code> went in another.",
    hint: "One side: walk to the wall with the brush down, then turn right. Four sides.",
    task: "# Paint the border of the room, on every map",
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
    notes: "A yellow square of Paint, in a room of any size: the inner <code>repeat</code> becomes a <code>while</code>, which walks each side to its wall. The far corner walked two sides; four sides are a <code>repeat 4</code>, the <code>while</code> in its block. Every chapter so far but the sensors of colors in one program of five lines: the moves, a <code>repeat</code>, the brush, a <code>while</code>. The square comes back again in the chapter Functions.",
  },
  waves: {
    name: "as-many-waves",
    title: "As many waves",
    goal: "Ride the waves, never as many, then go along the hall to the square. A wave starts where the way goes up on the robot's left.",
    hint: "The block of Small waves, in a <code>while</code>: one round for each wave, as long as the robot can climb. Then a second <code>while</code> for the hall.",
    task: "# Ride the waves, then along the hall, on every map",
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
    notes: "Small waves of Repeat, two, three or one, then a hall of another length: no count fits, a <code>while</code> does, as the cards of Repeat promised. The condition is the learner's to find: at the foot of each wave, the way up is on the left, and the hall has a wall there. The block of Repeat inside, a second <code>while</code> after it.",
  },
  doors: {
    name: "doors-to-the-end",
    title: "Doors to the end",
    goal: "The doors again, in a hall that ends anywhere: paint every door blue, and nothing else, all the way to the end of the hall.",
    hint: "The loop of Mark the doors, with a <code>while</code> in place of the count.",
    task: "# Paint every door blue, to the end of the hall, on every map",
    maps: [
      {
        terrain: `
          ...#.#..#....#..
          ...#.#..#....#..
          ................
          ...#....#..#.#..
          ...#....#..#.#..`,
        doors: [3, 8, 13],
      },
      {
        terrain: `
          ..#....#..######
          ..#....#..######
          ..........######
          ..#.#..#..######
          ..#.#..#..######`,
        doors: [2, 7],
      },
      {
        terrain: `
          ....#.#...#..###
          ....#.#...#..###
          .............###
          ....#...#.#..###
          ....#...#.#..###`,
        doors: [4, 10],
      },
    ].map(({ terrain, doors }) => ({
      terrain,
      robot: { at: [0, 2], facing: "east" },
      goals: { paints: dotsOnRow("blue", doors), nothing_else_painted: true },
    })),
    solution: `
while front_is_clear():
    forward()
    if not left_is_clear() and not right_is_clear():
        start_painting(blue)
        stop_painting()
`,
    notes: "Mark the doors of Combine, the count replaced by a <code>while</code>: the chapter just before mixed with the new word, in halls of three lengths. The condition of the doors inside, unchanged.",
  },
};
const mix = () => MIXES[chosen.mix];

LEVELS.push({
  chapter: "loop-until",
  get name() { return mix().name; },
  get title() { return mix().title; },
  get goal() { return mix().goal; },
  get hint() { return mix().hint; },
  brings: { words: [], commands: [], elements: [] },
  get starting_code() { return `\n${mix().task}\n`; },
  get maps() { return mix().maps; },
  get solution() { return mix().solution; },
  get notes() { return mix().notes; },
});
