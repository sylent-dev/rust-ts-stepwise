// Chapter Loop until: while, break. The walks of Decide and the waves of Repeat come back, on maps
// whose sizes no count fits.

// Level 17, two ideas to compare (the tabs of the page): the walk of To the wall again, or the same
// walk twice, to the far corner of a room never the same size.
const WALL_WALKS = {
  wall: {
    name: "all-the-way-to-the-wall",
    title: "All the way to the wall",
    goal: "Walk to the wall, never at the same distance. <code>while</code> runs its block as long as its condition is true: it checks the condition before each round, and stops as soon as it is false. No count to find.",
    hint: "The robot moves forward as long as the cell in front of it is free.",
    task: "# Walk to the wall, on every map",
    maps: [
      {
        terrain: `
          ................
          ................
          ................`,
        robot: { at: [0, 1], facing: "east" },
        goals: { robot_at: [15, 1] },
      },
      {
        terrain: `
          ....#...........
          ....#...........
          ....#...........`,
        robot: { at: [0, 1], facing: "east" },
        goals: { robot_at: [3, 1] },
      },
      {
        terrain: `
          ............#...
          ............#...
          ............#...`,
        robot: { at: [0, 1], facing: "east" },
        goals: { robot_at: [11, 1] },
      },
    ],
    solution: `
while front_is_clear():
    forward()
`,
    notes: "To the wall of Decide, without a count: the same walk, so that the learner sees what <code>while</code> spares. The count of Decide, <code>repeat 9</code>, stops short of the wall of map 1, fifteen cells away: a <code>repeat</code> must count the longest map, <code>while</code> counts nothing. A program of two lines, the first <code>while</code> alone.",
  },
  corner: {
    name: "the-far-corner",
    title: "The far corner",
    goal: "Go to the far corner of the room, never the same size. <code>while</code> runs its block as long as its condition is true: it checks the condition before each round, and stops as soon as it is false. No count to find.",
    hint: "Walk to the wall in front, turn, then walk to the next wall: the same loop twice.",
    task: "# Go to the far corner of the room, on every map",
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
    notes: "The walk of To the wall, twice, in a room whose width and depth change with the map: no count fits both sides of every room, and the learner writes the same loop twice, after a turn. A count that is large enough still passes, guarded by an <code>if</code> as in Decide: <code>while</code> is the shorter way, not the only one.",
  },
};
const wallWalk = () => WALL_WALKS[chosen.walk];

LEVELS.push({
  chapter: "loop-until",
  get name() { return wallWalk().name; },
  get title() { return wallWalk().title; },
  get goal() { return wallWalk().goal; },
  get hint() { return wallWalk().hint; },
  brings: { words: ["while"], commands: [], elements: [] },
  get starting_code() { return `\n${wallWalk().task}\n`; },
  get maps() { return wallWalk().maps; },
  get solution() { return wallWalk().solution; },
  get notes() { return wallWalk().notes; },
});
