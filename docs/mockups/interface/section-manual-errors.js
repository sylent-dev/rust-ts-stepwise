// Open: the examples with an error in the manual, and the section 9. Errors (step 22c2). Decided by the
// owner on 2026-12-09: the console across the whole width of an example with an error, and a family on
// each error, as Python names its errors and writes them (`NameError: …`, block-panels.js), without a
// code (E012), too heavy for a learner. Section 1 draws the numbers of the lines side by side (1 to 3);
// the tabs of the page compare the look of an error of 9. Errors (4 to 6) and where the examples of the
// errors go (7 to 9). Every example plays.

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

// `error`: its family, as Python names it, its line and, for one that the checks find, the place of its wave (`col` from 1,
// `length`); its two sentences, as errors.ftl writes them. `-fixed`: the code that the fix gives, played
// on the same map.
const ERRORS_EXAMPLES = [
  { id: "errors-typo", lines: ["forward()", "foward()"],
    error: { family: "NameError", when: "checks", line: 1, col: 1, length: 6, title: "No function is named foward.", rule: "A call needs a function, built in or defined above it." } },
  { id: "errors-wall", lines: ["repeat 4:", "    forward()"],
    map: { rows: ERRORS_WALL, robot: [0, 1, "east"] },
    trace: [[0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "fail"]],
    error: { family: "RobotError", when: "run", line: 1, title: "The robot bumped into a wall.", rule: "forward() needs a free cell in front of the robot." } },
  { id: "errors-colon", lines: ["repeat 3", "    forward()"],
    error: { family: "SyntaxError", when: "checks", line: 0, col: 9, length: 1, title: "Expected ':' at the end of the line.", rule: "A line that opens a block, with if, else, while, repeat or function, ends with ':'." } },
  { id: "errors-colon-fixed", lines: ["repeat 3:", "    forward()"],
    map: { rows: ERRORS_FLOOR, robot: [0, 1, "east"] },
    trace: MANUAL_REPEAT(3, [[0, null], [1, "forward"]]) },
  { id: "errors-indent", lines: ["repeat 2:", "   forward()"],
    error: { family: "IndentationError", when: "checks", line: 1, col: 1, length: 3, title: "This line is indented by 3 spaces, not 0 or 4.", rule: "A block is indented by exactly four more spaces than the line that opens it." } },
  { id: "errors-indent-fixed", lines: ["repeat 2:", "    forward()"],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: MANUAL_REPEAT(2, [[0, null], [1, "forward"]]) },
  { id: "errors-before-let", lines: ["print(steps)", "let steps = 3"],
    error: { family: "NameError", when: "checks", line: 0, col: 7, length: 5, title: "steps is used before its let, on line 2.", rule: "A variable exists from its let to the end of its block." } },
  { id: "errors-before-let-fixed", lines: ["let steps = 3", "print(steps)"],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: [[0, null], [1, "print:3"]] },
  { id: "errors-join", lines: ["let steps = 3", 'print("Steps: " + steps)'],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: [[0, null], [1, "fail"]],
    error: { family: "TypeError", when: "run", line: 1, title: "'+' has a text on its left and a number on its right.", rule: "'+' adds two numbers or joins two texts." } },
  { id: "errors-join-fixed", lines: ["let steps = 3", 'print("Steps:", steps)'],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: [[0, null], [1, "print:Steps: 3"]] },
  { id: "errors-zero", lines: ["let rows = 0", "print(12 / rows)"],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: [[0, null], [1, "fail"]],
    error: { family: "ValueError", when: "run", line: 1, title: "The program divided by zero.", rule: "'/' and '%' need a number other than 0 on their right." } },
  { id: "errors-zero-fixed", lines: ["let rows = 3", "print(12 / rows)"],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: [[0, null], [1, "print:4"]] },
  { id: "errors-pick", lines: ["forward()", "pick_up()"],
    map: { rows: ERRORS_FLOOR, robot: [0, 1, "east"], items: ["2,1"] },
    trace: [[0, "forward"], [1, "fail"]],
    error: { family: "RobotError", when: "run", line: 1, title: "There is nothing to pick up here.", rule: "pick_up() needs an item on the cell of the robot." } },
  { id: "errors-pick-fixed", lines: ["forward()", "forward()", "pick_up()"],
    map: { rows: ERRORS_FLOOR, robot: [0, 1, "east"], items: ["2,1"] },
    trace: [[0, "forward"], [1, "forward"], [2, "pick"]] },
  // An example of 3. Indentation and blocks, refused where its notion is told (tabs 8 and 9).
  { id: "errors-indent-there", lines: ["repeat 2:", "  forward()"],
    error: { family: "IndentationError", when: "checks", line: 1, col: 1, length: 2, title: "This line is indented by 2 spaces, not 0 or 4.", rule: "A block is indented by exactly four more spaces than the line that opens it." } },
];
manualRegister(...ERRORS_EXAMPLES);
const errorsExample = id => manualExample(MANUAL_ENTRIES[id]);

// The families in 9. Errors: what each one is about, and the common errors drawn here, one or two.
const ERRORS_PARTS = {
  syntax: { text: "The writing of the program: a sign missing or out of place, a word that is not of Stepwise.",
    entries: [{ name: "A missing <code>:</code>", example: "errors-colon",
      text: "A line that opens a block ends with <code>:</code>. Here, the line of <code>repeat</code> has none: its block is not a block.",
      fix: "The <code>:</code> goes at the end of the line that opens the block: <code>repeat 3:</code>.",
      shown: "With its <code>:</code>, the block runs three times:" }] },
  indentation: { text: "The spaces at the start of a line, which place it in a block.",
    entries: [{ name: "An indentation of the wrong size", example: "errors-indent",
      text: "Each line of a block is indented by exactly four more spaces than the line that opens it. Here, three.",
      fix: "Four spaces, which <b>Tab</b> writes: a pasted tab or another number of spaces is refused.",
      shown: "With four spaces, which <b>Tab</b> writes, the block runs twice:" }] },
  name: { text: "A name that does not exist where it is used: a typo, a variable used before its <code>let</code> or after its block, a function called above its definition.",
    entries: [{ name: "A variable used before its <code>let</code>", example: "errors-before-let",
      text: "A variable exists from its <code>let</code> on. Here, <code>print()</code> reads <code>steps</code> one line too early.",
      fix: "The <code>let</code> comes above the lines that use the variable.",
      shown: "Declared first, the variable can be printed:" }] },
  type: { text: "A value of the wrong kind: a number where a condition needs <code>true</code> or <code>false</code>, a text joined to a number, a call with too many values.",
    entries: [{ name: "A text joined to a number", example: "errors-join",
      text: "<code>+</code> adds two numbers or joins two texts, never a text and a number.",
      fix: "<code>print()</code> takes several values, separated by <code>,</code>: <code>print(\"Steps:\", steps)</code>.",
      shown: "Given to <code>print()</code> apart, separated by <code>,</code>, they are written with a space between them:" }] },
  value: { text: "A value of the right kind that can't be used there: a division by zero, a count below zero, a number past the largest one.",
    entries: [{ name: "Dividing by zero", example: "errors-zero",
      text: "No number can be divided by zero. Here, <code>rows</code> is <code>0</code> when <code>/</code> uses it.",
      fix: "The number on the right of <code>/</code> or <code>%</code> is never <code>0</code>: an <code>if</code> can check it first.",
      shown: "With three rows, the division gives four:" }] },
  recursion: { text: "A function that calls itself without end: Stepwise stops it at 200 calls in progress, one inside the other. A function that calls itself needs a case where it does not.", entries: [] },
  robot: { text: "A command that the map refuses: a wall in front of the robot, no item to pick up, an item already carried.",
    entries: [{ name: "Nothing to pick up", example: "errors-pick",
      text: "<code>pick_up()</code> takes the item of the cell of the robot. Here, the item is one cell further.",
      fix: "The robot picks up on the cell of the item: <code>item_here()</code> tells whether it stands on one.",
      shown: "One cell further, the robot stands on the item:" }] },
};

// Open: the look of an error of 9. Errors, 4, 5 or 6, side by side in section 1 of the page; 6 elsewhere
// until decided.
const ERRORS_LOOK = "6";
// An error of 9. Errors as 4, 5 or 6 draws it: its name as a heading or in the margin, as the
// commands of 2. Commands; its fix told in a sentence, or shown as a second example that plays.
function errorsEntry(entry, look = ERRORS_LOOK) {
  const told = `<p>${entry.text}</p>${errorsExample(entry.example)}`;
  if (look === "6") return `<section class="manual-entry errors-entry"><h3 class="manual-sign errors-sign">${entry.name}</h3><div class="manual-about">${told}<p class="errors-fix">${entry.fix}</p></div></section>`;
  const fix = look === "5" ? `<p class="errors-fix">${entry.shown}</p>${errorsExample(`${entry.example}-fixed`)}` : `<p class="errors-fix">${entry.fix}</p>`;
  return `<section class="errors-entry is-heading"><h3>${entry.name}</h3>${told}${fix}</section>`;
}

// A part of 9. Errors per family.
const errorsFamilyPart = family => `<h2 data-anchor="${errorFamily(family)}">${errorFamilyTitle(family)}</h2>
  <p><span class="errors-when-inline">${ERROR_FAMILIES[family].when}.</span> ${ERRORS_PARTS[family].text}</p>${ERRORS_PARTS[family].entries.map(entry => errorsEntry(entry)).join("")}`;

MANUAL_PAGES[9] = {
  anchors: ["Reading an error", ...Object.values(ERROR_FAMILIES).map(({ name }) => name)],
  article: () => `<h1>9. ${MANUAL_SECTIONS[8]}</h1>
    <p class="manual-lead">An error message says what went wrong in the program, and on which line. Stepwise finds some errors before the program runs, and the others while it runs.</p>
    <h2 data-anchor="Reading an error">Reading an error</h2>
    <p>An error starts with its family, as Python names its errors: <code>NameError</code>, a name that does not exist. Then two sentences: in bold, what happened in this program; under it, the rule of Stepwise, true of every program. <code>Ln 2</code> is the line of the error: on a level, a click on the error in the console puts the cursor there.</p>
    <p>Before the program runs, the checks underline each error with a wave, and <b>Run</b> starts nothing while one is left. Here, <code>forward</code> lost a letter.</p>
    ${errorsExample("errors-typo")}
    <p>While the program runs, an error stops it: its line is marked in red, and the map stays as it was at that moment. Here, the fourth <code>forward()</code> meets the wall.</p>
    ${errorsExample("errors-wall")}
    ${Object.keys(ERROR_FAMILIES).map(errorsFamilyPart).join("")}`,
};

// The look of an error of 9. Errors, side by side: its name as a heading above it, its fix told in a
// sentence (4) or shown as a second example that plays (5); its name in the margin, as the commands of
// 2. Commands, its fix told (6). Each column draws the same two errors of their families.
const ERRORS_LOOKS = { 4: "4. Its name as a heading, its fix told in a sentence", 5: "5. Its name as a heading, its fix shown as a second example", 6: "6. Its name in the margin, as a command of 2. Commands, its fix told" };
const errorsLookColumn = look => `<div class="page-slot"><span>${ERRORS_LOOKS[look]}</span><div class="app-window manual-column errors-look"><article class="manual-text">
  ${["syntax", "robot"].map(family => `<h2>${errorFamilyTitle(family)}</h2><p><span class="errors-when-inline">${ERROR_FAMILIES[family].when}.</span> ${ERRORS_PARTS[family].text}</p>${errorsEntry(ERRORS_PARTS[family].entries[0], look)}`).join("")}
</article></div></div>`;

SECTIONS.push(["Open: an error of 9. Errors", () => `
  <p class="page-note">Side by side, the same two errors of 9. Errors, nothing to click but ▶. What changes: where the name of the error stands (a heading above it, or the margin on its left) and how its fix is given (a sentence under the example, or a second example that plays).</p>
  <div class="page-row">${["4", "5", "6"].map(errorsLookColumn).join("")}</div>`]);

SECTIONS.push(["Open: 9. Errors, as section 1 would draw it", () => `
  <p class="page-note">The whole section with the look 6 of section 1, the one recommended. Every example plays: ▶ runs it until its error. The example of a recursion would take 200 calls, about three minutes at two steps a second: its family has none.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, 9. Errors: scroll it, play the examples</span>${manualWindow({ open: 9 })}</div>
    <div class="page-slot"><span>The same section in full, as tall as its text</span><div class="app-window manual-column"><article class="manual-text">${MANUAL_PAGES[9].article()}</article></div></div>
  </div>`]);

// ——— Where the examples of the errors go ———

// The common errors that 9. Errors would hold, by family: tab 7, all there, the notion linking to them;
// tab 8, each with its notion, 9. Errors linking to them; tab 9, both.
const ERRORS_COMMON = {
  syntax: ["A missing <code>:</code>", "<code>else</code> without its <code>if</code>", "A <code>(</code> not closed", "A word of another language"],
  indentation: ["An indentation of the wrong size", "A tab", "A block left empty"],
  name: ["A misspelled name", "A variable used before its <code>let</code>", "A call above its function"],
  type: ["A text joined to a number", "A condition that is not <code>true</code> or <code>false</code>", "A wrong number of values"],
  value: ["Dividing by zero"],
  recursion: ["A function that calls itself without end"],
  robot: ["A wall in the way", "Nothing to pick up", "An item already carried"],
};
// The errors that a notion of the sections 3 to 7 tells, with the place of their example at tab 8.
const ERRORS_NOTIONS = { "A missing <code>:</code>": "3. Indentation and blocks", "<code>else</code> without its <code>if</code>": "4. Conditions", "An indentation of the wrong size": "3. Indentation and blocks", "A tab": "3. Indentation and blocks", "A block left empty": "3. Indentation and blocks", "A misspelled name": "6. Variables", "A variable used before its <code>let</code>": "6. Variables", "A call above its function": "7. Functions", "A condition that is not <code>true</code> or <code>false</code>": "4. Conditions", "A wrong number of values": "7. Functions", "Dividing by zero": "6. Variables", "A function that calls itself without end": "7. Functions" };

function errorsOutline() {
  const item = name => {
    const notion = ERRORS_NOTIONS[name];
    if (chosen.errorPlace === "8" && notion) return "";
    const also = chosen.errorPlace === "9" && notion ? `<i>its example also in ${notion}</i>` : "";
    return `<li>${name}${also}</li>`;
  };
  const families = Object.keys(ERROR_FAMILIES).map(family => {
    const items = ERRORS_COMMON[family].map(item).join("");
    return items ? `<h2>${errorFamilyTitle(family)}</h2><ul class="errors-outline">${items}</ul>` : "";
  }).join("");
  const elsewhere = chosen.errorPlace === "8" ? `<h2>The errors of each notion</h2><p>Their examples stand with their notion:</p><ul class="errors-outline">${[...new Set(Object.values(ERRORS_NOTIONS))].map(notion => `<li><a>${notion}</a><i>${Object.entries(ERRORS_NOTIONS).filter(([, place]) => place === notion).map(([name]) => name).join(", ")}</i></li>`).join("")}</ul>` : "";
  return `<h1>9. ${MANUAL_SECTIONS[8]}</h1>
    <h2>Reading an error</h2><p>The family, the two sentences, the line, the wave and the red line.</p>
    ${families}${elsewhere}`;
}

const errorsNotion = () => `<h1>3. ${MANUAL_SECTIONS[2]}</h1>
  <h2>Four spaces</h2>
  <p>Each line of a block is indented by exactly four more spaces than the line that opens it. In the code, <b>Tab</b> writes them. A tab pasted from another document, or another number of spaces, is ${chosen.errorPlace === "7" ? `<a class="errors-link">an error</a>` : "an error"}.</p>
  ${chosen.errorPlace === "7" ? "" : `<p>Here, the line of <code>forward()</code> is indented by two spaces:</p>${errorsExample("errors-indent-there")}`}
  <p>The block ends at the first line back at the indentation of the line that opens it. These are the lines of the example above, with <code>turn_left()</code> indented: it is now in the block, and the robot turns twice.</p>
  <p class="errors-more">…</p>`;

SECTIONS.push(["Open: where the examples of errors go", () => `
  <p class="page-note">Tabs <b>7 to 9</b> of the bar at the top. The common errors listed are a proposal; section 2 draws one of most families.</p>
  <div class="page-row">
    <div class="page-slot"><span>3. Indentation and blocks, the part Four spaces</span><div class="app-window manual-column errors-half"><article class="manual-text">${errorsNotion()}</article></div></div>
    <div class="page-slot"><span>9. Errors, its parts and its errors</span><div class="app-window manual-column errors-half"><article class="manual-text">${errorsOutline()}</article></div></div>
  </div>
  <h3>The families and their errors</h3>
  <p class="page-note">Every error of Stepwise, in its family. As in Python, a value of the wrong kind is a TypeError even when the checks find it before running (a call with too many values).</p>
  ${errorsFamilyCards()}`]);
