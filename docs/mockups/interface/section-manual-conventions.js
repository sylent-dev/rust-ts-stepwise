// Open: the section 8. Conventions (step 22c3a), and how it shows what Stepwise checks and what is only
// good practice. Its examples show the way to follow alone, never a code that Stepwise accepts but that
// is better avoided (the owner, 2026-12-09). Its texts are a proposal, written for the variants.

// ——— The examples ———

const CONVENTIONS_FLOOR = [".....", ".....", "....."];

const CONVENTIONS_EXAMPLES = [
  { id: "conventions-snake", lines: ["let steps_left = 3", "while steps_left > 0:", "    forward()", "    steps_left = steps_left - 1"],
    map: { rows: CONVENTIONS_FLOOR, robot: [0, 1, "east"] },
    trace: [[0, null], ...MANUAL_REPEAT(3, [[1, null], [2, "forward"], [3, null]]), [1, null]] },
  { id: "conventions-clear", lines: ["function front_is_painted():", "    return front_is(red) or front_is(blue)", "", "while not front_is_painted():", "    forward()"],
    map: { rows: [".....", "...b.", "....."], robot: [0, 1, "east"] },
    trace: [[3, null], [1, null], [3, null], [4, "forward"], [3, null], [1, null], [3, null], [4, "forward"], [3, null], [1, null], [3, null]] },
  { id: "conventions-one-idea", lines: ["function paint_side():", "    start_painting(yellow)", "    forward()", "    forward()", "    stop_painting()", "", "paint_side()", "turn_right()", "paint_side()"],
    map: { rows: CONVENTIONS_FLOOR, robot: [2, 0, "east"] },
    trace: [[6, null], [1, "paint:y"], [2, "forward"], [3, "forward"], [4, "stop"], [6, null], [7, "right"], [8, null], [1, "paint:y"], [2, "forward"], [3, "forward"], [4, "stop"], [8, null]] },
  { id: "conventions-comments", lines: ["# Go around the wall, then back to the row.", "turn_left()", "forward()", "turn_right()", "forward()", "forward()", "turn_right()", "forward()"],
    map: { rows: [".....", ".#...", "....."], robot: [0, 1, "east"] },
    trace: [[1, "left"], [2, "forward"], [3, "right"], [4, "forward"], [5, "forward"], [6, "right"], [7, "forward"]] },
];
manualRegister(...CONVENTIONS_EXAMPLES);
const conventionsExample = id => manualExample(MANUAL_ENTRIES[id]);

// ——— The parts, and what Stepwise checks ———

// `checked`: the sentence that says what Stepwise refuses, a link to its entry of 9. Errors (step 22c3b);
// none for good practice, which no check can see.
const CONVENTIONS_PARTS = [
  { title: "<code>snake_case</code> names", anchor: "snake_case names", short: "<code>snake_case</code> names",
    checked: "A name that is not in <code>snake_case</code>, <code>stepCount</code>, is an <a class=\"errors-link\">error</a>.",
    text: "A name is written in lowercase letters, its words joined by <code>_</code>: <code>steps_left</code>, <code>paint_side</code>. This way of writing is called <code>snake_case</code>, as its words lie along the line, and Python names its variables and its functions so too.",
    example: "conventions-snake" },
  { title: "Clear names", anchor: "Clear names", short: "Clear names",
    text: "A name says what its value or its function is for: <code>steps_left</code> rather than <code>n</code>. A function does something, and its name says what: <code>paint_side()</code>, <code>turn_around()</code>. A sensor of your own asks a question, as the sensors of the robot do: <code>front_is_painted()</code>.",
    example: "conventions-clear" },
  { title: "Four spaces", anchor: "Four spaces", short: "Four spaces",
    checked: "A tab, or another number of spaces, is an <a class=\"errors-link\">error</a>.",
    text: "Each line of a block is indented by four more spaces than the line that opens it, as in Python: <a class=\"errors-link\">Indentation and blocks</a> tells why." },
  { title: "One idea per function", anchor: "One idea per function", short: "One idea per function",
    text: "A function does one thing, which its name says. A program made of such functions reads as a list of steps: here, paint a side, turn, paint a side.",
    example: "conventions-one-idea" },
  { title: "Comments", anchor: "Comments", short: "Comments",
    text: "A comment says what the code cannot say by itself: what a few lines are for, or why they are written so. The robot skips it; the next reader, a classmate, the teacher or you a week later, reads it first.",
    example: "conventions-comments" },
];

const CONVENTIONS_CHECKED = "Checked by Stepwise.";
const CONVENTIONS_PRACTICE = "Good practice.";
const CONVENTIONS_UP_TO_YOU = "Stepwise cannot check it: it is up to you.";

// The four ways to show what Stepwise checks, each a tab:
// 1. a label in gray at the start of each part, as "Found before running." in each family of 9. Errors;
// 2. a sentence that ends each part, without a look of its own;
// 3. a table under the lead, a row per convention, then the sentence of 2 in each part;
// 4. a tag beside the heading of each part.
const conventionsLabel = part => `<span class="conventions-label">${part.checked ? CONVENTIONS_CHECKED : CONVENTIONS_PRACTICE}</span> `;
const conventionsSentence = part => ` ${part.checked ?? CONVENTIONS_UP_TO_YOU}`;
const conventionsTag = part => `<span class="conventions-tag ${part.checked ? "is-checked" : ""}">${part.checked ? "Checked" : "Good practice"}</span>`;

function conventionsPart(part, way) {
  const label = way === "label" ? conventionsLabel(part) : "";
  const sentence = way === "label" ? (part.checked ? ` ${part.checked}` : "") : conventionsSentence(part);
  const tag = way === "tag" ? conventionsTag(part) : "";
  return `<h2 data-anchor="${part.anchor}" class="${tag ? "conventions-tagged" : ""}"><span>${part.title}</span>${tag}</h2>
    <p>${label}${part.text}${sentence}</p>${part.example ? conventionsExample(part.example) : ""}`;
}

const conventionsTable = () => `<table class="errors-table conventions-table"><thead><tr><th>Convention</th><th>Checked by Stepwise</th></tr></thead><tbody>
  ${CONVENTIONS_PARTS.map(part => `<tr><td><a class="errors-link">${part.short}</a></td><td>${part.checked ? "Yes: an error otherwise" : "No: good practice"}</td></tr>`).join("")}
  </tbody></table>`;

const CONVENTIONS_LEAD = "Conventions are the ways most programmers write their code, so that anyone reads it at a glance. Stepwise checks two of them; the others are good practice, up to you.";

MANUAL_PAGES[8] = {
  anchors: CONVENTIONS_PARTS.map(({ anchor }) => anchor),
  article: () => {
    const way = chosen.conventions;
    return `<h1>8. ${MANUAL_SECTIONS[7]}</h1>
    <p class="manual-lead">${CONVENTIONS_LEAD}</p>
    ${way === "table" ? conventionsTable() : ""}
    ${CONVENTIONS_PARTS.map(part => conventionsPart(part, way)).join("")}`;
  },
};

SECTIONS.push(["Open: 8. Conventions, what Stepwise checks", () => `
  <p class="page-note">How the section tells what Stepwise checks (<code>snake_case</code>, four spaces) from what is only good practice (clear names, one idea per function, comments): the tabs at the top, <b>8. Conventions</b>. Its texts are a proposal; every example plays.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, 8. Conventions: scroll it, play the examples</span>${manualWindow({ open: 8 })}</div>
    <div class="page-slot"><span>The same section in full, as tall as its text</span><div class="app-window manual-column"><article class="manual-text">${MANUAL_PAGES[8].article()}</article></div></div>
  </div>`]);
