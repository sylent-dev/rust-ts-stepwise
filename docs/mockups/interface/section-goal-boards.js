// Section: the bubble of the goal, alone, then in the first visit of a level, over the starting code.
// Alone, three levels: one that brings words, one that brings a command of the screen, one that
// brings nothing new and has no column (their texts from docs/mockups/levels.html).
const goalBoard = (title, level) => `<div><span class="goal-board-title">${title}</span><div class="app-window goal-board">${appGoal(level)}</div></div>`;

const THREE_STEPS_FORWARD = {
  title: "Three steps forward",
  goal: appText("Bring the robot onto the square, three cells ahead. The robot moves on the floor and bumps into the walls. Each line `forward()` moves it one cell: write the lines it needs, then press **Run** to watch your program."),
  words: ["forward()"],
  commands: [["Run", "Ctrl+Enter"]],
};
const BIG_WAVES = {
  title: "Big waves",
  goal: appText("Ride the waves, then go along the hall to the square. Each wave is the same moves: write them once, in the block of a `repeat`. The moves after the last wave go under the block, back to the left."),
};

const firstVisitWindow = () => appWindow({
  header: { goalOpen: true },
  editor: { lines: ["# Paint a square of side 3", "function paint_side(length):", "    # Paint one side here"], state: "Ready", steps: 0, cursor: "Ln 3, Col 26" },
  map: appWorld({ robot: "2,1", facing: "east" }),
  panels: { tab: "Console", content: '<span class="app-weak">Run your program to see what it prints.</span>' },
  overlay: appGoal(),
});

SECTIONS.push(["The bubble of the goal", () => `
  <div class="goal-boards">
    ${goalBoard("Alone: words of the language")}
    ${goalBoard("A command of the screen and its keys: 1. Three steps forward", THREE_STEPS_FORWARD)}
    ${goalBoard("Nothing new, no column: 6. Big waves", BIG_WAVES)}
  </div>
  <div class="goal-real"><span class="goal-board-title">With the interface behind: the first visit of a level, 1280 × 720</span>${firstVisitWindow()}</div>`]);
