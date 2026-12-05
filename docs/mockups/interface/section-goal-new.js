// Section, open: the column New of the bubble of the goal, in four real levels (their texts from
// web/locales/en/levels.ftl, what they bring from docs/mockups/levels.html). What is open is the look of
// the words of the language there (the tab New · words): the commands keep their name in Manrope and
// their keys under it, as beside a command in a menu.
const NEW_BOARDS = [
  ["1. First steps: a sign, a function and a command", {
    title: "First steps",
    goal: appText("Bring the robot onto the square, three cells ahead. The robot moves on the floor and bumps into the walls. Each line `forward()` moves it one cell: write the lines it needs, then press **Run** to watch your program."),
    words: ["#", "forward()"],
    commands: [["Run", appKeyLabel("Ctrl+Enter")]],
  }],
  ["19. Corner to corner: a keyword and the longest keys", {
    title: "Corner to corner",
    goal: appText("Go to the far corner of the room, never the same size. `while` runs its block as long as its condition is true: it checks the condition before each round, and stops as soon as it is false. No count to find. A loop whose condition stays true never ends: **Pause** stops the robot where it is, and **Reset** puts the map back to its start."),
    words: ["while"],
    commands: [["Pause", appKeyLabel("Ctrl+Enter")], ["Reset", appKeyLabel("Ctrl+Shift+Enter")]],
  }],
  ["31. As high as far: a keyword, two signs and a panel", {
    title: "As high as far",
    goal: appText("Walk to the wall, then climb as many cells as the robot walked, to the square. The wall is at a different distance on each map. `let steps = 0` declares a variable, a name that holds a value; `steps = steps + 1` changes it, `+` adding 1 to its value. Run the program with **Step**: the tab **Variables** opens and shows `steps` rising."),
    words: ["let", "=", "+"],
    commands: [["Variables", ""]],
  }],
  ["52. Small, medium, large: a sign alone", {
    title: "Small, medium, large",
    goal: appText("The program is written, its lines locked: it calls `square(2)`, `square(3)` and `square(4)`. Write the function above it, so that each call paints a yellow square of that side. `function square(side):` gives the function a parameter, `side`, and `-` subtracts."),
    words: ["-"],
  }],
];

SECTIONS.push(["Open: the words of the column New", () => `
  <p class="motion-intro">The tab <b>New · words</b>, at the top of the page: the words in Manrope, as drawn until now (A), in the font of the code, as the list of the command menu (B), or in the font of the code on a chip, as in the goal (C).</p>
  <div class="goal-boards">${NEW_BOARDS.map(([title, level]) =>
    `<div><span class="goal-board-title">${title}</span><div class="app-window goal-board">${appGoal(level)}</div></div>`).join("")}</div>`]);
