// Section: the bubble of the goal, alone, then in the first visit of a level, over the starting code.
// Alone, five levels with their real texts (web/locales/en/levels.ftl) and what they bring
// (docs/mockups/levels.html): words, signs and commands of the screen in the column New, and one that
// brings nothing new and has no column. Then the hint once shown, in three levels: one with its column
// New, one without, and the longest hint of the game.
const goalBoard = (title, level) => `<div><span class="goal-board-title">${title}</span><div class="app-window goal-board">${appGoal(level)}</div></div>`;

const FIRST_STEPS = {
  title: "First steps",
  goal: appText("Bring the robot onto the square, three cells ahead. The robot moves on the floor and bumps into the walls. Each line `forward()` moves it one cell: write the lines it needs, then press **Run** to watch your program."),
  words: ["#", "forward()"],
  commands: [["Run", appKeyLabel("Ctrl+Enter")]],
};
const CORNER_TO_CORNER = {
  title: "Corner to corner",
  goal: appText("Go to the far corner of the room, never the same size. `while` runs its block as long as its condition is true: it checks the condition before each round, and stops as soon as it is false. No count to find. A loop whose condition stays true never ends: **Pause** stops the robot where it is, and **Reset** puts the map back to its start."),
  words: ["while"],
  commands: [["Pause", appKeyLabel("Ctrl+Enter")], ["Reset", appKeyLabel("Ctrl+Shift+Enter")]],
};
const AS_HIGH_AS_FAR = {
  title: "As high as far",
  goal: appText("Walk to the wall, then climb as many cells as the robot walked, to the square. The wall is at a different distance on each map. `let steps = 0` declares a variable, a name that holds a value; `steps = steps + 1` changes it, `+` adding 1 to its value. Run the program with **Step**: the tab **Variables** opens and shows `steps` rising."),
  words: ["let", "=", "+"],
  commands: [["Variables", ""]],
};
const SMALL_MEDIUM_LARGE = {
  title: "Small, medium, large",
  goal: appText("The program is written, its lines locked: it calls `square(2)`, `square(3)` and `square(4)`. Write the function above it, so that each call paints a yellow square of that side. `function square(side):` gives the function a parameter, `side`, and `-` subtracts."),
  words: ["-"],
};
const BIG_WAVES = {
  title: "Big waves",
  goal: appText("Ride the waves, then go along the hall to the square. Each wave is the same moves: write them once, in the block of a `repeat`. The moves after the last wave go under the block, back to the left."),
};

const HINT_FIRST_STEPS = {
  title: "First steps",
  goal: appText("Bring the robot onto the square, three cells ahead. The robot moves on the floor and bumps into the walls. Each line `forward()` moves it one cell: write the lines it needs, then press **Run** to watch your program."),
  hint: appText("Press **Run**: where does the robot stop, and why there?"),
  words: FIRST_STEPS.words,
  commands: FIRST_STEPS.commands,
  hintShown: true,
};
const HINT_GARLAND = {
  title: "Garland",
  goal: appText("Paint the hall in stripes to the wall, from the cell in front of the robot: that cell yellow, the next blue, and so on. The hall has a different length on each map. `%` gives the remainder of a division, and `==` compares two values: `step % 2 == 0` is true when `step` is even."),
  hint: appText("Press **Step** and watch `step` in **Variables** at each cell: which color goes with an odd number, and which with an even one?"),
  hintShown: true,
};
const HINT_WHERE_AM_I = {
  title: "Where am I?",
  goal: appText("Find the square in the center of the room, never the same size, then print its coordinates with `print(x, y)`: `x` counts the steps from the left edge, `y` from the top, so that the corner where the robot starts is `0 0`. No program is given this time: write the measure of a side once, as a function of your own that returns its count, and choose its name. A name says what the function does, in lowercase words joined by `_`."),
  hint: appText("Look at the **Console** after the run: which two numbers did your program print, and where does the robot stand on the map?"),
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
    ${goalBoard("A sign, a function and a command: 1. First steps", FIRST_STEPS)}
    ${goalBoard("A keyword, and the longest keys: 19. Corner to corner", CORNER_TO_CORNER)}
    ${goalBoard("A keyword, two signs and a panel without keys: 31. As high as far", AS_HIGH_AS_FAR)}
    ${goalBoard("A sign alone: 52. Small, medium, large", SMALL_MEDIUM_LARGE)}
    ${goalBoard("Nothing new, no column: 7. Big waves", BIG_WAVES)}
  </div>
  <div class="goal-boards goal-hints">
    ${goalBoard("The hint shown, in place of its button: 1. First steps", HINT_FIRST_STEPS)}
    ${goalBoard("Without a column: 46. Garland", HINT_GARLAND)}
    ${goalBoard("The longest hint: 57. Where am I?", HINT_WHERE_AM_I)}
  </div>
  <div class="goal-real"><span class="goal-board-title">With the interface behind: the first visit of a level, 1280 × 720</span>${firstVisitWindow()}</div>`]);
