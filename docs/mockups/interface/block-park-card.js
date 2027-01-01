// The card of a point of the inspection (step 27k4), its progress along its top (70). A riddle
// (89): the part of the vehicle is the clue of the number, and the card grows with the answer, what was counted or the
// name that the number is about (90). Here, the card alone, large, in its states, and its borders to choose from. Its
// style is block-park-card.css.
const CARD_BORDERS = {
  ink: "77 · Ink, as the board", amber: "78 · Amber, as the button", gray: "79 · Gray, quiet",
  blue: "80 · Blue, as its eyes", sticker: "81 · White then ink, a sticker", under: "82 · Ink, thicker below",
};
const CARD_STATES = [["Before the button", 0], ["The most frequent error, the last point", 17], ["Once inspected", 1]];
const cardPanel = () => `<div class="check-cells" aria-hidden="true">${CLASS_CHECKS.map(() => "<i></i>").join("")}</div><p class="check-place"></p>
  <div class="card-lines"><p class="card-clue"></p><p class="card-number"><span></span></p><p class="card-answer"></p></div>
  <button type="button" class="goal-go check-go" data-class="next"><span></span></button>`;
// `isStill`: the number is written at once, without counting up to it.
function writeCard(panel, step, { isStill = classStill() } = {}) {
  const { check, shown } = classStep(step);
  const at = Math.floor(step / 2);
  const isLast = at === CLASS_CHECKS.length - 1;
  const number = panel.querySelector(".card-number span");
  panel.className = `check-panel ${shown ? "is-shown" : ""}`;
  panel.dataset.step = step;
  // Any number on the way to the last one holds in the width of the card.
  panel.style.setProperty("--chars", classDigits(check.value).length);
  panel.style.setProperty("--answer-chars", (check.name ?? check.label).length);
  for (const [place, text] of Object.entries({
    ".check-place": `Point de contrôle ${at + 1} / ${CLASS_CHECKS.length}`, ".card-clue": check.part, ".card-number span": classDigits(check.value), ".card-answer": check.name ?? check.label,
    ".check-go span": !shown ? "Contrôler" : isLast ? "Voir le rapport" : "Point suivant",
  })) panel.querySelector(place).textContent = text;
  // The number keeps the width of the last one while it counts up: it doesn’t shake where it is centered.
  number.parentElement.dataset.room = classDigits(check.value);
  panel.querySelectorAll(".check-cells i").forEach((cell, index) => { cell.className = index < at || index === at && shown ? "is-done" : index === at ? "is-here" : ""; });
  // The number counts up as its card comes in, the first one with the film.
  delete number.dataset.counting;
  if (!isStill && !shown && step > 0) countUp(number, check.value, 700);
}
// The card inspected: it grows upward, its button staying under the pointer, and each line goes from where it was to
// its new place. Once there is room, the answer comes down from under the number, which hides what isn't out yet.
const CARD_GROWS = { duration: 420, easing: "cubic-bezier(.3, 1.25, .5, 1)" };
const ANSWER_COMES = { duration: 480, delay: 240, easing: "cubic-bezier(.2, .7, .2, 1)", fill: "backwards" };
const ANSWER_FROM = [{ opacity: 0, transform: "translateY(-100%)", clipPath: "inset(100% -1em -.3em -1em)" }, { opacity: 1, transform: "none", clipPath: "inset(0 -1em -.3em -1em)" }];
function inspectCard(panel, step) {
  const linesOf = () => new Map([...panel.querySelectorAll(".card-lines > *")].filter(line => line.offsetHeight).map(line => [line, { left: line.offsetLeft, top: line.offsetTop, size: parseFloat(getComputedStyle(line).fontSize) }]));
  const [lines, high] = [linesOf(), panel.offsetHeight];
  writeCard(panel, step);
  if (classStill()) return;
  panel.animate([{ height: `${high}px` }, { height: `${panel.offsetHeight}px` }], CARD_GROWS);
  for (const [line, { left, top, size }] of linesOf()) {
    const was = lines.get(line);
    line.animate(was ? [{ transform: `translate(${was.left - left}px, ${was.top - top}px) scale(${was.size / size})` }, { transform: "none" }] : ANSWER_FROM, was ? CARD_GROWS : ANSWER_COMES);
  }
}

// The next card, in the place of the one inspected: its lines come up one after the other, and its button doesn't move.
function nextCard(panel, step) {
  const high = panel.offsetHeight;
  writeCard(panel, step);
  if (classStill()) return;
  panel.animate([{ height: `${high}px` }, { height: `${panel.offsetHeight}px` }], { duration: 260, easing: "ease-out" });
  [...panel.querySelectorAll(".card-lines > *")].filter(line => line.offsetHeight).forEach((line, index) =>
    line.animate([{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], { duration: 280, delay: index * 60, easing: "ease-out", fill: "backwards" }));
}

// A card out of the film: nothing in it can be clicked. `border` is its own, whatever is chosen on the page.
const cardAlone = (step, border) => {
  const place = document.createElement("div");
  place.innerHTML = `<div class="check-panel">${cardPanel()}</div>`;
  writeCard(place.firstElementChild, step, { isStill: true });
  return `<div class="park-stage" ${border ? `data-border="${border}"` : ""} inert>${place.innerHTML}</div>`;
};
// The sizes of the card follow the page that holds it, here smaller than in the film.
const cardFloor = (content, kind) => `<div class="app-window class-window card-floor ${kind}" lang="fr"><div class="card-page">${content}</div></div>`;
const cardStates = () => cardFloor(CARD_STATES.map(([name, step]) => `<figure>${cardAlone(step)}<figcaption lang="en">${name}</figcaption></figure>`).join(""), "is-large");
const cardBorders = () => cardFloor(Object.entries(CARD_BORDERS).map(([key, name]) => `<figure data-card-border="${key}">${cardAlone(1, key)}<figcaption lang="en"><button type="button">${name}</button></figcaption></figure>`).join(""), "is-small");

// The tabs of the card, on the page at once: the film goes on.
function dressCards() {
  for (const key of ["cardborder", "cardalign", "classcase"]) {
    document.documentElement.dataset[key] = chosen[key];
    for (const tab of document.querySelectorAll(`button[data-variant="${key}"]`)) tab.setAttribute("aria-pressed", tab.dataset.value === chosen[key]);
  }
}
document.addEventListener("click", event => {
  const border = event.target.closest?.("[data-card-border]")?.dataset.cardBorder;
  if (!border) return;
  chosen.cardborder = border;
  keepInAddress();
  dressCards();
});
