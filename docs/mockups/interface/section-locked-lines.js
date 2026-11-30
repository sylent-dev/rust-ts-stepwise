// Section: the locked lines of a starting code (step 24c). A level of Teach the robot gives the
// program that calls a function, its lines locked from the second one to the end, and the learner
// writes the function above them: never between them nor after them, so that a program that painted
// after the calls never passes with an empty function (decided on 2026-11-30). A change that touches
// a locked line is refused whole, and its padlock says it.
const LOCKED_START = [
  "# Write the function square() above these lines",
  "square()",
  "repeat 6:",
  "    forward()",
  "square()",
  "",
];
const LOCKED_FUNCTION = [
  "function square():",
  "    start_painting(yellow)",
  "    repeat 4:",
  "        repeat 3:",
  "            forward()",
  "        turn_right()",
  "    stop_painting()",
  "",
];
const LOCKED_WRITTEN = [...LOCKED_FUNCTION, ...LOCKED_START];
const LOCKED_PLACE = { chapter: "Teach the robot", title: "Two sunny squares", number: 47 };

// The map of Two sunny squares: two yellow squares of side four to paint, the robot in the corner of
// the first one.
function lockedLinesWorld() {
  const rows = [...Array(6)].map(() => ".".repeat(12));
  const ring = ([left, top]) => [
    ...[0, 1, 2, 3].map(step => [left + step, top]), ...[1, 2, 3].map(step => [left + 3, top + step]),
    ...[2, 1, 0].map(step => [left + step, top + 3]), ...[2, 1].map(step => [left, top + step]),
  ];
  const marks = {};
  for (const cells of [ring([1, 1]), ring([7, 1])]) {
    cells.forEach(([x, y], index) => {
      const sides = [-1, 1].map(step => cells[(index + step + cells.length) % cells.length])
        .map(([nx, ny]) => nx > x ? "e" : nx < x ? "w" : ny > y ? "s" : "n");
      marks[`${x},${y}`] = { goalPaint: "yellow", goalAround: sides };
    });
  }
  marks["1,1"] = { ...marks["1,1"], robot: "east" };
  return appRowsWorld(rows, marks, 48);
}

// The padlock lit, played again and again: a click on a locked line or on its padlock, or a change refused, lights the
// padlocks of the locked lines it touches, and every padlock when it touches none, below them; the
// padlock pops in the amber of the bar, holds 300 ms, then fades, and the bar says nothing, so that
// the code never seems frozen to a learner who goes fast; a screen reader hears "Locked line: write
// your code above it." (decided on 2026-11-30). Ctrl+click and a selection with the mouse,
// which lead to the definition or copy, light nothing; nor do the arrows, which cross the lines.
const lockedLitBoards = () => [
  ["A click or a key on a locked line: its padlock lights up", { lines: LOCKED_START, locked: [2, 3, 4, 5], lit: [3], caret: { line: 3, col: 10 }, cursor: "Ln 3, Col 10" }],
  ["All selected, then Delete: the padlocks touched", { lines: LOCKED_START, locked: [2, 3, 4, 5], lit: [2, 3, 4, 5], selected: [1, 2, 3, 4, 5], cursor: "Ln 6, Col 1" }],
  ["A key on the empty line below them: every padlock", { lines: LOCKED_START, locked: [2, 3, 4, 5], lit: [2, 3, 4, 5], caret: { line: 6, col: 1 }, cursor: "Ln 6, Col 1" }],
];

const lockedLinesBoards = () => [
  ["The level as it opens: lines 2 to 5 locked", { lines: LOCKED_START, locked: [2, 3, 4, 5], caret: { line: 1, col: 48 }, cursor: "Ln 1, Col 48" }],
  ["A breakpoint on a locked line", { lines: LOCKED_START, locked: [2, 3, 4, 5], breakpoints: [4], caret: { line: 1, col: 48 }, cursor: "Ln 1, Col 48" }],
  ["Run before the function is written: the calls underlined", { lines: LOCKED_START, locked: [2, 3, 4, 5], underlines: [{ line: 2, col: 1, length: 6 }, { line: 5, col: 1, length: 6 }], errors: "2 errors", cursor: "Ln 1, Col 48" }],
  ["The function written above: the numbers of two digits", { lines: LOCKED_WRITTEN.slice(7), start: 8, locked: [10, 11, 12, 13], caret: { line: 8, col: 1 }, cursor: "Ln 8, Col 1" }],
  ["Paused on a locked line, at its breakpoint", { lines: LOCKED_WRITTEN.slice(7), start: 8, locked: [10, 11, 12, 13], next: 12, breakpoints: [12], controls: { main: "resume" }, state: "Paused at line 12 · breakpoint · Reset to edit", tone: "paused", steps: 16, cursor: "Ln 8, Col 1" }],
];

// Plays the scenes as the application plays a try, once, then again after a rest of 1.6 seconds;
// a new choice in the tabs draws the page again, and the next round plays it.
function playLockedScenes() {
  const scene = document.querySelector(".locked-scene");
  if (scene) {
    scene.classList.remove("is-playing");
    void scene.offsetWidth;
    scene.classList.add("is-playing");
  }
  setTimeout(playLockedScenes, 300 + 640 + 1600);
}
setTimeout(playLockedScenes, 500);

const lockedBoard = ([title, editor], number) => `
    <div><span class="controls-board-title">${number} · ${title}</span><div class="app-window comfort-board">${appEditor({ state: "Ready", steps: 0, controls: { pale: true }, ...editor })}</div></div>`;

SECTIONS.push(["Locked lines", () => `
  <p class="motion-intro">Level 47, <i>Two sunny squares</i>: the program is given and calls <code>square()</code>, its lines locked from the second one to the end; the learner writes the function above them, never between them nor after them. A padlock stands beside each locked line, in a column of its own between the numbers and the code, and the lines take no tint. A click on a locked line or on its padlock, or a change refused, makes the padlocks of the lines it touches pop in the amber of the bar, hold 300 ms, then fade (windows 1 to 3, played again and again); the padlock has no tip; the bar says nothing, so that the code never seems frozen, and a learner who asked for less motion sees the amber alone (decided on 2026-11-30).</p>
  <div class="comfort-boards locked-scene">${lockedLitBoards().map((board, index) => lockedBoard(board, index + 1)).join("")}</div>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the function written above the locked lines</span>${appWindow({
      header: { place: LOCKED_PLACE },
      maps: { count: 1 },
      editor: { lines: LOCKED_WRITTEN, locked: [10, 11, 12, 13], state: "Ready", steps: 0, caret: { line: 7, col: 20 }, cursor: "Ln 7, Col 20" },
      map: lockedLinesWorld(),
      panels: { tab: "Console", content: '<span class="app-weak">Run your program to see what it prints.</span>' },
    })}</div>
  </div>
  <div class="comfort-boards">${lockedLinesBoards().map((board, index) => lockedBoard(board, index + 4)).join("")}</div>`]);
