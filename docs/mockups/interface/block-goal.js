// The bubble of the goal: the robot says the title of the level, the goal and its links under it, what
// is new in a dark column on the right, and Let's go along the whole bottom. What is new: the words of
// the language and the commands of the screen, a name with its keys under it; a level that brings
// neither has no column, its goal on the whole width (decided on 2026-11-28, docs/mockups/levels.html).
const PAINT_A_SQUARE = {
  title: "Paint a square",
  goal: "Paint a red square of side 3, starting where the robot stands. Write one side as a function, then call it for each side.",
  words: ["function", "parameters"],
};

function appGoal({ title, goal, words = [], commands = [] } = PAINT_A_SQUARE) {
  const rows = [
    ...words.map(word => `<span>${word}</span>`),
    ...commands.map(([name, keys]) => `<span class="goal-command">${name}<kbd>${keys}</kbd></span>`),
  ];
  return `<div class="app-popup app-goal${rows.length ? "" : " is-plain"}">
    <div class="goal-columns">
      <div class="goal-main">
        <div class="goal-says"><img class="goal-robot" src="world-elements/daylight/logo.svg" alt=""><h3>${title}</h3></div>
        <p class="goal-text">${goal}</p>
        <div class="goal-links"><button type="button" class="goal-link">Show hint</button><button type="button" class="goal-link" title="Opens the manual at the section of this level.">Read the manual</button></div>
      </div>
      ${rows.length ? `<aside class="goal-new"><h4>New</h4>${rows.join("")}</aside>` : ""}
    </div>
    <button type="button" class="app-close" title="Close">${ICONS.close(15)}</button>
    <button type="button" class="goal-go"><span>Let’s go</span></button>
  </div>`;
}
