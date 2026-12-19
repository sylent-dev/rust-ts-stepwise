// The section 8. Conventions (step 22c3a): a table of what Stepwise checks under its lead, then a part per
// convention. Its examples show the way to follow alone, never a code that Stepwise accepts but that is
// better avoided (the owner, 2026-12-09). Its texts are those of the mock-up; the manual writes its own.

// ——— The examples ———

const CONVENTIONS_FLOOR = [".....", ".....", "....."];

const CONVENTIONS_EXAMPLES = [
  { id: "conventions-snake", lines: ["let cells_to_go = 3", "while cells_to_go > 0:", "    forward()", "    cells_to_go = cells_to_go - 1"],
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

// ——— The parts, and the table of what Stepwise checks ———

// `checked`: the sentence that says what Stepwise refuses, a link to its entry of 9. Errors (step 22c3b);
// none for good practice, which the table says. `otherwise`: what comes of a program that doesn't follow
// it, for the third column of the table. snake_case is the name of a convention, not a word of the
// language: written in the font of the text, as the error that names it writes it (the owner, 2026-12-10).
const CONVENTIONS_PARTS = [
  { title: "Names in snake_case", anchor: "Names in snake_case",
    checked: "A name that is not in snake_case, <code>cellsToGo</code>, is an <a class=\"errors-link\">error</a>.",
    otherwise: "An error, before running",
    text: "A name is written in lowercase letters, its words joined by <code>_</code>: <code>cells_to_go</code>, <code>paint_side</code>. This way of writing is called snake_case, as its words lie along the line, and Python names its variables and its functions so too.",
    example: "conventions-snake" },
  { title: "Clear names", anchor: "Clear names", otherwise: "A program harder to read",
    text: "A name says what its value or its function is for: <code>cells_to_go</code> rather than <code>n</code>. A function does something, and its name says what: <code>paint_side()</code>, <code>turn_around()</code>. A sensor of your own is named like the robot’s sensors, whose names say what they look at: <code>front_is_painted()</code>.",
    example: "conventions-clear" },
  { title: "Four spaces", anchor: "Four spaces",
    checked: "A tab character, or another number of spaces, is an <a class=\"errors-link\">error</a>.",
    otherwise: "An error, before running",
    text: "Each line of a block is indented by four more spaces than the line that opens it, as in Python: <a class=\"errors-link\">Indentation and blocks</a> tells why." },
  { title: "One idea per function", anchor: "One idea per function", otherwise: "Functions harder to name and to reuse",
    text: "A function does one thing, which its name says. A program made of such functions reads as a list of steps: here, paint a side, turn, paint a side.",
    example: "conventions-one-idea" },
  { title: "Comments", anchor: "Comments", otherwise: "Lines harder to understand",
    text: "A comment says what the code cannot say by itself: what a few lines are for, or why they are written this way. The robot skips it; the next reader, a classmate, the teacher or you a week later, reads it first.",
    example: "conventions-comments" },
];

// A part: what it says, the error of a convention that Stepwise checks, and its example.
const conventionsPart = part => `<h2 data-anchor="${part.anchor}">${part.title}</h2>
  <p>${part.text}${part.checked ? ` ${part.checked}` : ""}</p>${part.example ? conventionsExample(part.example) : ""}`;

// The table under the lead, a row per convention, a link to its part: whether Stepwise checks it, Yes or
// No alone, then what comes of a program that doesn't follow it (chosen by the owner on 2026-12-10, over
// a label in gray at the start of each part, a sentence that ends each part, a tag beside each heading,
// and a third column that says "An error otherwise" or "Good practice", which repeats the No beside it).
const conventionsTable = () => `<table class="errors-table conventions-table"><thead><tr><th>Convention</th><th>Checked by Stepwise</th><th>Otherwise</th></tr></thead><tbody>
  ${CONVENTIONS_PARTS.map(part => `<tr><td><a class="errors-link">${part.title}</a></td><td>${part.checked ? "Yes" : "No"}</td><td>${part.otherwise}</td></tr>`).join("")}
  </tbody></table>`;

const CONVENTIONS_LEAD = "Conventions are the ways most programmers write their code, so that anyone reads it at a glance. Stepwise checks two of them; the others are good practice, up to you.";

MANUAL_PAGES[8] = {
  anchors: CONVENTIONS_PARTS.map(({ anchor }) => anchor),
  article: () => `<h1>8. ${MANUAL_SECTIONS[7]}</h1>
    <p class="manual-lead">${CONVENTIONS_LEAD}</p>
    ${conventionsTable()}
    ${CONVENTIONS_PARTS.map(conventionsPart).join("")}`,
};
