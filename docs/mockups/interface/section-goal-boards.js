// Section: the bubble of the goal, alone, then in the first visit of a level, over the starting code.
// Alone, three levels: one that brings words, one that brings a command of the screen, one that
// brings nothing new and has no column (their texts from docs/mockups/levels.html). Then the hint once
// shown, in three levels with their real texts (web/locales/en/levels.ftl): one with its column New, one
// without, and the longest hint of the game.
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

const HINT_FIRST_STEPS = {
  title: "First steps",
  goal: appText("Bring the robot onto the square, three cells ahead. The robot moves on the floor and bumps into the walls. Each line `forward()` moves it one cell: write the lines it needs, then press **Run** to watch your program."),
  hint: appText("One line, one step: the robot needs three `forward()`, one under the other."),
  words: ["forward()"],
  commands: [["Run", "Ctrl+Enter"]],
  hintShown: true,
};
const HINT_GARLAND = {
  title: "Garland",
  goal: appText("Paint the hall in stripes to the wall, from the cell in front of the robot: that cell yellow, the next blue, and so on. The hall has a different length on each map. `%` gives the remainder of a division, and `==` compares two values: `step % 2 == 0` is true when `step` is even."),
  hint: appText("Count the steps in a variable, as in Halfway: a step is even when its remainder by 2 is 0, odd otherwise."),
  hintShown: true,
};
const HINT_WHERE_AM_I = {
  title: "Where am I?",
  goal: appText("Find the square in the center of the room, never the same size, then print its coordinates with `print(x, y)`: `x` counts the steps from the left edge, `y` from the top, so that the corner where the robot starts is `0 0`. No program is given this time: write the measure of a side once, as a function of your own that returns its count, and choose its name. A name says what the function does, in lowercase words joined by `_`."),
  hint: appText("The two measures of Right in the middle are the same lines: a function, and `return` the count. The robot measures from the corner `0 0`: its counts are coordinates already."),
  hintShown: true,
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
  <div class="goal-boards goal-hints">
    ${goalBoard("The hint shown, in place of its button: 1. First steps", HINT_FIRST_STEPS)}
    ${goalBoard("Without a column: 46. Garland", HINT_GARLAND)}
    ${goalBoard("The longest hint: 57. Where am I?", HINT_WHERE_AM_I)}
  </div>
  <div class="goal-real"><span class="goal-board-title">With the interface behind: the first visit of a level, 1280 × 720</span>${firstVisitWindow()}</div>`]);
