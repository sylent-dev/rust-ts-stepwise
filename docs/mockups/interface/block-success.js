// The success panel, in the middle of the screen once the robot has hopped. The robot crosses its top
// from right to left, painting it, and leaves; it comes back from above and becomes the logo.

// The robot with its eyes lit that becomes the head of the logo, read from its file (drawings.js):
// drawn as it ends, the animations of block-success.css bringing each shape from the robot.
const successHead = () => `<div class="success-head" aria-hidden="true">${DRAWINGS["robot-to-logo-lit"]}</div>`;

// The keywords of the language, which the editor writes in the color of the keywords; `true` and
// a color are values, in the color of the numbers; a built-in function in the color of the
// functions; a sign and `parameters` in the color of the text.
const SUCCESS_KEYWORDS = ["if", "else", "else if", "repeat", "while", "break", "let", "function", "return", "not", "and", "or"];
const SUCCESS_VALUES = ["true", "false", "red", "yellow", "blue"];
const usedKind = word => SUCCESS_KEYWORDS.includes(word) ? "keyword"
  : word.endsWith("()") ? "function" : SUCCESS_VALUES.includes(word) ? "value" : "plain";

// What the learner used: a comment, then every word of the language that the program uses, each
// on its chip, in the colors of the editor (decided on 2026-12-05).
const successUsed = used => `<div class="used-code"><span># You used</span><div>${used.map(word =>
  `<i class="is-${usedKind(word)}">${word}</i>`).join("")}</div></div>`;

// The two other choices, along the bottom, without a line: Stay on this level in the tone of the
// header, All levels in the tone of the header under the pointer; under the pointer, both in the
// soft amber (decided on 2026-12-05). `hovered` names the one drawn under the pointer, stay or levels.
const successButtons = (next, hovered, licence) => {
  const lit = name => hovered === name ? " is-hovered" : "";
  return `<button type="button" class="goal-go"><span>${licence ? "Get my robot driving licence" : next ? `Next level: ${next}` : "All levels"}</span></button>
    <div class="success-others"><button type="button" class="success-stay${lit("stay")}"><span>Stay on this level</span></button>${next || licence
      ? `<button type="button" class="success-levels${lit("levels")}"><span>All levels</span></button>` : ""}</div>`;
};

// `number` goes in the title; `level` and `maps`, the number of its maps, are the line under it (a level
// of one map says its title alone, decided on 2026-12-05), `used` the ideas the learner used, `lines` and `steps`
// its numbers, `next` the title of the next level, and nothing more of it: the learner discovers it by
// going on. The last level of the game has none, and the main button goes back to all the levels. The
// code of a level is never shown here: the codes are for the teacher.
// `hovered` names the button drawn under the pointer, stay or levels. `licence` is true for the level that
// completes the 70: the main button leads to the licence to drive the robot (decided on 2026-12-24).
function appSuccess(panel) {
  const { number, level, maps, used, lines, steps, next, hovered, licence } = panel;
  return `<div class="app-popup app-success">
    <div class="success-top">
      <div class="success-band"></div>
      <div class="success-heading"><div class="success-band-title">Level ${number} done!</div>${successHead()}</div>
      <div class="success-crossing"><img src="world-elements/daylight/robot.svg" alt=""><img src="world-elements/daylight/eyes-lit.svg" alt=""></div>
    </div>
    <p class="success-level"><b>${level}</b>${maps > 1 ? ` · <span>${maps} maps passed</span>` : ""}</p>
    <p class="success-numbers"><b>${lines}</b> lines · <b>${steps}</b> steps${maps > 1 ? " on the last map" : ""}</p>
    ${successUsed(used)}
    ${successButtons(next, hovered, licence)}
  </div>`;
}

// Plays again what moves as the panel appears, for every panel of the page.
const replaySuccess = () => document.querySelectorAll(".app-success").forEach(panel =>
  panel.getAnimations({ subtree: true }).forEach(animation => { animation.cancel(); animation.play(); }));
