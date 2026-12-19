// Section: the sentence of each goal not met in the console (step 21a). The core knows what each goal
// asks, never what the goals draw together (a square painted, a line), so a sentence names the
// cells by their number and the item slots by the name of the legend, never "of the frame". One
// note per goal not met, in the order of the goals: the square, the paints (one note per color),
// the cells painted in excess, the item slots, what the robot carries, the last line printed.
// Decided on 2026-11-25: the robot "is not in the right place", shorter and plainer than "where it
// should stand", the flag showing the cell; then "is not on the square" on 2026-12-19, the word of
// the goals and of the legend, a square painted being named by its color and its side (see the
// glossary); the negations written in full, as in every text of the interface.

const goalNote = text => consoleGoal(`The goal is not met: ${text}`);
const standNote = () => goalNote("the robot is not on the square.");
// The line that the last print should write, between straight quotes, as a sign alone in the
// console, so that the final period stays out of it ("15." read as the line); the line printed is
// right above the note. Decided on 2026-11-30 (step 24b), over the line as specs.md wrote it, the line
// on its own under the note, which looked printed by the program, and the line printed repeated
// beside the one expected.
const lastLineNote = expected => goalNote(`the console does not end with the line "${expected}".`);

const goalNoteBoards = () => [
  ["Square", standNote()],
  ["Cells not of their color", consolePrints(...CONSOLE_PRINTS) + goalNote("7 cells are not red.")],
  ["One cell", goalNote("1 cell is not red.")],
  ["Two colors: one note per color", goalNote("3 cells are not red.") + goalNote("2 cells are not blue.")],
  ["Cells painted in excess (the level asks for no other paint)", goalNote("2 cells are painted where the goal asks for no paint.")],
  ["Item slots left empty", goalNote("2 item slots are empty.")],
  ["One item slot", goalNote("1 item slot is empty.")],
  ["The robot should carry an item", goalNote("the robot carries no item.")],
  ["The robot should carry none", goalNote("the robot carries an item.")],
  ["The last line printed: a wrong number", consolePrints("8") + lastLineNote("15")],
  ["The last line printed: two values on the line", consolePrints("2 4") + lastLineNote("4 2")],
  ["The last line printed: nothing printed", lastLineNote("6")],
  ["Several goals at once, in the order of the goals", [standNote(), goalNote("4 cells are not red."), goalNote("1 cell is painted where the goal asks for no paint."), goalNote("1 item slot is empty.")].join("")],
];

SECTIONS.push(["Console: the goals not met", () => `
  <p class="motion-intro">One note per goal not met, in neutral words: the core knows what each goal asks, not the shape that the goals draw together, so “7 cells of the frame are not red” becomes “7 cells are not red”. The item slots take the name of the legend; the robot is “not on the square”, the flag showing the cell. The line that the last <code>print</code> should write is between straight quotes, as a sign alone in the console, so that the final period stays out of it.</p>

  <div class="console-boards">${goalNoteBoards().map(([title, content], index) => `
    <div><span class="console-board-title">${index + 1} · ${title}</span><div class="app-window console-board">${appPanels({ tab: "Console", content })}</div></div>`).join("")}</div>`]);
