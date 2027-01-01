// The words of the robot after its report (step 27k4), the end of the session: its hood closes, it looks at the class,
// and the card becomes its speech bubble, whose button is what the class answers. Two ways of filming it to choose
// from. Its style is block-park-words.css; the moves are those of parkAt (block-park-film.js).
const PARK_WORDS = [
  { says: "Merci à tous pour votre attention !", reply: "Merci à toi !" },
  { says: "La prochaine fois, prenez plus soin de moi !", reply: "Promis !" },
  { says: "À bientôt !" },
];
const PARK_ENDS = {
  beside: { name: "99 · From where it is", text: "Nothing moves but the robot: as calm as the nine cards." },
  face: { name: "100 · Face to face", text: "The camera comes down to its eyes: it talks to the class." },
};
function writeWords(panel, index) {
  const { says, reply } = PARK_WORDS[index];
  panel.className = `check-panel is-shown is-talking ${reply ? "" : "is-last"}`;
  panel.dataset.step = CLASS_REPORT + 1 + index;
  panel.querySelector(".card-words").textContent = inFrench(says);
  panel.querySelector(".check-go span").textContent = reply ?? "";
}
const showWords = (panel, index) => changeCard(panel, () => writeWords(panel, index), ".card-words");

// The three moments of each way, side by side.
const wordsBoard = () => {
  setTimeout(paintWords);
  return Object.entries(PARK_ENDS).map(([key, { name, text }]) => `<div class="words-row" data-words="${key}"><p><button type="button">${name}</button> ${text}</p>
    ${PARK_WORDS.map(() => `<div class="app-window class-window words-window" lang="fr" inert><div class="class-page"><div class="class-stage park-stage"><canvas></canvas><div class="check-panel">${cardPanel()}</div></div></div></div>`).join("")}</div>`).join("");
};
function paintWords() {
  for (const row of document.querySelectorAll("[data-words]")) row.querySelectorAll(".park-stage").forEach((stage, index) => {
    paintPark(stage.querySelector("canvas"), parkAt(PARK.ends + .6, chosen.filmcamera, undefined, { talked: Infinity, isHappy: index === PARK_WORDS.length - 1, end: row.dataset.words }));
    writeWords(stage.querySelector(".check-panel"), index);
  });
}
// The way chosen, in the film at once.
function dressWords() {
  document.documentElement.dataset.parkend = chosen.parkend;
  for (const tab of document.querySelectorAll('button[data-variant="parkend"]')) tab.setAttribute("aria-pressed", tab.dataset.value === chosen.parkend);
  if (parkLive.step > CLASS_REPORT) goToWords(0);
}
// A click on a way plays it in the film, from the report.
document.addEventListener("click", event => {
  const row = event.target.closest?.("[data-words]");
  if (!row) return;
  chosen.parkend = row.dataset.words;
  keepInAddress();
  dressWords();
  parkScreen().scrollIntoView({ block: "center" });
  goToReport();
  setTimeout(() => { if (parkLive.step === CLASS_REPORT) goToWords(0); }, classStill() ? 0 : 1400);
});
