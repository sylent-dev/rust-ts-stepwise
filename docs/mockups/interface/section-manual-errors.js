// Open: the section 9. Errors (step 22c2), its texts and its common errors. Decided by the owner on
// 2026-12-09: the console across the whole width of an example with an error, its lines numbered; a
// family on each error, as Python names its errors and writes them (`NameError: …`, block-panels.js),
// without a code (E012), too heavy for a learner; each error an entry, its name in the margin, its fix
// told; a table of the families; the examples of the errors in 9. Errors alone. Every example plays.

// ——— The families ———

// Seven families, as Python names its errors, the robot's own last; `when`: where the checks or the run
// find them. The internal error, never one of the program, has none.
const ERROR_FAMILIES = {
  syntax: { name: "SyntaxError", when: "Found before running" },
  indentation: { name: "IndentationError", when: "Found before running" },
  name: { name: "NameError", when: "Found before running" },
  type: { name: "TypeError", when: "Found before running when the checks see it, while running otherwise" },
  value: { name: "ValueError", when: "Found while running" },
  recursion: { name: "RecursionError", when: "Found while running" },
  robot: { name: "RobotError", when: "Found while running" },
};
const errorFamily = family => ERROR_FAMILIES[family].name;
const errorFamilyTitle = family => `<code>${errorFamily(family)}</code>`;

// Every error of errors.ftl, by family, its first sentence written with values of an example.
const ERRORS_BY_FAMILY = {
  syntax: ["Expected ':' at the end of the line.", "Something follows the ':' on its line.", "This else follows no if.", "This if already has its else above.",
    "elif is not a word of Stepwise. <i>(and def, var, const, for, continue, pass, none, null)</i>", "&& is not a sign of Stepwise.",
    "This '(' is not closed.", "This ')' closes no '('.", "A value is missing here.", "A ',' comes after the last value.", "This does not fit after what comes before it.",
    "This '=' is inside a value.", "This comparison follows another one.", "not comes right after an operator.", "This text has no closing quote on its line.",
    "\\q means nothing in a text.", "This line holds a single quote.", "The character '$' has no meaning here.", "2nd_row starts with a digit.",
    "A name is missing after let.", "The '=' after the name is missing.", "repeat is a keyword of Stepwise.", "A name is missing after function.",
    "The parentheses after the name are missing.", "This cannot be a parameter.", "This break is in no loop.", "This return is in no function.",
    "This function is defined inside a block.", "This line holds a value alone, which does nothing.", "This expression is nested too deep.", "This block is nested too deep."],
  indentation: ["This line is indented by 3 spaces, not 0 or 4.", "This line holds a tab.", "This line is indented, but no block opens above it.",
    "No line is indented under this line.", "This block holds only comments."],
  name: ["No function is named foward.", "The name stpes does not exist.", "steps is used before its let, on line 4.", "steps is used after the end of its block, which declares it on line 2.",
    "steps is changed, but no variable has this name.", "steps is already declared, on line 1.", "steps is a variable of the main program, used in a function.",
    "paint_row is called on line 1 but defined on line 4.", "A function named paint_row is already defined, on line 1.", "paint_row is the name of a function, defined on line 1.",
    "The function already has a parameter named color.", "forward is a built-in function of Stepwise.", "stepCount is not in snake_case."],
  type: ["'+' has a text on its left and a number on its right.", "This condition is a number, not a boolean.", "This side of and is a number, not a boolean.",
    "not stands in front of a number.", "The count of this repeat is a text, not a number.", "start_painting is given a text, not a color.",
    "paint_side takes 1 value, not 2.", "forward is a function, named without its parentheses.", "steps is a variable, called like a function.", "paint_row does not return a value."],
  value: ["The program divided by zero.", "The count of this repeat is -1, below 0.", "This number is too large.", "This result is beyond what a number holds.",
    "This text would be longer than 1000 characters.", "This line of print would be longer than 1000 characters."],
  recursion: ["200 calls in progress: the limit is reached."],
  robot: ["The robot bumped into a wall.", "There is nothing to pick up here.", "The robot has nothing to drop.", "The robot already carries an item.", "There is already an item here."],
};

const errorsFamilyCards = () => `<div class="errors-cards">${Object.keys(ERROR_FAMILIES).map(family => `<section class="errors-card">
  <h4>${errorFamilyTitle(family)}</h4><p class="errors-when">${ERROR_FAMILIES[family].when}</p>
  <ul>${ERRORS_BY_FAMILY[family].map(title => `<li>${title}</li>`).join("")}</ul>
</section>`).join("")}<section class="errors-card"><h4>No family</h4><p class="errors-when">Never an error of the program</p><ul><li>Stepwise stopped the program by mistake.</li></ul></section></div>`;

// ——— The examples with an error, and 9. Errors ———

const ERRORS_FLOOR = [".....", ".....", "....."];
const ERRORS_WALL = [".....", "....#", "....."];

// `error`: its family, as Python names it, its line and, for one that the checks find, the place of its
// wave (`col` from 1, `length`); its two sentences, as errors.ftl writes them.
const ERRORS_EXAMPLES = [
  { id: "errors-typo", lines: ["forward()", "foward()"],
    error: { family: "NameError", when: "checks", line: 1, col: 1, length: 6, title: "No function is named foward.", rule: "A call needs a function, built in or defined above it." } },
  { id: "errors-wall", lines: ["repeat 4:", "    forward()"],
    map: { rows: ERRORS_WALL, robot: [0, 1, "east"] },
    trace: [[0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "fail"]],
    error: { family: "RobotError", when: "run", line: 1, title: "The robot bumped into a wall.", rule: "forward() needs a free cell in front of the robot." } },
  { id: "errors-colon", lines: ["repeat 3", "    forward()"],
    error: { family: "SyntaxError", when: "checks", line: 0, col: 9, length: 1, title: "Expected ':' at the end of the line.", rule: "A line that opens a block, with if, else, while, repeat or function, ends with ':'." } },
  { id: "errors-indent", lines: ["repeat 2:", "   forward()"],
    error: { family: "IndentationError", when: "checks", line: 1, col: 1, length: 3, title: "This line is indented by 3 spaces, not 0 or 4.", rule: "A block is indented by exactly four more spaces than the line that opens it." } },
  { id: "errors-before-let", lines: ["print(steps)", "let steps = 3"],
    error: { family: "NameError", when: "checks", line: 0, col: 7, length: 5, title: "steps is used before its let, on line 2.", rule: "A variable exists from its let to the end of its block." } },
  { id: "errors-join", lines: ["let steps = 3", 'print("Steps: " + steps)'],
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
    error: { family: "RobotError", when: "run", line: 1, title: "There is nothing to pick up here.", rule: "pick_up() needs an item on the cell of the robot." } },
];
manualRegister(...ERRORS_EXAMPLES);
const errorsExample = id => manualExample(MANUAL_ENTRIES[id]);

// The families in 9. Errors: what each one is about, and the common errors drawn here, one or two.
const ERRORS_PARTS = {
  syntax: { text: "The writing of the program: a sign missing or out of place, a word that is not of Stepwise.",
    entries: [{ name: "A missing <code>:</code>", example: "errors-colon",
      text: "A line that opens a block ends with <code>:</code>. Here, the line of <code>repeat</code> has none: its block is not a block.",
      fix: "The <code>:</code> goes at the end of the line that opens the block: <code>repeat 3:</code>." }] },
  indentation: { text: "The spaces at the start of a line, which place it in a block.",
    entries: [{ name: "An indentation of the wrong size", example: "errors-indent",
      text: "Each line of a block is indented by exactly four more spaces than the line that opens it. Here, three.",
      fix: "Four spaces, which <b>Tab</b> writes: a pasted tab or another number of spaces is refused." }] },
  name: { text: "A name that does not exist where it is used: a typo, a variable used before its <code>let</code> or after its block, a function called above its definition.",
    entries: [{ name: "A variable used before its <code>let</code>", example: "errors-before-let",
      text: "A variable exists from its <code>let</code> on. Here, <code>print()</code> reads <code>steps</code> one line too early.",
      fix: "The <code>let</code> comes above the lines that use the variable." }] },
  type: { text: "A value of the wrong kind: a number where a condition needs <code>true</code> or <code>false</code>, a text joined to a number, a call with too many values.",
    entries: [{ name: "A text joined to a number", example: "errors-join",
      text: "<code>+</code> adds two numbers or joins two texts, never a text and a number.",
      fix: "<code>print()</code> takes several values, separated by <code>,</code>: <code>print(\"Steps:\", steps)</code>." }] },
  value: { text: "A value of the right kind that can't be used there: a division by zero, a count below zero, a number past the largest one.",
    entries: [{ name: "Dividing by zero", example: "errors-zero",
      text: "No number can be divided by zero. Here, <code>rows</code> is <code>0</code> when <code>/</code> uses it.",
      fix: "The number on the right of <code>/</code> or <code>%</code> is never <code>0</code>: an <code>if</code> can check it first." }] },
  recursion: { text: "A function that calls itself without end: Stepwise stops it at 200 calls in progress, one inside the other. A function that calls itself needs a case where it does not.", entries: [] },
  robot: { text: "A command that the map refuses: a wall in front of the robot, no item to pick up, an item already carried.",
    entries: [{ name: "Nothing to pick up", example: "errors-pick",
      text: "<code>pick_up()</code> takes the item of the cell of the robot. Here, the item is one cell further.",
      fix: "The robot picks up on the cell of the item: <code>item_here()</code> tells whether it stands on one." }] },
};

// An error of 9. Errors: its name in the margin, as the commands of 2. Commands, what it is about and its
// example beside it, then its fix told in a sentence (chosen by the owner on 2026-12-09, over its name as
// a heading above it and its fix shown as a second example that plays).
const errorsEntry = entry => `<section class="manual-entry errors-entry"><h3 class="manual-sign errors-sign">${entry.name}</h3><div class="manual-about">
  <p>${entry.text}</p>${errorsExample(entry.example)}<p class="errors-fix">${entry.fix}</p></div></section>`;

// A part of 9. Errors per family.
const errorsFamilyPart = family => `<h2 data-anchor="${errorFamily(family)}">${errorFamilyTitle(family)}</h2>
  <p><span class="errors-when-inline">${ERROR_FAMILIES[family].when}.</span> ${ERRORS_PARTS[family].text}</p>${ERRORS_PARTS[family].entries.map(errorsEntry).join("")}`;

MANUAL_PAGES[9] = {
  anchors: ["Reading an error", "The families", ...Object.values(ERROR_FAMILIES).map(({ name }) => name)],
  article: () => `<h1>9. ${MANUAL_SECTIONS[8]}</h1>
    <p class="manual-lead">An error message says what went wrong in the program, and on which line. Stepwise finds some errors before the program runs, and the others while it runs.</p>
    <h2 data-anchor="Reading an error">Reading an error</h2>
    <p>An error starts with its family, as Python names its errors: <code>NameError</code>, a name that does not exist. Then two sentences: in bold, what happened in this program; under it, the rule of Stepwise, true of every program. <code>Ln 2</code> is the line of the error: on a level, a click on the error in the console puts the cursor there.</p>
    <p>Before the program runs, the checks underline each error with a wave, and <b>Run</b> starts nothing while one is left. Here, <code>forward</code> lost a letter.</p>
    ${errorsExample("errors-typo")}
    <p>While the program runs, an error stops it: its line is marked in red, and the map stays as it was at that moment. Here, the fourth <code>forward()</code> meets the wall.</p>
    ${errorsExample("errors-wall")}
    ${errorsFamiliesTable()}
    ${Object.keys(ERROR_FAMILIES).map(errorsFamilyPart).join("")}`,
};

// ——— The common errors of 9. Errors ———

// The common errors of 9. Errors, by family, an entry each; `added` marks those proposed after the first
// list. Their examples stand in 9. Errors alone: a notion of the sections 3 to 7 says an error in a
// sentence, which links to its entry (chosen by the owner on 2026-12-09, over the example beside its
// notion, and both).
const ERRORS_COMMON = {
  syntax: ["A missing <code>:</code>", "<code>=</code> where <code>==</code> compares", "<code>else</code> without its <code>if</code>", "A <code>(</code> not closed", "A word of another language"],
  indentation: ["An indentation of the wrong size", "A tab", "A block left empty"],
  name: ["A misspelled name", "A variable used before its <code>let</code>", "A variable used after its block", "A call above its function", "A name not in <code>snake_case</code>"],
  type: ["A text joined to a number", "A condition that is not <code>true</code> or <code>false</code>", "A wrong number of values", "A function without its parentheses"],
  value: ["Dividing by zero"],
  recursion: ["A function that calls itself without end"],
  robot: ["A wall in the way", "Nothing to pick up", "An item already carried"],
};
const ERRORS_ADDED = new Set(["<code>=</code> where <code>==</code> compares", "A variable used after its block", "A name not in <code>snake_case</code>", "A function without its parentheses"]);

// The families in a table under Reading an error, a row each: its name, when it is found, its common
// errors, each a link to its entry, one per line (chosen by the owner on 2026-12-09, over tiles, tiles
// grouped by moment or framed, the entries alone, a line of links and On this page).
const errorsLink = name => `<a class="errors-link">${name}</a>${ERRORS_ADDED.has(name) ? '<span class="errors-added">added</span>' : ""}`;
const errorsFamiliesTable = () => `<h2 data-anchor="The families">The families</h2><p>Each family has its part below, with its common errors.</p>
  <table class="errors-table"><thead><tr><th>Family</th><th>Found</th><th>Its common errors</th></tr></thead><tbody>
  ${Object.keys(ERROR_FAMILIES).map(family => `<tr><td><code>${errorFamily(family)}</code></td><td>${ERROR_FAMILIES[family].when.startsWith("Found before running when") ? "before or while running" : ERROR_FAMILIES[family].when.replace("Found ", "")}</td><td>${ERRORS_COMMON[family].map(errorsLink).join("<br>")}</td></tr>`).join("")}
  </tbody></table>`;

SECTIONS.push(["Open: 9. Errors, its text and its errors", () => `
  <p class="page-note">The section as drawn so far: its texts and the list of its common errors are a proposal, in the table of the families; four errors are added to the first list, marked <b>added</b>. Every example plays: ▶ runs it until its error. The example of a recursion would take 200 calls, about three minutes at two steps a second: its entry has none.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, 9. Errors: scroll it, play the examples</span>${manualWindow({ open: 9 })}</div>
    <div class="page-slot"><span>The same section in full, as tall as its text</span><div class="app-window manual-column"><article class="manual-text">${MANUAL_PAGES[9].article()}</article></div></div>
  </div>
  <h3>The families and their errors</h3>
  <p class="page-note">Every error of Stepwise, in its family, to choose the common ones from. As in Python, a value of the wrong kind is a TypeError even when the checks find it before running (a call with too many values).</p>
  ${errorsFamilyCards()}`]);
