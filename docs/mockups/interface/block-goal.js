// The bubble of the goal: the robot says the title of the level, the goal and its links under it, what
// is new in a dark column on the right, and Let's go along the whole bottom. What is new: the words of
// the language and the commands of the screen, a name with its keys under it; a level that brings
// neither has no column, its goal on the whole width (decided on 2026-11-28, docs/mockups/levels.html).
const PAINT_A_SQUARE = {
  title: "Paint a square",
  goal: "Paint a red square of side 3, starting where the robot stands. Write one side as a function, then call it for each side.",
  words: ["function", "parameters"],
};

// `hint` is the hint of the level, `hintShown` whether the learner has asked for it: the tab Hint shown
// draws it (an open decision, see the first section of the page).
function appGoal({ title, goal, words = [], commands = [], hint, hintShown = false } = PAINT_A_SQUARE) {
  const rows = [
    ...words.map(word => `<span>${word}</span>`),
    ...commands.map(([name, keys]) => `<span class="goal-command">${name}<kbd>${keys}</kbd></span>`),
  ];
  const shown = hintShown && hint;
  const look = shown ? chosen.hint : "";
  const manual = `<button type="button" class="goal-link" title="Opens the manual at the section of this level.">Read the manual</button>`;
  const hintButton = !shown ? `<button type="button" class="goal-link">Show hint</button>`
    : look === "toggle" ? `<button type="button" class="goal-link is-pressed" aria-pressed="true">Hide hint</button>` : "";
  const hintText = !shown ? ""
    : look === "label" ? `<p class="goal-hint is-label"><small>Hint</small>${hint}</p>`
    : `<p class="goal-hint is-block">${hint}</p>`;
  return `<div class="app-popup app-goal${rows.length ? "" : " is-plain"}">
    <div class="goal-columns">
      <div class="goal-main">
        <div class="goal-says"><img class="goal-robot" src="world-elements/daylight/logo.svg" alt=""><h3>${title}</h3></div>
        <p class="goal-text">${goal}</p>
        ${look === "toggle" ? "" : hintText}
        <div class="goal-links">${hintButton}${manual}</div>
        ${look === "toggle" ? hintText : ""}
      </div>
      ${rows.length ? `<aside class="goal-new"><h4>New</h4>${rows.join("")}</aside>` : ""}
    </div>
    <button type="button" class="app-close" title="Close">${ICONS.close(15)}</button>
    <button type="button" class="goal-go"><span>Let’s go</span></button>
  </div>`;
}
