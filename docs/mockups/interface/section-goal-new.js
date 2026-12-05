// Section, open: what the column New of level 51, Parameterized upgrade, says of its parameter, an idea
// that has no word of its own in the language. Its texts from web/locales/en/levels.ftl.
const PARAMETERIZED_UPGRADE = {
  title: "Parameterized upgrade",
  goal: appText("The program is written, its lines locked: it calls `walk(3)`, then `walk(4)`, `walk(5)` and `walk(2)`. Write the function above it, so that `walk(steps)` moves the robot that many cells. `function walk(steps):` gives the function a parameter, `steps`, a variable that takes the value of each call."),
};

SECTIONS.push(["Open: the parameter in the column New", () => `
  <p class="motion-intro">Level 51 brings the parameters of a function, which no word of the language writes. A: <i>parameters</i> on its chip, as the mock-up of the levels lists it and as the success panel will say it (<i># You used</i>). B: the same word in Manrope, an idea rather than code, beside the commands of the screen. C: no column, the goal saying it alone.</p>
  <div class="goal-boards">
    <div><span class="goal-board-title">A · On a chip, as a word</span><div class="app-window goal-board">${appGoal({ ...PARAMETERIZED_UPGRADE, words: ["parameters"] })}</div></div>
    <div><span class="goal-board-title">B · In Manrope, as an idea</span><div class="app-window goal-board">${appGoal({ ...PARAMETERIZED_UPGRADE, commands: [["parameters", ""]] })}</div></div>
    <div><span class="goal-board-title">C · No column</span><div class="app-window goal-board">${appGoal(PARAMETERIZED_UPGRADE)}</div></div>
  </div>`]);
