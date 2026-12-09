// Open: the examples with an error in the manual, and the section 9. Errors (step 22c2). The console
// across the whole width of an example with an error is decided (B, by the owner on 2026-12-09); the
// tabs of the page compare the numbers of the lines (1 to 3), the look of an error of 9. Errors (4 to 6)
// and where the examples of the errors go (7 to 9). Every example plays: ▶ runs it until its error.

const ERRORS_FLOOR = [".....", ".....", "....."];
const ERRORS_WALL = [".....", "....#", "....."];

// `error`: its line and, for one that the checks find, the place of its wave (`col` from 1, `length`);
// its two sentences, as errors.ftl writes them. `fixed` is the code that the fix gives, played on the
// same map; `fix` the sentence that tells it.
const ERRORS_EXAMPLES = [
  { id: "errors-typo", lines: ["forward()", "foward()"],
    error: { when: "checks", line: 1, col: 1, length: 6, title: "No function is named foward.", rule: "A call needs a function, built in or defined above it." } },
  { id: "errors-wall", lines: ["repeat 4:", "    forward()"],
    map: { rows: ERRORS_WALL, robot: [0, 1, "east"] },
    trace: [[0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "forward"], [0, null], [1, "fail"]],
    error: { when: "run", line: 1, title: "The robot bumped into a wall.", rule: "forward() needs a free cell in front of the robot." } },
  { id: "errors-colon", lines: ["repeat 3", "    forward()"],
    error: { when: "checks", line: 0, col: 9, length: 1, title: "Expected ':' at the end of the line.", rule: "A line that opens a block, with if, else, while, repeat or function, ends with ':'." } },
  { id: "errors-colon-fixed", lines: ["repeat 3:", "    forward()"],
    map: { rows: ERRORS_FLOOR, robot: [0, 1, "east"] },
    trace: MANUAL_REPEAT(3, [[0, null], [1, "forward"]]) },
  { id: "errors-indent", lines: ["repeat 2:", "   forward()"],
    error: { when: "checks", line: 1, col: 1, length: 3, title: "This line is indented by 3 spaces, not 0 or 4.", rule: "A block is indented by exactly four more spaces than the line that opens it." } },
  { id: "errors-indent-fixed", lines: ["repeat 2:", "    forward()"],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: MANUAL_REPEAT(2, [[0, null], [1, "forward"]]) },
  { id: "errors-pick", lines: ["forward()", "pick_up()"],
    map: { rows: ERRORS_FLOOR, robot: [0, 1, "east"], items: ["2,1"] },
    trace: [[0, "forward"], [1, "fail"]],
    error: { when: "run", line: 1, title: "There is nothing to pick up here.", rule: "pick_up() needs an item on the cell of the robot." } },
  { id: "errors-pick-fixed", lines: ["forward()", "forward()", "pick_up()"],
    map: { rows: ERRORS_FLOOR, robot: [0, 1, "east"], items: ["2,1"] },
    trace: [[0, "forward"], [1, "forward"], [2, "pick"]] },
  { id: "errors-join", lines: ["let steps = 3", 'print("Steps: " + steps)'],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: [[0, null], [1, "fail"]],
    error: { when: "run", line: 1, title: "'+' has a text on its left and a number on its right.", rule: "'+' adds two numbers or joins two texts." } },
  { id: "errors-join-fixed", lines: ["let steps = 3", 'print("Steps:", steps)'],
    map: { rows: ERRORS_FLOOR, robot: [1, 1, "east"] },
    trace: [[0, null], [1, "print:Steps: 3"]] },
  // An example of 3. Indentation and blocks, refused where its notion is told (tabs 8 and 9).
  { id: "errors-indent-there", lines: ["repeat 2:", "  forward()"],
    error: { when: "checks", line: 1, col: 1, length: 2, title: "This line is indented by 2 spaces, not 0 or 4.", rule: "A block is indented by exactly four more spaces than the line that opens it." } },
];
manualRegister(...ERRORS_EXAMPLES);
const errorsExample = id => manualExample(MANUAL_ENTRIES[id]);

// The common errors drawn here: two found before running, two while running.
const ERRORS_ENTRIES = {
  before: [
    { name: "A missing <code>:</code>", example: "errors-colon", fixed: "errors-colon-fixed",
      text: "A line that opens a block ends with <code>:</code>. Here, the line of <code>repeat</code> has none: its block is not a block.",
      fix: "The <code>:</code> goes at the end of the line that opens the block: <code>repeat 3:</code>.",
      shown: "With its <code>:</code>, the block runs three times:" },
    { name: "An indentation of the wrong size", example: "errors-indent", fixed: "errors-indent-fixed",
      text: "Each line of a block is indented by exactly four more spaces than the line that opens it. Here, three.",
      fix: "Four spaces, which <b>Tab</b> writes: a pasted tab or another number of spaces is refused.",
      shown: "With four spaces, which <b>Tab</b> writes, the block runs twice:" },
  ],
  running: [
    { name: "Nothing to pick up", example: "errors-pick", fixed: "errors-pick-fixed",
      text: "<code>pick_up()</code> takes the item of the cell of the robot. Here, the item is one cell further.",
      fix: "The robot picks up on the cell of the item: <code>item_here()</code> tells whether it stands on one.",
      shown: "One cell further, the robot stands on the item:" },
    { name: "A text joined to a number", example: "errors-join", fixed: "errors-join-fixed",
      text: "<code>+</code> adds two numbers or joins two texts, never a text and a number.",
      fix: "<code>print()</code> takes several values, separated by <code>,</code>: <code>print(\"Steps:\", steps)</code>.",
      shown: "Given to <code>print()</code> apart, separated by <code>,</code>, they are written with a space between them:" },
  ],
};

// An error of 9. Errors as tab 4, 5 or 6 draws it: its name as a heading or in the margin, as the
// commands of 2. Commands; its fix told in a sentence, or shown as a second example that plays.
function errorsEntry(entry) {
  const told = `<p>${entry.text}</p>${errorsExample(entry.example)}`;
  if (chosen.errorEntry === "6") return `<section class="manual-entry errors-entry"><h3 class="manual-sign errors-sign">${entry.name}</h3><div class="manual-about">${told}<p class="errors-fix">${entry.fix}</p></div></section>`;
  const fix = chosen.errorEntry === "5" ? `<p class="errors-fix">${entry.shown}</p>${errorsExample(entry.fixed)}` : `<p class="errors-fix">${entry.fix}</p>`;
  return `<section class="errors-entry is-heading"><h3>${entry.name}</h3>${told}${fix}</section>`;
}

MANUAL_PAGES[9] = {
  anchors: ["Reading an error", "Before running", "While running"],
  article: () => `<h1>9. ${MANUAL_SECTIONS[8]}</h1>
    <p class="manual-lead">An error message says what went wrong in the program, and on which line. Stepwise finds some errors before the program runs, and the others while it runs.</p>
    <h2 data-anchor="Reading an error">Reading an error</h2>
    <p>An error has two sentences: in bold, what happened in this program; under it, the rule of Stepwise, true of every program. <code>Ln 2</code> is the line of the error: on a level, a click on the error in the console puts the cursor there.</p>
    <p>Before the program runs, the checks underline each error with a wave, and <b>Run</b> starts nothing while one is left. Here, <code>forward</code> lost a letter.</p>
    ${errorsExample("errors-typo")}
    <p>While the program runs, an error stops it: its line is marked in red, and the map stays as it was at that moment. Here, the fourth <code>forward()</code> meets the wall.</p>
    ${errorsExample("errors-wall")}
    <h2 data-anchor="Before running">Before running</h2>
    <p>The checks read the whole program before it runs: these errors never move the robot.</p>
    ${ERRORS_ENTRIES.before.map(errorsEntry).join("")}
    <h2 data-anchor="While running">While running</h2>
    <p>These errors depend on where the robot stands and on the values of the program: the checks can't see them, and the program stops at the step that meets one.</p>
    ${ERRORS_ENTRIES.running.map(errorsEntry).join("")}`,
};

// Examples without an error, to see them with the numbers of tab 3.
const errorsPlainColumn = () => `<div class="app-window manual-column"><article class="manual-text">
  <h2>An example without an error</h2><p>As 2. Commands draws <code>forward()</code>, and the longest example of the manual.</p>
  ${manualExample(MANUAL_ENTRIES.forward)}${manualExample(MANUAL_ENTRIES["tall-define"])}
</article></div>`;

SECTIONS.push(["Open: an example with an error, and 9. Errors", () => `
  <p class="page-note">Every example plays: ▶ runs it until its error. Tabs <b>1 to 3</b>: the numbers of the lines. Tabs <b>4 to 6</b>: how an error of 9. Errors is drawn.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, 9. Errors: scroll it, play the examples</span>${manualWindow({ open: 9 })}</div>
    <div class="page-slot"><span>The same section in full, as tall as its text</span><div class="app-window manual-column"><article class="manual-text">${MANUAL_PAGES[9].article()}</article></div></div>
    <div class="page-slot"><span>Examples without an error, which tab 3 numbers too</span>${errorsPlainColumn()}</div>
  </div>`]);

// Where the examples of the errors go: tab 7, all in 9. Errors, the notion linking to them; tab 8, each
// at its notion, 9. Errors linking to them; tab 9, both.
const ERRORS_LIST = {
  before: ["A missing <code>:</code>", "An indentation of the wrong size", "A tab", "A misspelled name", "<code>else</code> without its <code>if</code>", "A call above its function", "A wrong number of values", "A word of another language"],
  running: ["A wall in the way", "Nothing to pick up", "A text joined to a number", "A condition that is not <code>true</code> or <code>false</code>", "Dividing by zero", "A function that calls itself without end"],
  // The errors that a notion of the sections 3 to 7 tells, with the place of their example at tab 8.
  notions: { "A missing <code>:</code>": "3. Indentation and blocks", "An indentation of the wrong size": "3. Indentation and blocks", "A tab": "3. Indentation and blocks", "A misspelled name": "6. Variables", "<code>else</code> without its <code>if</code>": "4. Conditions", "A call above its function": "7. Functions", "A wrong number of values": "7. Functions", "A condition that is not <code>true</code> or <code>false</code>": "4. Conditions", "Dividing by zero": "6. Variables", "A function that calls itself without end": "7. Functions" },
};

function errorsOutline() {
  const item = name => {
    const notion = ERRORS_LIST.notions[name];
    if (chosen.errorPlace === "8" && notion) return "";
    const also = chosen.errorPlace === "9" && notion ? `<i>its example also in ${notion}</i>` : "";
    return `<li>${name}${also}</li>`;
  };
  const elsewhere = chosen.errorPlace === "8" ? `<h2>The errors of each notion</h2><p>Their examples stand with their notion:</p><ul class="errors-outline">${[...new Set(Object.values(ERRORS_LIST.notions))].map(notion => `<li><a>${notion}</a><i>${Object.entries(ERRORS_LIST.notions).filter(([, place]) => place === notion).map(([name]) => name).join(", ")}</i></li>`).join("")}</ul>` : "";
  const before = ERRORS_LIST.before.map(item).join("");
  return `<h1>9. ${MANUAL_SECTIONS[8]}</h1>
    <h2>Reading an error</h2><p>The two sentences, the line, the wave and the red line.</p>
    ${before ? `<h2>Before running</h2><ul class="errors-outline">${before}</ul>` : ""}
    <h2>While running</h2><ul class="errors-outline">${ERRORS_LIST.running.map(item).join("")}</ul>
    ${elsewhere}`;
}

const errorsNotion = () => `<h1>3. ${MANUAL_SECTIONS[2]}</h1>
  <h2>Four spaces</h2>
  <p>Each line of a block is indented by exactly four more spaces than the line that opens it. In the code, <b>Tab</b> writes them. A tab pasted from another document, or another number of spaces, is ${chosen.errorPlace === "7" ? `<a class="errors-link">an error</a>` : "an error"}.</p>
  ${chosen.errorPlace === "7" ? "" : `<p>Here, the line of <code>forward()</code> is indented by two spaces:</p>${errorsExample("errors-indent-there")}`}
  <p>The block ends at the first line back at the indentation of the line that opens it. These are the lines of the example above, with <code>turn_left()</code> indented: it is now in the block, and the robot turns twice.</p>
  <p class="errors-more">…</p>`;

SECTIONS.push(["Open: where the examples of errors go", () => `
  <p class="page-note">Tabs <b>7 to 9</b>. The list of the common errors is a proposal: two of each part are drawn in section 1.</p>
  <div class="page-row">
    <div class="page-slot"><span>3. Indentation and blocks, the part Four spaces</span><div class="app-window manual-column errors-half"><article class="manual-text">${errorsNotion()}</article></div></div>
    <div class="page-slot"><span>9. Errors, its parts and its errors</span><div class="app-window manual-column errors-half"><article class="manual-text">${errorsOutline()}</article></div></div>
  </div>`]);
