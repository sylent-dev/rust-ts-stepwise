// Chapter Challenges (a name to find): every idea mixed, in rules that work on any map. The bolder
// ideas found for break (asked by the owner on 2026-11-28, "en faisant monter la température"),
// kept for the end of the game, after Functions: there they block no level, and a difficulty that
// Loop until would have made a gap too large becomes the finale (decided on 2026-11-28). From the
// closest to what the learner knows to the boldest: the signs, the spiral that grows (moved from
// Remember), the dots around a room and the dashes (moved from Calculate), the snail, the maze.
// To sort again once every chapter is drawn (the owner, 2026-11-28).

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


LEVELS.push({
  chapter: "challenges",
  name: "follow-the-signs",
  title: "Follow the signs",
  goal: "Signs are painted on the floor, different on each map. When the cell in front of the robot holds a sign, yellow turns it to its left, blue to its right, and red stops it. Follow them to the red one.",
  hint: "Each round, one action: stop, turn as the sign in front says, or a step forward when there is no sign.",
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
  notes: "The floor is a program and the robot its interpreter: each color an instruction, red the end of the program, which <code>break</code> says as the first case of the round. The robot reads the sign in front and never steps on it, so the square where it stops leaves the red sign in view. A program of the learner that runs a program of paint, the idea of the whole game seen from inside. The route stays hidden until the run, and crosses itself on map 3. Bold: the learner reads the map as code, which a teacher can take further (draw your own signs).",
});

// A spiral of `sides` sides from its middle, facing east, each side one cell longer and a turn to
// the right after it, then a wall where its next side would start; the map is as large as the
// spiral and its wall.
function growingSpiral(sides) {
  const steps = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const path = [[0, 0]];
  let [x, y] = [0, 0];
  for (let side = 1; side <= sides; side++) {
    const [dx, dy] = steps[(side - 1) % 4];
    for (let step = 0; step < side; step++) path.push([x += dx, y += dy]);
  }
  const [dx, dy] = steps[sides % 4];
  const wall = [x + dx, y + dy];
  const cells = [...path, wall];
  const [left, top] = [Math.min(...cells.map(([cx]) => cx)), Math.min(...cells.map(([, cy]) => cy))];
  const [width, height] = [Math.max(...cells.map(([cx]) => cx)) - left + 1, Math.max(...cells.map(([, cy]) => cy)) - top + 1];
  const shift = ([cx, cy]) => [cx - left, cy - top];
  const [wx, wy] = shift(wall);
  return {
    terrain: [...Array(height)].map((_, row) => [...Array(width)].map((_, column) => column === wx && row === wy ? "#" : ".").join("")).join("\n"),
    robot: { at: shift([0, 0]), facing: "east" },
    goals: { paints: [{ color: "yellow", path: path.map(shift) }], nothing_else_painted: true },
  };
}

LEVELS.push({
  chapter: "challenges",
  name: "the-growing-spiral",
  title: "The growing spiral",
  goal: "Paint the yellow spiral, each side one cell longer than the one before, until the robot faces the wall. The spiral has a different size on each map.",
  hint: "Each round of the loop: a side of as many cells as a variable says, a turn to the right, and one more cell for the next side.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Paint the spiral up to the wall, on every map
`,
  maps: [5, 9, 7].map(growingSpiral),
  solution: `
let side = 1
start_painting(yellow)
while front_is_clear():
    repeat side:
        forward()
    turn_right()
    side = side + 1
`,
  notes: "A variable that changes at each round and counts the inner loop, in a <code>while</code>: three ideas at once, a step too large for the first variables of Remember, where it was drawn first (moved here by the owner on 2026-11-28). Three spirals of 5, 9 and 7 sides, each stopping where a wall faces the robot after its last turn: on one map, a program that wrote each side by hand passed without a variable (seen by the owner). The spiral outward, counting, before the snail inward, reading its own paint.",
});

// Two more uses of the remainder, drawn for Calculate and moved here by the owner on 2026-11-28, so
// that the chapter keeps its length: every third cell around a room, and the dashes.

LEVELS.push({
  chapter: "challenges",
  name: "dots-around-the-room",
  title: "Dots around the room",
  goal: "Walk around the room along its walls, back to the corner the robot started from, and paint every third cell blue, the cell in front of the robot being the first: the dots keep their rhythm past the corners. The room is never the same size.",
  hint: "The loops of Paint the border, and one count of the steps for the whole walk, never started again at a corner.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Every third cell around the room, on every map
`,
  maps: ROOMS.map(({ terrain, corners }) => ({
    terrain,
    robot: { at: corners[0], facing: "east" },
    goals: { paints: ringPath(...corners).filter((_, index) => index > 0 && index % 3 === 0).map(cell => ({ color: "blue", path: [cell] })), nothing_else_painted: true },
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
  notes: "Every third cell with the turns of Paint the border (the owner's idea of a turn, 2026-11-28): the count goes on across the corners, so a count started again at each side breaks the rhythm. The rooms of level 19.",
});

LEVELS.push({
  chapter: "challenges",
  name: "dashes",
  title: "Dashes",
  goal: "Paint a dashed blue line to the wall, two cells painted and one left bare, from the robot's cell on. The hall has a different length on each map.",
  hint: "The brush paints its own cell as soon as it is down: lift it before stepping onto a bare cell, and put it down once the robot stands on the next dash.",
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
  notes: "The owner's idea of dashes rather than dots (2026-11-28): the brush as a mode, a dash a real stroke of two cells. Two tests of the remainder, since <code>start_painting()</code> paints its own cell: lift before the bare cell, put down after it. Subtle; stamping each painted cell passes too, as dots side by side rather than strokes.",
});

LEVELS.push({
  chapter: "challenges",
  name: "the-snail",
  title: "The snail",
  goal: "Paint the whole room blue as a snail does, from its edge to its middle, the room never the same size: walk to the wall or to the paint, turn right, and again, until a turn faces a wall or the paint.",
  hint: "After each turn, look in front: a wall or blue paint there, and the snail is done.",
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
  notes: "A spiral that fills a room of any size, the goal drawing it before the run. Its own paint becomes a wall for the robot, which reads it with the sensors of Decide. Every chapter in six lines: the brush, a <code>while</code> in a <code>while</code>, <code>and not</code> to go on, <code>or</code> to stop, the two faces of one condition as Combine showed them, and <code>break</code> after the turn, where the loop learns that it is done. Bold: two loops one in the other, and conditions that the learner must turn around.",
});

LEVELS.push({
  chapter: "challenges",
  name: "escape-the-maze",
  title: "Escape the maze",
  goal: "Find the red door of the maze, never the same maze, and stop in front of it. The robot keeps a hand on the wall on its right: it turns right whenever it can, goes forward otherwise, and turns left when neither is free.",
  hint: "Each round, one choice: right if it is free, else forward, else a turn to the left. Before it, the red door ends the loop.",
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
  notes: "The rule of the hand on the wall, which finds the exit of any maze without a loop: a real algorithm, said in a sentence by the goal and written by the learner in eight lines, the finale of the game. The robot walks into the dead ends and out again, 40 to 50 moves a maze: the speeds and <b>Instant</b> earn their place. <code>while not front_is(red)</code> passes too, the check at the top of the round; <code>break</code> is one way here, not the only one. The robot stops in front of the door rather than on it: the square of the goal would hide a red cell under it. Bold: the learner trusts a rule rather than a path seen on the map.",
});
