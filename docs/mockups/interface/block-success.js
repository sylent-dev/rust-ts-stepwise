// The success panel, in the middle of the screen once the robot has hopped. The robot crosses its top
// from right to left, painting it, and leaves; it comes back from above and becomes the logo.

// The robot that becomes the logo: the shapes of robot.svg and eyes-lit.svg, and those of logo.svg, in
// the same grid of 64. The attributes are the logo, so that it stays when nothing moves; the animations
// of block-success.css start from the robot. The tracks end hidden under the head.
const SUCCESS_HEAD = `<svg class="success-head" viewBox="0 0 64 64" aria-hidden="true">
  <rect x="11" y="15" width="8" height="34" rx="3" fill="#222935"/>
  <rect x="45" y="15" width="8" height="34" rx="3" fill="#222935"/>
  <rect class="head-body" x="6" y="11" width="52" height="44" rx="14" fill="#fff" stroke="#222935" stroke-width="3"/>
  <rect class="head-bay" x="21" y="32" width="22" height="15" rx="3.5" fill="#d5dbe3"/>
  <rect class="head-visor" x="13" y="20" width="38" height="17" rx="8.5" fill="#222935"/>
  <circle class="head-dot" cx="26.5" cy="23.5" r="3.4" fill="#ffd23f"/>
  <circle class="head-dot" cx="37.5" cy="23.5" r="3.4" fill="#ffd23f"/>
  <path class="head-line" pathLength="1" d="M19.5 30.5 Q24 24 28.5 30.5" fill="none" stroke="#3fc3ff" stroke-width="3.2" stroke-linecap="round"/>
  <path class="head-line" pathLength="1" d="M35.5 30.5 Q40 24 44.5 30.5" fill="none" stroke="#3fc3ff" stroke-width="3.2" stroke-linecap="round"/>
  <path class="head-line" pathLength="1" d="M23 43 Q32 50 41 43" fill="none" stroke="#222935" stroke-width="3" stroke-linecap="round"/>
</svg>`;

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
const successButtons = (next, hovered) => {
  const lit = name => hovered === name ? " is-hovered" : "";
  return `<button type="button" class="goal-go"><span>${next ? `Next level: ${next}` : "All levels"}</span></button>
    <div class="success-others"><button type="button" class="success-stay${lit("stay")}"><span>Stay on this level</span></button>${next
      ? `<button type="button" class="success-levels${lit("levels")}"><span>All levels</span></button>` : ""}</div>`;
};

// `number` goes in the title; `level` and `maps`, the number of its maps, are the line under it (a level
// of one map says its title alone, decided on 2026-12-05), `used` the ideas the learner used, `lines` and `steps`
// its numbers, `next` the title of the next level, and nothing more of it: the learner discovers it by
// going on. The last level of the game has none, and the main button goes back to all the levels. The
// code of a level is never shown here: the codes are for the teacher.
// `hovered` names the button drawn under the pointer, stay or levels.
function appSuccess(panel) {
  const { number, level, maps, used, lines, steps, next, hovered } = panel;
  return `<div class="app-popup app-success">
    <div class="success-top">
      <div class="success-band"></div>
      <div class="success-heading"><div class="success-band-title">Level ${number} done!</div>${SUCCESS_HEAD}</div>
      <div class="success-crossing"><img src="world-elements/daylight/robot.svg" alt=""><img src="world-elements/daylight/eyes-lit.svg" alt=""></div>
    </div>
    <p class="success-level"><b>${level}</b>${maps > 1 ? ` · <span>${maps} maps passed</span>` : ""}</p>
    <p class="success-numbers"><b>${lines}</b> lines · <b>${steps}</b> steps${maps > 1 ? " on the last map" : ""}</p>
    ${successUsed(used)}
    ${successButtons(next, hovered)}
  </div>`;
}

// Plays again what moves as the panel appears, for every panel of the page.
const replaySuccess = () => document.querySelectorAll(".app-success").forEach(panel =>
  panel.getAnimations({ subtree: true }).forEach(animation => { animation.cancel(); animation.play(); }));
