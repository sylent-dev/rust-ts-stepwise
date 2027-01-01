// The card of a point of the inspection (step 27k4), written from the left, its progress along its top (70): its
// borders to choose from, and the card alone, large, in its states. Its style is block-park-card.css.
const CARD_BORDERS = {
  ink: "77 · Ink, as the board", amber: "78 · Amber, as the button", gray: "79 · Gray, quiet",
  blue: "80 · Blue, as its eyes", sticker: "81 · White then ink, a sticker", under: "82 · Ink, thicker below",
};
const CARD_STATES = [["Before the button", 0], ["Once inspected", 1], ["The longest title, point 8", 15]];
// A card out of the film: nothing in it can be clicked.
const cardAlone = (step, border = "") => {
  const place = document.createElement("div");
  place.innerHTML = `<div class="check-panel">${checkPanel()}</div>`;
  writeCheck(place.firstElementChild, step, { isStill: true });
  return `<div class="park-stage" ${border && `data-border="${border}"`} inert>${place.innerHTML}</div>`;
};
// The sizes of the card follow the page that holds it, here a little smaller than in the film.
const cardFloor = (content, kind) => `<div class="app-window class-window card-floor ${kind}" lang="fr"><div class="card-page">${content}</div></div>`;
const cardStates = () => cardFloor(CARD_STATES.map(([name, step]) => `<figure>${cardAlone(step)}<figcaption lang="en">${name}</figcaption></figure>`).join(""), "is-large");
const cardBorders = () => cardFloor(Object.entries(CARD_BORDERS).map(([key, name]) => `<figure data-card-border="${key}">${cardAlone(1, key)}<figcaption lang="en"><button type="button">${name}</button></figcaption></figure>`).join(""), "is-small");

// The tabs of the card, on the page at once: the film goes on.
function dressCards() {
  document.documentElement.dataset.cardborder = chosen.cardborder;
  document.documentElement.dataset.classcase = chosen.classcase;
  for (const tab of document.querySelectorAll('button[data-variant="cardborder"]')) tab.setAttribute("aria-pressed", tab.dataset.value === chosen.cardborder);
}
document.addEventListener("click", event => {
  const border = event.target.closest?.("[data-card-border]")?.dataset.cardBorder;
  if (!border) return;
  chosen.cardborder = border;
  keepInAddress();
  dressCards();
});
