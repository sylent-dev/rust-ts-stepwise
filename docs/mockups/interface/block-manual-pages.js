// The content of the manual drawn in the mock-up: its ten sections, and the section Commands in full,
// from the built-in functions of specs.md. Each entry has an example, played on a small map by
// block-manual.js: `trace` lists the steps of the example, [index of its line, action or null].
// The actions: forward, left, right, paint:<r|y|b>, stop, erase, unerase, pick, drop, print:<text>.

const MANUAL_SECTIONS = ["Your first program", "Commands", "Indentation and blocks", "Conditions", "Loops", "Variables", "Functions", "Conventions", "Errors", "The map"];

const MANUAL_FLOOR = [".....", ".....", "....."];
const MANUAL_RED_ROW = [".....", "rrrrr", "....."];
const MANUAL_RED_LINKS = pathLinks("0,1", "1,1", "2,1", "3,1", "4,1");
const MANUAL_REPEAT = (times, steps) => Array.from({ length: times }, () => steps).flat();

const MANUAL_COMMANDS = [
  { category: "Move", entries: [
    { id: "forward", names: ["forward()"], text: "Moves the robot one cell forward.",
      lines: ["forward()", "forward()", "turn_left()", "forward()"],
      map: { rows: MANUAL_FLOOR, robot: [0, 2, "east"] },
      trace: [[0, "forward"], [1, "forward"], [2, "left"], [3, "forward"]] },
    { id: "turn_left", names: ["turn_left()"], text: "Turns the robot a quarter turn to its left, on its cell.",
      lines: ["turn_left()", "forward()", "turn_left()", "forward()"],
      map: { rows: MANUAL_FLOOR, robot: [3, 2, "east"] },
      trace: [[0, "left"], [1, "forward"], [2, "left"], [3, "forward"]] },
    { id: "turn_right", names: ["turn_right()"], text: "Turns the robot a quarter turn to its right, on its cell.",
      lines: ["repeat 4:", "    forward()", "    turn_right()"],
      map: { rows: MANUAL_FLOOR, robot: [1, 0, "east"] },
      trace: MANUAL_REPEAT(4, [[0, null], [1, "forward"], [2, "right"]]) },
  ] },
  { category: "Paint", text: "The robot holds a brush and an eraser. Once down, a tool works on every cell the robot moves into, until it is lifted; putting one down lifts the other.", entries: [
    { id: "start_painting", names: ["start_painting(color)"], text: "Puts the brush down with the color: paints the robot’s cell at once, then every cell it moves into, over any paint already there. Called while painting, it changes the color.",
      lines: ["start_painting(blue)", "forward()", "forward()", "start_painting(red)", "forward()"],
      map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"] },
      trace: [[0, "paint:b"], [1, "forward"], [2, "forward"], [3, "paint:r"], [4, "forward"]] },
    { id: "stop_painting", names: ["stop_painting()"], text: "Lifts the brush: the robot moves on without painting.",
      lines: ["start_painting(yellow)", "forward()", "stop_painting()", "forward()", "forward()"],
      map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"] },
      trace: [[0, "paint:y"], [1, "forward"], [2, "stop"], [3, "forward"], [4, "forward"]] },
    { id: "start_erasing", names: ["start_erasing()"], text: "Puts the eraser down: erases the paint on the robot’s cell at once, then on every cell it moves into.",
      lines: ["forward()", "start_erasing()", "forward()", "forward()"],
      map: { rows: MANUAL_RED_ROW, links: MANUAL_RED_LINKS, robot: [0, 1, "east"] },
      trace: [[0, "forward"], [1, "erase"], [2, "forward"], [3, "forward"]] },
    { id: "stop_erasing", names: ["stop_erasing()"], text: "Lifts the eraser: the robot moves on without erasing.",
      lines: ["start_erasing()", "forward()", "stop_erasing()", "forward()"],
      map: { rows: MANUAL_RED_ROW, links: MANUAL_RED_LINKS, robot: [0, 1, "east"] },
      trace: [[0, "erase"], [1, "forward"], [2, "unerase"], [3, "forward"]] },
  ] },
  { category: "Carry", text: "The robot carries one item at a time, in the bay at its back.", entries: [
    { id: "pick_up", names: ["pick_up()"], text: "Picks up the item on the robot’s cell.",
      lines: ["forward()", "forward()", "pick_up()", "forward()"],
      map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"], items: ["2,1"] },
      trace: [[0, "forward"], [1, "forward"], [2, "pick"], [3, "forward"]] },
    { id: "drop", names: ["drop()"], text: "Drops the item that the robot carries, on its cell.",
      lines: ["pick_up()", "forward()", "forward()", "forward()", "drop()", "forward()"],
      map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"], items: ["0,1"], slots: ["3,1"] },
      trace: [[0, "pick"], [1, "forward"], [2, "forward"], [3, "forward"], [4, "drop"], [5, "forward"]] },
  ] },
  { category: "Sense", text: "The sensors look around the robot without moving it. Each one gives <code>true</code> or <code>false</code>, for an <code>if</code> or a <code>while</code>.", entries: [
    { id: "is_clear", names: ["front_is_clear()", "left_is_clear()", "right_is_clear()"], text: "<code>true</code> when the cell on that side of the robot is free: the robot can move into it. <code>false</code> for a wall or the edge of the map.",
      lines: ["while left_is_clear():", "    forward()"],
      map: { rows: ["...##", ".....", "....."], robot: [0, 1, "east"] },
      trace: [[0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "forward"], [0, null]] },
    { id: "here_is", names: ["here_is(color)"], text: "<code>true</code> when the robot’s cell has the color given.",
      lines: ["while not here_is(red):", "    forward()"],
      map: { rows: ["...r.", "...r.", "...r."], robot: [0, 1, "east"] },
      trace: [[0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "forward"], [0, null]] },
    { id: "front_is", names: ["front_is(color)", "left_is(color)", "right_is(color)"], text: "<code>true</code> when the cell on that side of the robot has the color given; <code>false</code> for a wall or the edge of the map.",
      lines: ["while not front_is(blue):", "    forward()", "turn_left()"],
      map: { rows: [".....", "....b", "....."], robot: [0, 1, "east"] },
      trace: [[0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [2, "left"]] },
    { id: "item_here", names: ["item_here()", "item_in_front()"], text: "<code>true</code> when the robot’s cell, or the cell in front of it, has an item.",
      lines: ["while not item_in_front():", "    forward()", "forward()", "pick_up()"],
      map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"], items: ["3,1"] },
      trace: [[0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [2, "forward"], [3, "pick"]] },
    { id: "is_carrying", names: ["is_carrying()"], text: "<code>true</code> when the robot carries an item.",
      lines: ["forward()", "if not is_carrying():", "    pick_up()", "forward()"],
      map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"], items: ["1,1"] },
      trace: [[0, "forward"], [1, null], [2, "pick"], [3, "forward"]] },
    { id: "is_painting", names: ["is_painting()", "is_erasing()"], text: "<code>true</code> when the brush, or the eraser, is down.",
      lines: ["start_painting(red)", "forward()", "if is_painting():", "    stop_painting()", "forward()"],
      map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"] },
      trace: [[0, "paint:r"], [1, "forward"], [2, null], [3, "stop"], [4, "forward"]] },
  ] },
  { category: "Write", entries: [
    { id: "print", names: ["print(value, …)"], text: "Writes its values in the console, separated by spaces, on one line.",
      lines: ["let distance = 0", "repeat 3:", "    forward()", "    distance = distance + 1", 'print("Distance:", distance)'],
      map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"] },
      trace: [[0, null], ...MANUAL_REPEAT(3, [[1, null], [2, "forward"], [3, null]]), [4, "print:Distance: 3"]] },
  ] },
  { category: "Colors", text: "The three colors of the paint.", entries: [
    { id: "colors", names: ["red", "yellow", "blue"], keys: "paint color", text: "A color is a value, written without quotes. Give it to <code>start_painting()</code>, <code>here_is()</code> and the other sensors of color.",
      lines: ["start_painting(red)", "forward()", "start_painting(yellow)", "forward()", "start_painting(blue)", "forward()"],
      map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"] },
      trace: [[0, "paint:r"], [1, "forward"], [2, "paint:y"], [3, "forward"], [4, "paint:b"], [5, "forward"]] },
  ] },
];

// The whole manual as the search reads it: each section, its parts, and the entries of a part, named as
// their headings write them, a word of code between backticks; an entry of several names is one
// result per name (`left_is_clear()` leads to its entry). Read from the files of web/manual/en/.
const MANUAL_OUTLINE = [
  ["Your first program", [["One instruction per line", []], ["From top to bottom", []], ["Comments", []], ["The keyboard", []]]],
  ["Commands", [
    ["Move", ["`forward()`", "`turn_left()`", "`turn_right()`"]],
    ["Paint", ["`start_painting(color)`", "`stop_painting()`", "`start_erasing()`", "`stop_erasing()`"]],
    ["Carry", ["`pick_up()`", "`drop()`"]],
    ["Sense", ["`front_is_clear()`", "`left_is_clear()`", "`right_is_clear()`", "`here_is(color)`", "`front_is(color)`", "`left_is(color)`", "`right_is(color)`", "`item_here()`", "`item_in_front()`", "`is_carrying()`", "`is_painting()`", "`is_erasing()`"]],
    ["Write", ["`print(value, …)`"]],
    ["Colors", ["`red`", "`yellow`", "`blue`"]],
  ]],
  ["Indentation and blocks", [["The colon", []], ["Four spaces", []], ["Blocks in blocks", []]]],
  ["Conditions", [["`if`", []], ["`else`", []], ["`else if`", []], ["`true` and `false`", []], ["Comparisons", []], ["`and`, `or`, `not`", []]]],
  ["Loops", [["`repeat`", []], ["`while`", []], ["`break`", []], ["A program that never ends", []]]],
  ["Variables", [["`let`", []], ["Changing a value", []], ["Computing", []], ["Where a variable exists", []]]],
  ["Functions", [["`function`", []], ["Parameters", []], ["`return`", []], ["Define before calling", []]]],
  ["Conventions", [["Names in snake_case", []], ["Clear names", []], ["Four spaces", []], ["One idea per function", []], ["Comments", []]]],
  ["Errors", [
    ["Reading an error", []],
    ["The families", []],
    ["`SyntaxError`", ["A missing `:`", "`=` where `==` compares", "`else` without its `if`", "A `(` not closed", "A word of another language"]],
    ["`IndentationError`", ["An indentation of the wrong size", "A tab character", "A block left empty"]],
    ["`NameError`", ["A misspelled name", "A variable used before its `let`", "A variable used after its block", "A call above its definition", "A name not in snake_case"]],
    ["`TypeError`", ["A text joined to a number", "A condition that is not a boolean", "A wrong number of values", "A function without its parentheses"]],
    ["`ValueError`", ["Dividing by zero"]],
    ["`RecursionError`", ["A function that calls itself without end"]],
    ["`RobotError`", ["A wall in the way", "Nothing to pick up", "An item already carried"]],
  ]],
  ["The map", [
    ["Floor and walls", ["Floor", "Wall"]],
    ["Paint", ["Paint", "Painted passages"]],
    ["Items", ["Item"]],
    ["The robot", ["Robot"]],
    ["Goals", ["Square", "Paint to do", "Item slot", "Goal not met"]],
  ]],
];

// What the search looks into, in the order of the manual: each section (depth 0), part (1) and entry
// (2), with the sections and the part it lies in. `target` is the entry of 2. Commands a result opens,
// the one section drawn in full in a window.
const MANUAL_INDEX = MANUAL_OUTLINE.flatMap(([title, parts], index) => {
  const section = `${index + 1}. ${title}`;
  return [{ depth: 0, section, name: section },
    ...parts.flatMap(([part, entries]) => [{ depth: 1, section, part, name: part },
      ...entries.map(name => ({ depth: 2, section, part, name,
        target: index === 1 ? MANUAL_COMMANDS.find(({ category }) => category === part)?.entries.find(entry => entry.names.includes(name.replaceAll("`", "")))?.id : undefined }))])];
});

// Examples of 4. Conditions and 7. Functions, from the shortest to the longest, beside the map of 15 cells,
// as high as 6 lines of code: the longer ones show the map centered in its side.
const MANUAL_TALL_EXAMPLES = [
  { id: "tall-if", title: "if", text: "Shorter than its map: the code takes the height of the map.",
    lines: ["if front_is_clear():", "    forward()", "turn_right()", "if front_is_clear():", "    forward()"],
    map: { rows: [".....", ".....", "..#.."], robot: [1, 1, "east"] },
    trace: [[0, null], [1, "forward"], [2, "right"], [3, null]] },
  { id: "tall-comparisons", title: "Comparisons", text: "Six lines, a little taller than its map.",
    lines: ["let distance = 0", "repeat 4:", "    forward()", "    distance = distance + 1", "    if distance > 2:", "        start_painting(red)"],
    map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"] },
    trace: [[0, null], [1, null], [2, "forward"], [3, null], [4, null], [1, null], [2, "forward"], [3, null], [4, null],
      [1, null], [2, "forward"], [3, null], [4, null], [5, "paint:r"], [1, null], [2, "forward"], [3, null], [4, null], [5, "paint:r"], [1, null]] },
  { id: "tall-parameters", title: "Parameters", text: "Nine lines.",
    lines: ["function paint_here(color):", "    start_painting(color)", "    stop_painting()", "", "paint_here(red)", "forward()", "paint_here(blue)", "forward()", "paint_here(yellow)"],
    map: { rows: MANUAL_FLOOR, robot: [1, 1, "east"] },
    trace: [[4, null], [1, "paint:r"], [2, "stop"], [4, null], [5, "forward"], [6, null], [1, "paint:b"], [2, "stop"], [6, null], [7, "forward"], [8, null], [1, "paint:y"], [2, "stop"], [8, null]] },
  { id: "tall-define", title: "Define before calling", text: "Twelve lines, the longest of the manual for now.",
    lines: ["function turn_around():", "    turn_left()", "    turn_left()", "", "function step_back():", "    turn_around()", "    forward()", "    turn_around()", "", "forward()", "forward()", "step_back()"],
    map: { rows: MANUAL_FLOOR, robot: [0, 1, "east"] },
    trace: [[9, "forward"], [10, "forward"], [11, null], [5, null], [1, "left"], [2, "left"], [5, null], [6, "forward"], [7, null], [1, "left"], [2, "left"], [7, null], [11, null]] },
];

// The example of and, or, not in 4. Conditions, under its truth tables.
const MANUAL_AND_EXAMPLE = { id: "and-or-not", lines: ["while not front_is(red) and not front_is(blue):", "    forward()"],
  map: { rows: [".....", "...b.", "....."], robot: [0, 1, "east"] },
  trace: [[0, null], [1, "forward"], [0, null], [1, "forward"], [0, null]] };
