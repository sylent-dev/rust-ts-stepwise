// The section 9. Errors (step 22c3b): how to read an error, a table of the families, then a part per
// family with its common errors. Decided by the owner on 2026-12-09: the console across the whole width
// of an example with an error, its lines numbered; a family on each error, as Python names its errors
// and writes them (`NameError: …`, block-panels.js), without a code (E012), too heavy for a learner;
// each error an entry, its name in the margin, its fix told; a table of the families; the examples of
// the errors in 9. Errors alone. Its texts are those of the mock-up, an entry per family; the manual
// writes its own, the 22 common errors.

// ——— The families ———

// Seven families, as Python names its errors, the robot's own last; `when`: where the checks or the run
// find them. The internal error, never one of the program, has none.
const ERROR_FAMILIES = {
  syntax: { name: "SyntaxError", when: "Found before running" },
  indentation: { name: "IndentationError", when: "Found before running" },
  name: { name: "NameError", when: "Found before running" },
  type: { name: "TypeError", when: "Found before running when Stepwise sees it in the code, while running otherwise" },
  value: { name: "ValueError", when: "Found before running when Stepwise sees it in the code, while running otherwise" },
  recursion: { name: "RecursionError", when: "Found while running" },
  robot: { name: "RobotError", when: "Found while running" },
};
const errorFamily = family => ERROR_FAMILIES[family].name;
const errorFamilyTitle = family => `<code>${errorFamily(family)}</code>`;

// ——— The examples with an error ———

// `error`: its family, as Python names it, its line and, for one that the checks find, the place of its
// wave (`col` from 1, `length`); its two sentences, as errors.ftl writes them.
const ERRORS_FLOOR = [".....", ".....", "....."];
const ERRORS_WALL = [".....", "....#", "....."];

// `error`: its family, as Python names it, its line and, for one that the checks find, the place of its
// wave (`col` from 1, `length`); its two sentences, as errors.ftl writes them.
const ERRORS_EXAMPLES = [
  { id: "errors-typo", lines: ["forward()", "foward()"],
    error: { family: "NameError", when: "checks", line: 1, col: 1, length: 6, title: "No function is named foward.", rule: "A call needs a function: a command, or one defined above it." } },
  { id: "errors-wall", lines: ["repeat 4:", "    forward()"],
    map: { rows: ERRORS_WALL, robot: [0, 1, "east"] },
    trace: [[0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "fail"]],
    error: { family: "RobotError", when: "run", line: 1, title: "The robot bumped into a wall.", rule: "forward() needs a free cell in front of the robot." } },
  { id: "errors-colon", lines: ["repeat 3", "    forward()"],
    error: { family: "SyntaxError", when: "checks", line: 0, col: 9, length: 1, title: "A ':' is missing at the end of the line.", rule: "A line that opens a block, with if, else, while, repeat or function, ends with ':'." } },
  { id: "errors-indent", lines: ["repeat 2:", "   forward()"],
    error: { family: "IndentationError", when: "checks", line: 1, col: 1, length: 3, title: "This line is indented by 3 spaces, not 0 or 4.", rule: "A block is indented by exactly four more spaces than the line that opens it." } },
  { id: "errors-before-let", lines: ["print(distance)", "let distance = 3"],
    error: { family: "NameError", when: "checks", line: 0, col: 7, length: 8, title: "distance is used before its let, which is on line 2.", rule: "A variable exists from its let to the end of its block." } },
  { id: "errors-join", lines: ["let distance = 3", 'print("Distance: " + distance)'],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: [[0, null], [1, "fail"]],
    error: { family: "TypeError", when: "run", line: 1, title: "'+' has a text on its left and a number on its right.", rule: "'+' adds two numbers or joins two texts." } },
  { id: "errors-zero", lines: ["let rows = 0", "print(12 / rows)"],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: [[0, null], [1, "fail"]],
    error: { family: "ValueError", when: "run", line: 1, title: "The program divided by zero.", rule: "'/' and '%' need a number other than 0 on their right." } },
  { id: "errors-pick", lines: ["forward()", "pick_up()"],
    map: { rows: ERRORS_FLOOR, robot: [0, 1, "east"], items: ["2,1"] },
    trace: [[0, "forward"], [1, "fail"]],
    error: { family: "RobotError", when: "run", line: 1, title: "There is nothing to pick up here.", rule: "pick_up() needs an item on the robot’s cell." } },
];
manualRegister(...ERRORS_EXAMPLES);
const errorsExample = id => manualExample(MANUAL_ENTRIES[id]);

// ——— The parts and their entries ———

// The families in 9. Errors: what each one is about, and the common errors drawn here, one or two.
const ERRORS_PARTS = {
  syntax: { text: "The writing of the program: a sign missing or out of place, a word that is not of Stepwise.",
    entries: [{ name: "A missing <code>:</code>", example: "errors-colon",
      text: "A line that opens a block ends with <code>:</code>. Here, the line of <code>repeat</code> has none: its block is not a block.",
      fix: "The <code>:</code> goes at the end of the line that opens the block: <code>repeat 3:</code>." }] },
  indentation: { text: "The spaces at the start of a line, which place it in a block.",
    entries: [{ name: "An indentation of the wrong size", example: "errors-indent",
      text: "Each line of a block is indented by exactly four more spaces than the line that opens it. Here, three.",
      fix: "Four spaces, which <b>Tab</b> writes: a pasted tab character or another number of spaces is refused." }] },
  name: { text: "A name that does not exist where it is used: a typo, a variable used before its <code>let</code> or after its block, a function called above its definition.",
    entries: [{ name: "A variable used before its <code>let</code>", example: "errors-before-let",
      text: "A variable exists from its <code>let</code> on. Here, <code>print()</code> reads <code>distance</code> one line too early.",
      fix: "The <code>let</code> comes above the lines that use the variable." }] },
  type: { text: "A value of the wrong type: a number where a condition needs a boolean, a text joined to a number, a call with a wrong number of values.",
    entries: [{ name: "A text joined to a number", example: "errors-join",
      text: "<code>+</code> adds two numbers or joins two texts, never a text and a number.",
      fix: "<code>print()</code> takes several values, separated by <code>,</code>: <code>print(\"Distance:\", distance)</code>." }] },
  value: { text: "A value of the right type that cannot be used there: a division by zero, a <code>repeat</code> whose count is below zero, a number past the largest one.",
    entries: [{ name: "Dividing by zero", example: "errors-zero",
      text: "No number can be divided by zero. Here, <code>rows</code> is <code>0</code> when <code>/</code> uses it.",
      fix: "The number on the right of <code>/</code> or <code>%</code> is never <code>0</code>: an <code>if</code> can test it first." }] },
  recursion: { text: "A function that calls itself, again and again: Stepwise stops it at 200 calls in progress, one inside the other.",
    entries: [{ name: "A function that calls itself without end",
      text: "A function can call itself, to do a little of the work each time. A function <code>spin()</code> whose block holds <code>turn_left()</code>, then <code>spin()</code>, calls itself after each quarter turn, without end: each call waits for the next one to end, and none ever does.",
      fix: "A function that calls itself needs a situation where it does not. Here, that situation can be <code>turns</code> at <code>0</code>: <code>spin()</code> takes a parameter <code>turns</code>, <code>if turns &gt; 0:</code> goes around its two lines, and the call becomes <code>spin(turns - 1)</code>. Each call then has one turn less to do, and the last one does nothing." }] },
  robot: { text: "A command that the map refuses: a wall in front of the robot, no item to pick up, an item already carried.",
    entries: [{ name: "Nothing to pick up", example: "errors-pick",
      text: "<code>pick_up()</code> needs an item on the robot’s cell. Here, the item is one cell further.",
      fix: "The robot must stand on the cell of the item: <code>item_here()</code> tells whether the robot’s cell has one." }] },
};

// An error of 9. Errors: its name in the margin, as the commands of 2. Commands, what it is about and its
// example beside it, then its fix told in a sentence (chosen by the owner on 2026-12-09, over its name as
// a heading above it and its fix shown as a second example that plays). A recursion without end has no
// example: it would take at least 100 seconds to reach its 200 calls (the owner, 2026-12-10).
const errorsEntry = entry => `<section class="manual-entry errors-entry"><h3 class="manual-sign errors-sign">${entry.name}</h3><div class="manual-about">
  <p>${entry.text}</p>${entry.example ? errorsExample(entry.example) : ""}<p class="errors-fix">${entry.fix}</p></div></section>`;

// A part of 9. Errors per family: when it is found, in the color of the text, then what it is about.
const errorsFamilyPart = family => `<h2 data-anchor="${errorFamily(family)}">${errorFamilyTitle(family)}</h2>
  <p>${ERROR_FAMILIES[family].when}. ${ERRORS_PARTS[family].text}</p>${ERRORS_PARTS[family].entries.map(errorsEntry).join("")}`;

// ——— The table of the families ———

// The common errors of 9. Errors, by family, an entry each (approved by the owner on 2026-12-09, with
// = where == compares, a variable used after its block, a name not in snake_case and a function without
// its parentheses, added to the first list). Their examples stand in 9. Errors alone: a notion of the
// sections 3 to 8 says an error in a sentence, which links to its entry (chosen by the owner on
// 2026-12-09, over the example beside its notion, and both), or to the part of its family when it has
// none of its own (the owner, 2026-12-10).
const ERRORS_COMMON = {
  syntax: ["A missing <code>:</code>", "<code>=</code> where <code>==</code> compares", "<code>else</code> without its <code>if</code>", "A <code>(</code> not closed", "A word of another language"],
  indentation: ["An indentation of the wrong size", "A tab character", "A block left empty"],
  name: ["A misspelled name", "A variable used before its <code>let</code>", "A variable used after its block", "A call above its definition", "A name not in snake_case"],
  type: ["A text joined to a number", "A condition that is not a boolean", "A wrong number of values", "A function without its parentheses"],
  value: ["Dividing by zero"],
  recursion: ["A function that calls itself without end"],
  robot: ["A wall in the way", "Nothing to pick up", "An item already carried"],
};

// The families in a table under Reading an error, a row each: its name, a link to its part, when it is
// found, its common errors, each a link to its entry, one per line (chosen by the owner on 2026-12-09,
// over tiles, tiles grouped by moment or framed, the entries alone, a line of links and On this page).
// The look of the table of 8. Conventions, every column in the color of the text (the owner, 2026-12-10,
// over the column Found in gray).
const errorsLink = name => `<a class="errors-link">${name}</a>`;
const errorsFound = family => ERROR_FAMILIES[family].when.startsWith("Found before running when")
  ? "Before or while running" : ERROR_FAMILIES[family].when.replace("Found b", "B").replace("Found w", "W");
const errorsFamiliesTable = () => `<h2 data-anchor="The families">The families</h2><p>Each family has its part below, with its common errors.</p>
  <table class="errors-table"><thead><tr><th>Family</th><th>Found</th><th>Its common errors</th></tr></thead><tbody>
  ${Object.keys(ERROR_FAMILIES).map(family => `<tr><td>${errorsLink(errorFamilyTitle(family))}</td><td>${errorsFound(family)}</td><td>${ERRORS_COMMON[family].map(errorsLink).join("<br>")}</td></tr>`).join("")}
  </tbody></table>`;

// ——— The page ———

MANUAL_PAGES[9] = {
  anchors: ["Reading an error", "The families", ...Object.values(ERROR_FAMILIES).map(({ name }) => name)],
  article: () => `<h1>9. ${MANUAL_SECTIONS[8]}</h1>
    <p class="manual-lead">An error message says what went wrong in the program, and on which line. Stepwise finds some errors before the program runs, and the others while it runs.</p>
    <h2 data-anchor="Reading an error">Reading an error</h2>
    <p>An error starts with its family, as Python names its errors: <code>NameError</code>, a name that does not exist. Then two sentences: in bold, what happened in this program; under it, the rule of Stepwise, true of every program. <code>Ln 2</code> is the line of the error: on a level, a click on the error in the console puts the cursor there.</p>
    <p>Before the program runs, the checks underline each error with a wavy line, and <b>Run</b> starts nothing while one remains. Here, <code>forward</code> lost a letter.</p>
    ${errorsExample("errors-typo")}
    <p>While the program runs, an error stops it: its line is marked in red, and the map stays as it was at that moment. Here, at the fourth <code>forward()</code>, the robot bumps into the wall.</p>
    ${errorsExample("errors-wall")}
    ${errorsFamiliesTable()}
    ${Object.keys(ERROR_FAMILIES).map(errorsFamilyPart).join("")}`,
};
