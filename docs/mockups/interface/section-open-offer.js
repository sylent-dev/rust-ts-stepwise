// Open (step 21e3a): the robot offers the hint, once, at the end of the third try that fails, in a small
// bubble of its own under the place of the level, which blocks nothing: the learner may go on typing.
// It names the manual first; until the step of the manual, it offers the hint alone. Show hint opens the
// bubble of the goal with the hint shown; × or Escape refuses it, and so does a program that starts.
// Three looks, the tab Offer of the hint at the top of the page: 1. a small bubble, as the one of the
// goal, 2. the robot alone, its words in a bubble of their own, 3. one line under the number.
const OFFER_WORDS = {
  manual: "Stuck? The manual may help, or I can give you a hint.",
  alone: "Stuck? I can give you a hint.",
};

VARIANTS.offer = {
  label: "Offer of the hint",
  options: { bubble: "1. A small bubble", robot: "2. The robot alone", line: "3. One line" },
  fallback: "bubble",
};
chosen.offer = accepts(VARIANTS.offer, params.get("offer")) ? params.get("offer") : VARIANTS.offer.fallback;

// The offer, with the manual or without it (until the step of the manual), in the look of the tab.
function appOffer({ manual = true } = {}) {
  const words = manual ? OFFER_WORDS.manual : OFFER_WORDS.alone;
  const links = `<div class="goal-links offer-links">${manual ? '<button type="button" class="goal-link">Read the manual</button>' : ""}<button type="button" class="goal-link">Show hint</button></div>`;
  const robot = `<img class="offer-robot" src="world-elements/daylight/logo.svg" alt="">`;
  const close = `<button type="button" class="app-close" title="No, thanks">${ICONS.close(15)}</button>`;
  switch (chosen.offer) {
    case "robot":
      return `<div class="offer is-robot" role="status">${robot}<div class="offer-speech"><p class="offer-words">${words}</p>${links}${close}</div></div>`;
    case "line":
      return `<div class="app-popup offer is-line" role="status">${robot}<p class="offer-words">${words}</p>${links}${close}</div>`;
    default:
      return `<div class="app-popup offer is-bubble" role="status"><div class="offer-says">${robot}<p class="offer-words">${words}</p></div>${links}${close}</div>`;
  }
}

const offerBoard = (title, options) => `<div><span class="goal-board-title">${title}</span><div class="app-window offer-board">${appOffer(options)}</div></div>`;

// The third run of Paint a square that fails: the square of side 2 of the section Goal not met.
const offerWindow = () => {
  const square = ["2,1", "3,1", "4,1", "4,2", "4,3", "3,3", "2,3", "2,2", "2,1"];
  const missed = SAMPLE_SQUARE.filter(cell => !square.includes(cell));
  return appWindow({
    editor: { lines: SAMPLE_CODE(2), state: "Ended · goal not met", steps: 50, cursor: "Ln 10, Col 17" },
    map: appWorld({ painted: square, robot: "2,1", facing: "east", lit: "failure", missed }),
    panels: { tab: "Console", content: consolePrints("Sides done: 1", "Sides done: 2", "Sides done: 3", "Sides done: 4") + consoleGoal(`The goal is not met: ${missed.length} cells are not red.`) },
    overlay: `<div class="offer-place">${appOffer()}</div>`,
  });
};

SECTIONS.push(["Open: the robot offers the hint", () => `
  <div class="goal-boards">
    ${offerBoard("With the manual, which comes first")}
    ${offerBoard("Until the step of the manual: the hint alone", { manual: false })}
  </div>
  <div class="goal-real"><span class="goal-board-title">At the end of the third try that fails, 1280 × 720: the learner may go on typing</span>${offerWindow()}</div>`]);
