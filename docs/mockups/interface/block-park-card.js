// The card of a point of the inspection (step 27k4), written from the left, its progress along its top (70): its
// layouts and its borders to choose from, and the card alone, large, in its states. What was counted comes first, the
// part of the vehicle after it. Its style is block-park-card.css.
const CARD_LAYOUTS = {
  riddle: { name: "89 · The riddle", text: "The number first. What does it count? The part is the clue, and the card grows with the answer." },
  swapped: { name: "83 · Swapped", text: "What is counted is the title, the part a small line over it." },
  takeover: { name: "84 · The number takes over", text: "What is counted fills the card, then the number pushes it down and takes its place. The part is a label." },
  poster: { name: "85 · Poster", text: "White on ink, the number as wide as the card." },
  sentence: { name: "86 · The sentence", text: "A sentence to the class, with a blank where the number comes: the class guesses before the button." },
  button: { name: "87 · The part on the button", text: "The card holds the numbers alone; the button says what it inspects." },
  comparison: { name: "88 · The comparison first", text: "The number with what is counted, and what it is like in large." },
};
const CARD_BORDERS = {
  ink: "77 · Ink, as the board", amber: "78 · Amber, as the button", gray: "79 · Gray, quiet",
  blue: "80 · Blue, as its eyes", sticker: "81 · White then ink, a sticker", under: "82 · Ink, thicker below",
};
// How the riddle says that an error was met 87 times.
const CARD_TIMES = {
  none: { name: "90 · Nothing", text: "« 87, NameError », as « 912, programmes exécutés »: the nine cards are made the same way." },
  cross: { name: "91 · ×87", text: "The sign of a combo in a game, stuck to the number." },
  answer: { name: "92 · In the answer", text: "The number alone, then « fois NameError »." },
  same: { name: "93 · All in one", text: "« 87 fois » in the font and the size of the number." },
};
const CARD_STATES = [["Before the button", 0], ["The most frequent error, the last point", 17], ["Once inspected", 1]];
// What the layouts say of each point beside CLASS_CHECKS: its sentence, around the number, and its button.
const CARD_WORDS = {
  programs: ["Vous avez lancé", "programmes", "Contrôler le moteur"], steps: ["Votre robot a fait", "pas", "Contrôler la boîte de vitesses"],
  cells: ["Il a parcouru", "cases", "Contrôler les chenilles"], hints: ["Vous avez demandé", "indices", "Contrôler les phares"],
  manual: ["Vous avez ouvert le manuel", "fois", "Contrôler le carnet d’entretien"], stopped: ["Vous l’avez arrêté en route", "fois", "Contrôler les freins"],
  hardest: ["Votre niveau le plus coriace", "118 programmes", "Passer au banc d’essai"], star: ["Votre erreur star", "87 fois", "Contrôler les pannes"],
  walls: ["Votre robot a touché", "murs", "Contrôler les pare-chocs"],
};
const cardPanel = () => `<div class="check-cells" aria-hidden="true">${CLASS_CHECKS.map(() => "<i></i>").join("")}</div><p class="check-place"></p>
  <div class="card-lines"><p class="card-part"></p><p class="card-counts"></p><p class="card-before"></p><p class="card-answer"><span class="card-room"></span><span class="card-number"></span></p><p class="card-after"></p><p class="card-answers"></p><p class="card-like"></p></div>
  <button type="button" class="goal-go check-go" data-class="next"><span class="is-plain"></span><span class="is-of-part"></span></button>`;
// `isStill`: the number is written at once, without counting up to it.
function writeCard(panel, step, { isStill = classStill(), layout = panel.parentElement.dataset.layout, times = chosen.cardtimes } = {}) {
  const { check, shown } = classStep(step);
  const at = Math.floor(step / 2);
  const [before, after, button] = CARD_WORDS[check.key];
  // An error is told by its name in Python, as the learners have met it.
  const name = check.key === "star" ? "NameError" : check.name;
  // The riddle always shows a number; its answer is what it counts, or the name that it is about.
  const isRiddle = layout === "riddle";
  const isNamed = Boolean(name) && !isRiddle;
  const answer = isNamed ? name : classDigits(check.value);
  const unit = after.replace(/^\d+ /, "");
  const isStar = check.key === "star";
  const around = isRiddle && isStar ? { cross: ["×", ""], same: ["", "\u00a0fois"] }[times] ?? ["", ""] : ["", ""];
  const hasUnit = isRiddle && Boolean(name) && times === "same" && !isStar;
  const answers = !name ? check.label : times !== "answer" ? name : isStar ? `fois ${name}` : `${unit} sur ${name}`;
  const next = at === CLASS_CHECKS.length - 1 ? "Voir le rapport" : "Point suivant";
  panel.className = `check-panel ${shown ? "is-shown" : ""} ${isNamed ? "has-name" : name ? "is-named" : ""} ${hasUnit ? "has-unit" : ""}`;
  panel.dataset.step = step;
  // The longest word holds in the width of the card, and so does any number on the way to the last one.
  panel.style.setProperty("--chars", isNamed ? Math.max(...answer.split(" ").map(word => word.length)) : answer.length + around.join("").length);
  panel.style.setProperty("--unit-chars", unit.length);
  panel.style.setProperty("--char-wide", isNamed ? .61 : .57);
  for (const [place, text] of Object.entries({
    ".check-place": `Point de contrôle ${at + 1} / ${CLASS_CHECKS.length}`, ".card-part": check.part, ".card-counts": check.counts, ".card-before": before, ".card-after": isNamed ? after : unit,
    ".card-room": answer, ".card-number": answer, ".card-answers": answers, ".card-like": inFrench(check.like), ".is-plain": shown ? next : "Contrôler", ".is-of-part": shown ? next : button,
  })) panel.querySelector(place).textContent = text;
  for (const number of panel.querySelectorAll(".card-answer span")) [number.dataset.before, number.dataset.after] = around;
  panel.querySelectorAll(".check-cells i").forEach((cell, index) => { cell.className = index < at || index === at && shown ? "is-done" : index === at ? "is-here" : ""; });
  // In the riddle, the number is there from the start: it counts up as its card comes in, the first with the film.
  const number = panel.querySelector(".card-number");
  delete number.dataset.counting;
  if (!isStill && (isRiddle ? !shown && step > 0 : shown && !isNamed)) countUp(number, check.value, 700);
}
// The card inspected: it grows upward, its button staying under the pointer, and each line goes from where it was to
// its new place.
const CARD_GROWS = { duration: 420, easing: "cubic-bezier(.3, 1.25, .5, 1)" };
function inspectCard(panel, step) {
  const linesOf = () => new Map([...panel.querySelectorAll(".card-lines > *")].filter(line => line.offsetHeight).map(line => [line, { left: line.offsetLeft, top: line.offsetTop, size: parseFloat(getComputedStyle(line).fontSize) }]));
  const [lines, high] = [linesOf(), panel.offsetHeight];
  writeCard(panel, step);
  if (classStill()) return;
  panel.animate([{ height: `${high}px` }, { height: `${panel.offsetHeight}px` }], CARD_GROWS);
  for (const [line, { left, top, size }] of linesOf()) {
    const was = lines.get(line);
    line.animate(was ? [{ transform: `translate(${was.left - left}px, ${was.top - top}px) scale(${was.size / size})` }, { transform: "none" }] : [{ opacity: 0 }, { opacity: 1 }], was ? CARD_GROWS : { duration: 260, delay: 120, fill: "backwards" });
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

// A card out of the film: nothing in it can be clicked. `own` is what it keeps whatever is chosen on the page.
const cardAlone = (step, own = {}) => {
  const place = document.createElement("div");
  place.innerHTML = `<div class="check-panel">${cardPanel()}</div>`;
  writeCard(place.firstElementChild, step, { isStill: true, layout: own.layout ?? chosen.cardlayout, times: own.times });
  return `<div class="park-stage" data-layout="${own.layout ?? chosen.cardlayout}" ${own.layout ? "data-own" : ""} ${own.border ? `data-border="${own.border}"` : ""} inert>${place.innerHTML}</div>`;
};
// The sizes of the card follow the page that holds it, here smaller than in the film.
const cardFloor = (content, kind) => `<div class="app-window class-window card-floor ${kind}" lang="fr"><div class="card-page">${content}</div></div>`;
const cardStates = () => cardFloor(CARD_STATES.map(([name, step]) => `<figure>${cardAlone(step)}<figcaption lang="en">${name}</figcaption></figure>`).join(""), "is-large");
const cardBorders = () => cardFloor(Object.entries(CARD_BORDERS).map(([key, name]) => `<figure data-gives="cardborder ${key}">${cardAlone(1, { border: key })}<figcaption lang="en"><button type="button">${name}</button></figcaption></figure>`).join(""), "is-small");
const cardTimes = () => `<div class="card-layouts">${Object.entries(CARD_TIMES).map(([key, { name, text }]) => `<div class="card-layout" data-gives="cardtimes ${key}">
  <p><button type="button">${name}</button> ${text}</p>${cardFloor([16, 17, 15].map(step => `<figure>${cardAlone(step, { layout: "riddle", times: key })}</figure>`).join(""), "is-small")}</div>`).join("")}</div>`;
const cardLayouts = () => `<div class="card-layouts">${Object.entries(CARD_LAYOUTS).map(([key, { name, text }]) => `<div class="card-layout" data-gives="cardlayout ${key}">
  <p><button type="button">${name}</button> ${text}</p>${cardFloor([0, 1, 17].map(step => `<figure>${cardAlone(step, { layout: key })}</figure>`).join(""), "is-small")}</div>`).join("")}</div>`;

// The choices of the card, on the page at once: the film goes on.
function dressCards() {
  for (const key of ["cardborder", "cardlayout", "cardtimes", "classcase"]) {
    document.documentElement.dataset[key] = chosen[key];
    for (const tab of document.querySelectorAll(`button[data-variant="${key}"]`)) tab.setAttribute("aria-pressed", tab.dataset.value === chosen[key]);
  }
  for (const stage of document.querySelectorAll(".park-stage:not([data-own])")) {
    stage.dataset.layout = chosen.cardlayout;
    const panel = stage.querySelector(".check-panel");
    writeCard(panel, Number(panel.dataset.step), { isStill: true });
  }
  againBeforeButton();
}
document.addEventListener("click", event => {
  const [key, value] = event.target.closest?.("[data-gives]")?.dataset.gives.split(" ") ?? [];
  if (!key) return;
  chosen[key] = value;
  keepInAddress();
  dressCards();
});
