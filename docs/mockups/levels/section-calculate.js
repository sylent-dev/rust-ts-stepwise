// Chapter Do the math (Calculate until the names round of 2026-11-29, which named its levels):
// +, -, *, /, and the remainder % at its center, which finds the multiples, an action every two or
// every three cells. Between Count and remember, since it computes with variables, and
// Teach the robot, whose parameters and return need something to compute (decided by the owner
// on 2026-11-28).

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
  title_fr: "À mi-chemin",
  goal: "Walk to the wall, then come back to the square in the middle of the hall. The hall has a different length on each map. <code>/</code> divides a whole number: <code>steps / 2</code> is half of <code>steps</code>.",
  hint: "Watch the robot at the wall with <b>Step</b>: which way does it face before it walks back, and how many steps does it take?",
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
  title_fr: "Deux fois plus haut",
  goal: "Walk to the wall, then climb twice as many cells as the robot walked, to the square. The wall is at a different distance on each map. <code>*</code> multiplies: <code>steps * 2</code> is twice <code>steps</code>.",
  hint: "Press <b>Step</b> to the foot of the climb and look at <code>steps</code> in <b>Variables</b>: how many cells are left to the square?",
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
  name: "right-in-the-middle",
  title: "Right in the middle",
  title_fr: "En plein milieu",
  goal: "Find the square in the center of the room, never the same size: measure its width and its depth from the corner, then come back half of each. <code>/</code> divides a whole number: <code>width / 2</code> is half of <code>width</code>.",
  hint: "At the far corner, which way does the robot face, and which two numbers does <b>Variables</b> show?",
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
  notes: "Corner to corner, measured: two variables and two divisions, in a room whose both sides change. Rooms of an odd number of cells each way, so that the center is a cell. Fifteen lines, the last level of the division.",
});

// Square meters, the owner's idea (2026-11-29): the two measures of Right in the middle,
// multiplied rather than halved, and printed.
LEVELS.push({
  chapter: "calculate",
  name: "square-meters",
  title: "Square meters",
  title_fr: "Mètres carrés",
  goal: "Measure the room on the way to its far corner, then print its area, the number of its cells: a room of 3 rows of 4 cells holds 12. The room has a different size on each map.",
  hint: "Count the cells of one side on the map, then the steps the robot takes along it: are they the same number?",
  brings: { words: [], commands: [], elements: [] },
  starting_code: `
# Print the number of cells of the room, on every map
`,
  maps: [[5, 3], [4, 6], [8, 5]].map(([width, depth]) => ({
    terrain: [...Array(depth)].map(() => ".".repeat(width)).join("\n"),
    robot: { at: [0, 0], facing: "east" },
    goals: { robot_at: [width - 1, depth - 1], last_printed: `${width * depth}` },
  })),
  solution: `
let width = 1
while front_is_clear():
    forward()
    width = width + 1
turn_right()
let depth = 1
while front_is_clear():
    forward()
    depth = depth + 1
print(width * depth)
`,
  notes: "The owner's idea (2026-11-29), after Tell me how far: the two measures of Right in the middle, multiplied rather than halved, and printed. Its trap is the classic one of the developers, the fencepost, off by one: the robot counts steps, the area counts cells, one more on each side. A program that prints <code>width * depth</code> fails every map, and the console shows the number it printed; a count started at 1, the robot's own cell counted, or a <code>+ 1</code> on each side passes. Copy and paste met the same border, the cell of the passage included, without a goal that stopped a learner who missed it. A number typed by hand passes one map at most. The room fills the map, its sides never the same on two maps.",
});

// The stripes, drawn for the first comparison of Count and remember, moved here with the remainder
// (decided by the owner on 2026-11-28): every other cell, % 2.

// The hall of Garland: three rows, the robot's in the middle, closed by a wall from `wall` on.
const stripesHall = wall => {
  const row = [...Array(16)].map((_, x) => wall !== undefined && x >= wall ? "#" : ".").join("");
  return [row, row, row].join("\n");
};

// The maps of Garland: the stripes from the cell in front of the robot, its own cell bare, the
// odd cells yellow and the even ones blue.
const STRIPES_MAPS = [undefined, 9, 12].map(wall => ({
  terrain: stripesHall(wall),
  robot: { at: [0, 1], facing: "east" },
  goals: { paints: [...Array((wall ?? 16) - 1)].map((_, index) => index + 1).map(x => ({ color: x % 2 === 1 ? "yellow" : "blue", path: [[x, 1]] })), nothing_else_painted: true },
}));

LEVELS.push({
  chapter: "calculate",
  name: "garland",
  title: "Garland",
  title_fr: "Guirlande",
  goal: "Paint the hall in stripes to the wall, from the cell in front of the robot: that cell yellow, the next blue, and so on. The hall has a different length on each map. <code>%</code> gives the remainder of a division, and <code>==</code> compares two values: <code>step % 2 == 0</code> is true when <code>step</code> is even.",
  hint: "Press <b>Step</b> and watch <code>step</code> in <b>Variables</b> at each cell: which color goes with an odd number, and which with an even one?",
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
  notes: "The loop of Blue dots, which comes next, its test on 2: a step, a count, a test, a stamp, the brush put down and lifted at once as in Blue doors. <code>% 2</code> first, since its two remainders are two colors that an <code>if</code> and its <code>else</code> cover, and every learner knows even and odd from school; <code>% 3</code> has three remainders of which one counts (the owner, 2026-11-29, who kept this order). The robot's cell stays bare, the stripes starting in front of it. No <code>while true</code> and no <code>break</code>: the remainder is the one difficulty. Chosen by the owner on 2026-11-29 over the brush kept down, which paints each cell the wrong color before the right one, and over the level as drawn first, whose <code>while true</code>, <code>break</code> and color changed before each step made it the biggest step of the chapter (the review of 2026-11-29). The stripes unrolled by hand, yellow, a step, blue, a step, pass too: no map can stop them, and the goal names <code>%</code>.",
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
  name: "blue-dots",
  title: "Blue dots",
  title_fr: "Points bleus",
  goal: "Walk to the wall and paint every third cell blue, the cell in front of the robot being the first. The hall has a different length on each map. A click in the margin, left of a line number, sets a breakpoint there, and <b>F9</b> on the line of the cursor: the program pauses each time it reaches that line.",
  hint: "Put a breakpoint on the line that paints, then press <b>Run</b>: is <code>step</code> a multiple of 3 each time the robot pauses there?",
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
  notes: "The loop of Garland, its test on 3 and one case only: an action every three cells, the multiples that the owner named (2026-11-28). The smallest step after Garland, the same lines but one. It brings the breakpoints: one on the line that paints pauses the program at each dot, the tab Variables showing <code>step</code>, a multiple of 3 each time (the commands of the screen spread where each becomes useful, decided by the owner on 2026-11-29).",
});

LEVELS.push({
  chapter: "calculate",
  name: "red-and-yellow-dots",
  title: "Red and yellow dots",
  title_fr: "Points rouges et jaunes",
  goal: "Walk to the wall and paint every third cell, the cell in front of the robot being the first: the first dot red, the next yellow, then red again, and so on. The hall has a different length on each map.",
  hint: "The colors take turns from one dot to the next: what can the robot count to know which comes next?",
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
  notes: "The owner's idea (2026-11-28): every third cell, the colors taking turns, a remainder in a remainder. Two counts, or one with the division of Halfway, <code>(step / 3) % 2</code>, which the learner may find. The red back after a long while. Blue dots and Garland in one program.",
});

LEVELS.push({
  chapter: "calculate",
  name: "odd-or-even",
  title: "Odd or even",
  title_fr: "Pair ou impair",
  goal: "Count the red cells of the hall, then go up the corridor at its end when the count is even, down when it is odd: a different number of red cells on each map. <code>here_is(red)</code> is true when the cell of the robot is red.",
  hint: "Press <b>Step</b> and watch your count in <b>Variables</b>: does it go up on each red cell, and only there?",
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
  notes: "The remainder as a test on a count rather than on the steps: even or odd decides the way, a mix of three chapters, Look and decide, Keep going, then Count and remember. The blue cells catch a program that counts every painted cell, on maps 1 and 2. It brings <code>here_is()</code>, the color of the robot's own cell, which no level had needed since the majority was set aside.",
});

// A level of the comparisons between two counts (the review of 2026-11-29): until here, `<` came
// once, at Door number three, which passes without it, and `>`, `<=`, `>=` and `!=` nowhere.

LEVELS.push({
  chapter: "calculate",
  name: "the-vote",
  title: "The vote",
  title_fr: "Le vote",
  goal: "Count the red cells and the blue cells of the hall, then go up the corridor at its end when there are more red cells, down when there are more blue ones, and stay between the two when there are as many of each: a different number of each on every map. <code>reds &gt; blues</code> is true when <code>reds</code> is greater than <code>blues</code>.",
  hint: "Run your program on the map where the colors tie: what does the robot do at the end of the hall, and should it turn?",
  brings: { words: [">"], commands: [], elements: [] },
  starting_code: `
# Up when more red, down when more blue, in between when as many, on every map
`,
  maps: [
    { reds: [2, 5, 9], blues: [3, 7], end: 0 },
    { reds: [6], blues: [2, 9], end: 4 },
    { reds: [1, 4, 10], blues: [3, 6, 8], end: 2 },
  ].map(({ reds, blues, end }) => ({
    terrain: voteHall(),
    robot: { at: [0, 2], facing: "east" },
    paints: [...reds.map(x => ({ color: "red", path: [[x, 2]] })), ...blues.map(x => ({ color: "blue", path: [[x, 2]] }))],
    goals: { robot_at: [11, end] },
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
else if blues > reds:
    turn_right()
while front_is_clear():
    forward()
`,
  notes: "The vote, set aside for the first comparison of Count and remember, back in the hall of Odd or even, <code>here_is()</code> being known: one idea more, a second count and <code>&gt;</code> between the two, never a number written in the program. Map 3 has as many red cells as blue ones, and the robot stays at the end of the hall, between the two corridors (the idea of the owner, 2026-11-29): three cases, so that the tie is a case of its own rather than a trap, and <code>&gt;=</code> sends the robot up there, the difference between greater and greater or equal, the bug that a developer meets at every border. The tie needs no line: the robot doesn't turn, and the edge of the map in front of it ends the last loop at once; an <code>else</code> that turns fails there. The maps catch a test on one count alone for the way up (<code>reds &gt; 2</code> on map 3, <code>blues &lt; 3</code> on map 2), the parity of Odd or even (map 2) and the color of the first or of the last dot (map 3); between down and the middle, one count against a number still passes (<code>blues &lt; 3</code>), which three maps, one for each end, cannot stop. Chosen by the owner on 2026-11-29 over The longer side, where <code>&gt;=</code> passed and half of the sixteen lines walked back, and over the longest stripe, a count back to 0 and a record at once, the console a goal before Teach the robot.",
});

LEVELS.push({
  chapter: "calculate",
  name: "fizz-buzz",
  title: "Fizz buzz",
  title_fr: "Fizz buzz",
  goal: "Number the cells of the hall, the cell in front of the robot being 1, and paint a multiple of 3 yellow, a multiple of 5 blue, and a multiple of both red. The hall has a different length on each map.",
  hint: "At the fifteenth cell of map 1, which of your conditions are true, and in which order does your program test them?",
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
  notes: "The classic of the programming lessons, in paint: two remainders, <code>and</code>, and the order of the cases of <code>else if</code>, the multiple of both tested first, or it is painted yellow. The red cell, 15, only on map 1. Thirteen lines, the remainder of the chapter mixed with <code>and</code> and <code>else if</code>: its last level, the showcase of the free game and its teaser, a test of the job interviews that the robot paints cell after cell (chosen by the owner on 2026-11-28).",
});
