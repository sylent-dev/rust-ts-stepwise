// Chapter Calculate (a name to find): +, -, *, /, and the remainder % at its center, which finds
// the multiples, an action every two or every three cells. Between Remember, since it computes
// with variables, and Functions, whose parameters and return need something to compute (decided
// by the owner on 2026-11-28).

// Three first operations, each kept as a level (chosen by the owner on 2026-11-28): the middle
// of a hall, a climb twice as high, the center of a room.

// A hall of three rows, its middle row the robot's, closed by a wall after the cell `last`.
const hallTo = (last, width = 16) => {
  const row = [...Array(width)].map((_, x) => x <= last ? "." : "#").join("");
  return [row, row, row].join("\n");
};

LEVELS.push({
  chapter: "calculate",
  name: "halfway",
  title: "Halfway",
  goal: "Walk to the wall, then come back to the square in the middle of the hall. The hall has a different length on each map. <code>/</code> divides a whole number: <code>steps / 2</code> is half of <code>steps</code>.",
  hint: "Count the steps to the wall, turn around, then walk back half of them.",
  brings: { words: ["/"], commands: [], elements: [] },
  starting_code: `
# Stop in the middle of the hall, on every map
`,
  maps: [14, 8, 10].map(last => ({
    terrain: hallTo(last),
    robot: { at: [0, 1], facing: "east" },
    goals: { robot_at: [last / 2, 1] },
  })),
  solution: `
let steps = 0
while front_is_clear():
    forward()
    steps = steps + 1
turn_left()
turn_left()
repeat steps / 2:
    forward()
`,
  notes: "As high as far again, a division in the count of the <code>repeat</code>: no other way finds the middle, which nothing on the map marks but the square. The halls have an even number of steps, so that the middle is a cell; the whole division of the language (<code>7 / 2</code> is <code>3</code>) waits for a level that needs it. The smallest step to the chapter, one new sign.",
});

LEVELS.push({
  chapter: "calculate",
  name: "twice-as-high",
  title: "Twice as high",
  goal: "Walk to the wall, then climb twice as many cells as the robot walked, to the square. The wall is at a different distance on each map. <code>*</code> multiplies: <code>steps * 2</code> is twice <code>steps</code>.",
  hint: "The program of As high as far, the count of the climb multiplied.",
  brings: { words: ["*"], commands: [], elements: [] },
  starting_code: `
# Climb twice as high as the wall is far, on every map
`,
  maps: [2, 4, 3].map(far => ({
    terrain: lCorridor(far, 11),
    robot: { at: [0, 10], facing: "east" },
    goals: { robot_at: [far, 10 - 2 * far] },
  })),
  solution: `
let steps = 0
while front_is_clear():
    forward()
    steps = steps + 1
turn_left()
repeat steps * 2:
    forward()
`,
  notes: "As high as far with one sign more: the repetition of a known level, the operation the most intuitive, after the division of Halfway. The L corridor of As high as far, so that a staircase bumps. Its weakness: two <code>forward()</code> in the climb, or the climb written twice, pass without <code>*</code>.",
});

LEVELS.push({
  chapter: "calculate",
  name: "the-center-of-the-room",
  title: "The center of the room",
  goal: "Find the square in the center of the room, never the same size: measure its width and its depth from the corner, then come back half of each. <code>/</code> divides a whole number: <code>width / 2</code> is half of <code>width</code>.",
  hint: "Two counts, one per side, as in The far corner; then half of each, on the way back.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Find the center of the room, on every map
`,
  maps: [[6, 4], [10, 6], [4, 8]].map(([width, depth]) => ({
    terrain: [...Array(depth + 1)].map(() => ".".repeat(width + 1)).join("\n"),
    robot: { at: [0, 0], facing: "east" },
    goals: { robot_at: [width / 2, depth / 2] },
  })),
  solution: `
let width = 0
while front_is_clear():
    forward()
    width = width + 1
turn_right()
let depth = 0
while front_is_clear():
    forward()
    depth = depth + 1
turn_right()
repeat width / 2:
    forward()
turn_right()
repeat depth / 2:
    forward()
`,
  notes: "The far corner of Loop until, measured: two variables and two divisions, in a room whose both sides change. Rooms of an odd number of cells each way, so that the center is a cell. Fifteen lines, the last level of the division.",
});

// The stripes, drawn for the first comparison of Remember, moved here with the remainder (decided
// by the owner on 2026-11-28): every other cell, % 2.

// The hall of Stripes: three rows, the robot's in the middle, closed by a wall from `wall` on.
const stripesHall = wall => {
  const row = [...Array(16)].map((_, x) => wall !== undefined && x >= wall ? "#" : ".").join("");
  return [row, row, row].join("\n");
};

// The maps of Stripes: the stripes from the cell in front of the robot, its own cell bare, the
// odd cells yellow and the even ones blue.
const STRIPES_MAPS = [undefined, 9, 12].map(wall => ({
  terrain: stripesHall(wall),
  robot: { at: [0, 1], facing: "east" },
  goals: { paints: [...Array((wall ?? 16) - 1)].map((_, index) => index + 1).map(x => ({ color: x % 2 === 1 ? "yellow" : "blue", path: [[x, 1]] })), nothing_else_painted: true },
}));

LEVELS.push({
  chapter: "calculate",
  name: "stripes",
  title: "Stripes",
  goal: "Paint the hall in stripes to the wall, from the cell in front of the robot: that cell yellow, the next blue, and so on. The hall has a different length on each map. <code>%</code> gives the remainder of a division, and <code>==</code> compares two values: <code>step % 2 == 0</code> is true when <code>step</code> is even.",
  hint: "Count the steps in a variable, as in Halfway: a step is even when its remainder by 2 is 0, odd otherwise.",
  brings: { words: ["%", "=="], commands: [], elements: [] },
  starting_code: `
# Paint the hall in yellow and blue stripes, on every map
`,
  maps: STRIPES_MAPS,
  solution: `
let step = 0
while front_is_clear():
    forward()
    step = step + 1
    if step % 2 == 0:
        start_painting(blue)
    else:
        start_painting(yellow)
    stop_painting()
`,
  notes: "The loop of Every third cell, which comes next, its test on 2: a step, a count, a test, a stamp, the brush put down and lifted at once as in Mark the doors. <code>% 2</code> first, since its two remainders are two colors that an <code>if</code> and its <code>else</code> cover, and every learner knows even and odd from school; <code>% 3</code> has three remainders of which one counts (the owner, 2026-11-29, who kept this order). The robot's cell stays bare, the stripes starting in front of it. No <code>while true</code> and no <code>break</code>: the remainder is the one difficulty. Chosen by the owner on 2026-11-29 over the brush kept down, which paints each cell the wrong color before the right one, and over the level as drawn first, whose <code>while true</code>, <code>break</code> and color changed before each step made it the biggest step of the chapter (the review of 2026-11-29). Stripes unrolled by hand, yellow, a step, blue, a step, pass too: no map can stop them, and the goal names <code>%</code>.",
});

// Four more levels of the remainder (chosen by the owner on 2026-11-28): an action every three
// cells, the colors taking turns, the parity of a count, and fizz buzz, the showcase and the teaser
// of the game. The dots around a room and the dashes went to Challenges.

// A hall of painted cells that ends on a corridor across it, up and down.
const voteHall = () => {
  const across = [...Array(12)].map((_, x) => x === 11 ? "." : "#").join("");
  return [across, across, ".".repeat(12), across, across].join("\n");
};

// One dot of each color on the cells of the middle row given for it.
const dotsOf = colors => Object.entries(colors).flatMap(([color, cells]) => cells.map(x => ({ color, path: [[x, 1]] })));

LEVELS.push({
  chapter: "calculate",
  name: "every-third-cell",
  title: "Every third cell",
  goal: "Walk to the wall and paint every third cell blue, the cell in front of the robot being the first. The hall has a different length on each map. A click in the margin, left of a line number, sets a breakpoint there, and <b>F9</b> on the line of the cursor: the program pauses each time it reaches that line.",
  hint: "Count the steps in a variable, and paint the cell when the count is a multiple of 3: its remainder by 3 is 0.",
  brings: { words: [], commands: [["Toggle breakpoint", "F9"]], elements: [] },
  starting_code: `
# Paint every third cell blue, on every map
`,
  maps: [15, 10, 13].map(last => ({
    terrain: hallTo(last),
    robot: { at: [0, 1], facing: "east" },
    goals: { paints: dotsOf({ blue: [...Array(Math.floor(last / 3))].map((_, index) => 3 * (index + 1)) }), nothing_else_painted: true },
  })),
  solution: `
let step = 0
while front_is_clear():
    forward()
    step = step + 1
    if step % 3 == 0:
        start_painting(blue)
        stop_painting()
`,
  notes: "The loop of Stripes, its test on 3 and one case only: an action every three cells, the multiples that the owner named (2026-11-28). The smallest step after Stripes, the same lines but one. It brings the breakpoints: one on the line that paints pauses the program at each dot, the tab Variables showing <code>step</code>, a multiple of 3 each time (the commands of the screen spread where each becomes useful, decided by the owner on 2026-11-29).",
});

LEVELS.push({
  chapter: "calculate",
  name: "red-then-yellow",
  title: "Red, then yellow",
  goal: "Walk to the wall and paint every third cell, the cell in front of the robot being the first: the first dot red, the next yellow, then red again, and so on. The hall has a different length on each map.",
  hint: "Two counts: the steps, whose remainder by 3 says where to paint, and the dots painted, whose remainder by 2 says the color.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Every third cell, red then yellow, on every map
`,
  maps: [15, 10, 13].map(last => {
    const thirds = [...Array(Math.floor(last / 3))].map((_, index) => 3 * (index + 1));
    return {
      terrain: hallTo(last),
      robot: { at: [0, 1], facing: "east" },
      goals: { paints: dotsOf({ red: thirds.filter((_, index) => index % 2 === 0), yellow: thirds.filter((_, index) => index % 2 === 1) }), nothing_else_painted: true },
    };
  }),
  solution: `
let step = 0
let dots = 0
while front_is_clear():
    forward()
    step = step + 1
    if step % 3 == 0:
        if dots % 2 == 0:
            start_painting(red)
        else:
            start_painting(yellow)
        stop_painting()
        dots = dots + 1
`,
  notes: "The owner's idea (2026-11-28): every third cell, the colors taking turns, a remainder in a remainder. Two counts, or one with the division of Halfway, <code>(step / 3) % 2</code>, which the learner may find. The red back after a long while. Every third cell and Stripes in one program.",
});

LEVELS.push({
  chapter: "calculate",
  name: "odd-or-even",
  title: "Odd or even",
  goal: "Count the red cells of the hall, then go up the corridor at its end when the count is even, down when it is odd: a different number of red cells on each map. <code>here_is(red)</code> is true when the cell of the robot is red.",
  hint: "Count the red cells as the robot steps onto them; at the end of the hall, a count is even when its remainder by 2 is 0.",
  brings: { words: ["here_is()"], commands: [], elements: [] },
  starting_code: `
# Up when the red cells are even, down when odd, on every map
`,
  maps: [
    { reds: [2, 5, 8], blues: [4], up: false },
    { reds: [1, 4, 6, 9], blues: [2], up: true },
    { reds: [3, 7], blues: [5, 9], up: true },
  ].map(({ reds, blues, up }) => ({
    terrain: voteHall(),
    robot: { at: [0, 2], facing: "east" },
    paints: [...reds.map(x => ({ color: "red", path: [[x, 2]] })), ...blues.map(x => ({ color: "blue", path: [[x, 2]] }))],
    goals: { robot_at: [11, up ? 0 : 4] },
  })),
  solution: `
let reds = 0
while front_is_clear():
    forward()
    if here_is(red):
        reds = reds + 1
if reds % 2 == 0:
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
`,
  notes: "The remainder as a test on a count rather than on the steps: even or odd decides the way, a mix of Decide, Loop until and Remember. The blue cells catch a program that counts every painted cell, on maps 1 and 2. It brings <code>here_is()</code>, the color of the robot's own cell, which no level had needed since the majority was set aside.",
});

// A level of the comparisons between two counts (the review of 2026-11-29): until here, `<` came
// once, at The third door, which passes without it, and `>`, `<=`, `>=` and `!=` nowhere. Three
// ideas to compare (the tabs of the page), each of them comparing two numbers that the maps change.

// A hall of one row, the map's edges its walls.
const oneRow = length => ".".repeat(length);

const COMPARE = {
  majority: {
    name: "the-majority",
    title: "The majority",
    goal: "Count the red cells and the blue cells of the hall, then go up the corridor at its end when there are more red cells than blue ones, down otherwise: a different number of each on every map. <code>reds &gt; blues</code> is true when <code>reds</code> is greater than <code>blues</code>.",
    hint: "Two counts, one per color. As many red cells as blue ones is not more red.",
    starting: `
# Up when the red cells are more than the blue ones, down otherwise, on every map
`,
    maps: [
      { reds: [2, 5, 9], blues: [3, 7], up: true },
      { reds: [6], blues: [2, 9], up: false },
      { reds: [1, 4, 10], blues: [3, 6, 8], up: false },
    ].map(({ reds, blues, up }) => ({
      terrain: voteHall(),
      robot: { at: [0, 2], facing: "east" },
      paints: [...reds.map(x => ({ color: "red", path: [[x, 2]] })), ...blues.map(x => ({ color: "blue", path: [[x, 2]] }))],
      goals: { robot_at: [11, up ? 0 : 4] },
    })),
    solution: `
let reds = 0
let blues = 0
while front_is_clear():
    forward()
    if here_is(red):
        reds = reds + 1
    else if here_is(blue):
        blues = blues + 1
if reds > blues:
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
`,
    notes: "The majority set aside for the first comparison of Remember, back in the hall of Odd or even, <code>here_is()</code> being known: one idea more, a second count and <code>&gt;</code> between the two, never a number written in the program. Map 3 has as many red cells as blue ones, and goes down: <code>&gt;=</code> fails there, the difference between greater and greater or equal, the bug that a developer meets at every border. The maps catch a test on one count alone (<code>reds &gt; 2</code> on map 3, <code>blues &lt; 3</code> on map 2), the parity of Odd or even (map 2) and the color of the first or of the last dot (map 3). Its weakness: the hall and the corridors of the level before, the step between them one count. The recommendation.",
  },
  longer: {
    name: "the-longer-side",
    title: "The longer side",
    goal: "Go to the end of the longer side of the hall: the robot stands at a different place on each map. Measure the side in front, come back, measure the other, then compare: <code>left &gt; right</code> is true when <code>left</code> is greater than <code>right</code>.",
    hint: "Back by as many steps as the first side measured, the robot measures the second from where it started, and ends at its end.",
    starting: `
# Go to the end of the longer side, on every map
`,
    maps: [[13, 4], [12, 8], [15, 9]].map(([length, at]) => ({
      terrain: oneRow(length),
      robot: { at: [at, 0], facing: "west" },
      goals: { robot_at: [at > length - 1 - at ? 0 : length - 1, 0] },
    })),
    solution: `
let left = 0
while front_is_clear():
    forward()
    left = left + 1
turn_left()
turn_left()
repeat left:
    forward()
let right = 0
while front_is_clear():
    forward()
    right = right + 1
if left > right:
    turn_left()
    turn_left()
    while front_is_clear():
        forward()
`,
    notes: "Two measures of Loop until, the way back of Copy the length between them, and the comparison of two lengths that the robot walks: the most visible of the three, and a mix of three chapters. The robot ends at the end of the right side whatever it finds, and goes back only when the left is longer. Its weaknesses: no map has two sides alike, so <code>&gt;=</code> passes; sixteen lines, half of them for walking back; and a robot that tries one step on each side, then two, and so on, finds the shorter side first without a comparison, a harder program but one that passes.",
  },
  longest: {
    name: "the-longest-stripe",
    title: "The longest stripe",
    goal: "Walk to the wall, then print the length of the longest red stripe of the hall: the stripes change on each map. <code>stripe &gt; longest</code> is true when <code>stripe</code> is greater than <code>longest</code>.",
    hint: "Two counts: the stripe under way, back to 0 off the red, and the longest so far, which the stripe replaces once it is greater.",
    starting: `
# Print the length of the longest red stripe, on every map
`,
    maps: [
      { last: 13, stripes: [[1, 2], [4, 7], [9, 9]], longest: 4 },
      { last: 11, stripes: [[2, 4], [6, 6], [8, 10]], longest: 3 },
      { last: 15, stripes: [[1, 1], [3, 4], [6, 10], [12, 13]], longest: 5 },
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
    notes: "The record, the classic of the programming lessons after the count: the longest so far, replaced by a greater one, here in paint, and printed, the goal of the console of The center, measured, met earlier. The longest stripe stands in the middle on maps 1 and 3, and map 2 has two of the same length, the first and the last: neither the first stripe nor the last one gives the answer on every map. Its weaknesses: two ideas at once, a count that goes back to 0 and a record; <code>&gt;=</code> passes too; and the console becomes the goal here, before the level of Functions which brings it.",
  },
};
const compareLevel = () => COMPARE[chosen.compare];

LEVELS.push({
  chapter: "calculate",
  open: true,
  get name() { return compareLevel().name; },
  get title() { return compareLevel().title; },
  get goal() { return compareLevel().goal; },
  get hint() { return compareLevel().hint; },
  brings: { words: [">"], commands: [], elements: [] },
  get starting_code() { return compareLevel().starting; },
  get maps() { return compareLevel().maps; },
  get solution() { return compareLevel().solution; },
  get notes() { return compareLevel().notes; },
});

LEVELS.push({
  chapter: "calculate",
  name: "fizz-buzz",
  title: "Fizz buzz",
  goal: "Number the cells of the hall, the cell in front of the robot being 1, and paint a multiple of 3 yellow, a multiple of 5 blue, and a multiple of both red. The hall has a different length on each map.",
  hint: "Test the multiple of both first: it is a multiple of 3 too.",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Paint the multiples of 3, of 5 and of both, on every map
`,
  maps: [15, 10, 12].map(last => {
    const multiples = factor => [...Array(last)].map((_, index) => index + 1).filter(number => number % factor === 0);
    return {
      terrain: hallTo(last),
      robot: { at: [0, 1], facing: "east" },
      goals: {
        paints: dotsOf({
          red: multiples(15),
          yellow: multiples(3).filter(number => number % 5 !== 0),
          blue: multiples(5).filter(number => number % 3 !== 0),
        }),
        nothing_else_painted: true,
      },
    };
  }),
  solution: `
let number = 0
while front_is_clear():
    forward()
    number = number + 1
    if number % 3 == 0 and number % 5 == 0:
        start_painting(red)
        stop_painting()
    else if number % 3 == 0:
        start_painting(yellow)
        stop_painting()
    else if number % 5 == 0:
        start_painting(blue)
        stop_painting()
`,
  notes: "The classic of the programming lessons, in paint: two remainders, <code>and</code>, and the order of the cases of <code>else if</code>, the multiple of both tested first, or it is painted yellow. The red cell, 15, only on map 1. Thirteen lines, a mix of Combine, Decide and the chapter: its last level, the showcase of the free game and its teaser, a test of the job interviews that the robot paints cell after cell (chosen by the owner on 2026-11-28).",
});
