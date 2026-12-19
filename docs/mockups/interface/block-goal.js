// The bubble of the goal: the robot says the title of the level, the goal and its links under it, what
// is new in a dark column on the right, and Let's go along the whole bottom. What is new: the words of
// the language, each on its chip, then, after a thin line, the commands of the screen, a name in bold with
// its keys on their caps under it; a level that brings neither has no column, its goal on the whole width
// (decided on 2026-11-28, docs/mockups/levels.html; the chip, the caps and the line on 2026-12-05). The
// column is 132 pixels wide at least and grows to its longest word or keys.
const PAINT_A_SQUARE = {
  title: "Paint a square",
  goal: "Paint a red square of side 3, starting where the robot stands. Write one side as a function, then call it for each side.",
  words: ["function", "parameters"],
};

// The keys of a command under its name, written as the mock-up writes them ("Ctrl+Enter"), each on its cap,
// a + between two of them; the application draws them from the row of the command.
const goalKeys = keys => keys ? `<span class="goal-keys">${keys.split("+").map(key => `<kbd class="goal-key">${appKeyLabel(key)}</kbd>`).join('<span class="goal-key-plus">+</span>')}</span>` : "";

// `hint` is the hint of the level, `hintShown` whether the learner has asked for it: the hint takes the
// place of its button, in a block of the tint of the bubble where the robot says the title (decided on
// 2026-12-02, over a label with plain text, and over Hide hint with the hint under it).
// Each word is a link to its entry of the manual, in amber (decided on 2026-12-12); `pointed` is the word
// drawn under the pointer.
function appGoal({ title, goal, words = [], commands = [], hint, hintShown = false, pointed } = PAINT_A_SQUARE) {
  const rows = [
    ...words.map(word => `<code class="goal-word${word === pointed ? " is-pointed" : ""}">${word.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code>`),
    ...commands.map(([name, keys], index) => `<span class="goal-command${index === 0 && words.length ? " is-after-words" : ""}"><span class="goal-command-name">${name}</span>${goalKeys(keys)}</span>`),
  ];
  const shown = hintShown && hint;
  const manual = `<button type="button" class="goal-link" title="Opens the manual at the section of this level.">Read the manual</button>`;
  const hintButton = shown ? "" : `<button type="button" class="goal-link">Show hint</button>`;
  const hintText = shown ? `<p class="goal-hint">${hint}</p>` : "";
  return `<div class="app-popup app-goal${rows.length ? "" : " is-plain"}">
    <div class="goal-columns">
      <div class="goal-main">
        <div class="goal-says"><img class="goal-robot" src="world-elements/daylight/logo.svg" alt=""><h3>${title}</h3></div>
        <p class="goal-text">${goal}</p>
        ${hintText}
        <div class="goal-links">${hintButton}${manual}</div>
      </div>
      ${rows.length ? `<aside class="goal-new"><h4>New</h4>${rows.join("")}</aside>` : ""}
    </div>
    <button type="button" class="app-close" title="Close">${ICONS.close(15)}</button>
    <button type="button" class="goal-go"><span>Let’s go</span></button>
  </div>`;
}
