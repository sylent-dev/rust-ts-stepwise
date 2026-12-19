// Section: the link of an error to the manual (step 22e3). Each error of the console and of the bubble
// of the editor leads to its entry of 9. Errors, or else to the part of its family when it has none
// (There is already an item here: RobotError); the advice of a long line leads to Short lines, in
// 8. Conventions. Read the manual under the rule, the words of the bubble of the goal and of the command
// menu (chosen by the owner on 2026-12-12, over the name of the place it opens and over a book at the
// end of the first line). An error of the console is one big button to its place in the code: its link
// stands beside it, never in it, and Tab reaches it after the button; in the bubble, the pointer does.

// The bubble of an underline alone, on a board at its real size.
const errorLinksNote = hint => `<div class="app-window error-links-note">${appHoverNote(hint)}</div>`;

const errorLinksBoards = () => [
  ["Several errors, before running: each to its entry", appPanels({ tab: "Console", content: [
    appConsoleError("Ln 5", "No function is named foward.", "A call needs a function: a command, or one defined above it.", "NameError", "A misspelled name"),
    appConsoleError("Ln 10", "paint_side takes 1 value, not 2.", "A call gives one value for each parameter of the function.", "TypeError", "A wrong number of values"),
    consoleFix(2),
  ].join("") })],
  ["An error without an entry of its own: the part of its family", appPanels({ tab: "Console", dot: true, content: appConsoleError("Ln 7", "There is already an item here.", "A cell holds one item at a time.", "RobotError", "RobotError") })],
  ["The link under the pointer: the error lit whole", appPanels({ tab: "Console", content: appConsoleError("Ln 5", "No function is named foward.", "A call needs a function: a command, or one defined above it.", "NameError", "A misspelled name", true) + consoleFix(1) })],
];

const errorLinksNotes = () => [
  ["The bubble of an error", errorLinksNote({ family: "NameError", title: "No function is named foward.", help: "A call needs a function: a command, or one defined above it.", manual: "A misspelled name" })],
  ["The advice of a long line: to Short lines, in Conventions", errorLinksNote({ title: "Lines of 80 characters at most are easier to read.", manual: "Short lines" })],
  ["The link of the bubble under the pointer", errorLinksNote({ family: "NameError", title: "No function is named foward.", help: "A call needs a function: a command, or one defined above it.", manual: "A misspelled name", hover: true })],
];

SECTIONS.push(["The link of an error to the manual", () => `
  <div class="console-boards">${errorLinksBoards().map(([title, panels], index) => `
    <div><span class="console-board-title">${index + 1} · ${title}</span><div class="app-window console-board">${panels}</div></div>`).join("")}</div>
  <div class="error-links-notes">${errorLinksNotes().map(([title, note], index) => `
    <div><span class="console-board-title">${index + 4} · ${title}</span>${note}</div>`).join("")}</div>`]);
