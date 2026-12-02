// Open (step 21e3a): the robot offers the hint, once, at the end of the third try that fails, under the
// place of the level, and blocks nothing: the learner may go on typing. The robot alone, its words in a
// bubble of their own, the words manual and hint its links, without buttons (asked by the owner on
// 2026-12-02, over a small bubble with Read the manual and Show hint as the bubble of the goal has them,
// the robot alone with those buttons, and one line under the number). It names the manual first; until
// the step of the manual, it offers the hint alone. The hint opens the bubble of the goal with the hint
// shown; × or Escape refuses it, and so does a program that starts. Three places for ×, the tab Cross of
// the offer at the top of the page: A. in the bubble, B. on its corner, C. in the bubble under the pointer.
const offerLink = word => `<button type="button" class="offer-link">${word}</button>`;
const OFFER_WORDS = {
  manual: `Stuck? The ${offerLink("manual")} may help, or I can give you a ${offerLink("hint")}.`,
  alone: `Stuck? I can give you a ${offerLink("hint")}.`,
};

VARIANTS.offer = {
  label: "Cross of the offer",
  options: { inside: "A. In the bubble", corner: "B. On its corner", hover: "C. Under the pointer" },
  fallback: "inside",
};
chosen.offer = accepts(VARIANTS.offer, params.get("offer")) ? params.get("offer") : VARIANTS.offer.fallback;

// To try (asked by the owner on 2026-12-02): a light gray border, strongest beside the robot, which fades
// to nothing toward the right; the light of the border and where it is gone, each on a slider.
VARIANTS.offerBorder = { label: "Border, its light", range: { min: 0, max: 60, step: 1 }, unit: "%", variable: "--offer-border", fallback: "30" };
VARIANTS.offerFade = { label: "Border, gone at", range: { min: 10, max: 100, step: 5 }, unit: "%", variable: "--offer-fade", fallback: "70" };
for (const key of ["offerBorder", "offerFade"]) chosen[key] = accepts(VARIANTS[key], params.get(key)) ? params.get(key) : VARIANTS[key].fallback;

// The offer, with the manual or without it (until the step of the manual), its cross where the tab puts
// it; `hovered` draws it under the pointer.
function appOffer({ manual = true, hovered = false } = {}) {
  const close = `<button type="button" class="app-close offer-close" title="No, thanks">${ICONS.close(chosen.offer === "corner" ? 12 : 15)}</button>`;
  return `<div class="offer is-cross-${chosen.offer}${hovered ? " is-hovered" : ""}" role="status">
    <img class="offer-robot" src="world-elements/daylight/logo.svg" alt="">
    <div class="offer-speech"><p class="offer-words">${manual ? OFFER_WORDS.manual : OFFER_WORDS.alone}</p>${close}</div>
  </div>`;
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
    ${chosen.offer === "hover" ? offerBoard("The same, under the pointer", { hovered: true }) : ""}
    ${offerBoard("Until the step of the manual: the hint alone", { manual: false })}
  </div>
  <div class="goal-real"><span class="goal-board-title">At the end of the third try that fails, 1280 × 720: the learner may go on typing</span>${offerWindow()}</div>`]);
