// Before the film (step 27k4): the garage is closed, and the card asks for the files of the class, at the place that
// it keeps to the end. They are dropped anywhere on the window, or chosen with its button; then it says how many journals it
// has read, and the teacher starts the inspection when the class is ready. No file is ever named. Its style is
// block-park-start.css.
const PARK_STARTS = {
  arrives: { name: "On arriving", says: "Dépose ici les journaux de la classe.", note: "Rien n’est envoyé : les fichiers restent sur cet ordinateur.", button: "Choisir les fichiers" },
  over: { name: "Files held over the window", says: "Lâche les fichiers ici.", note: "Rien n’est envoyé : les fichiers restent sur cet ordinateur.", button: "Choisir les fichiers" },
  ready: { name: "Every file is a journal", number: 20, says: "journaux prêts", button: "Commencer", isReady: true },
  some: { name: "Some are left out, a line for each reason", number: 17, says: "journaux prêts", notes: ["2 fichiers laissés de côté : ce ne sont pas des journaux, ou ils sont abîmés.", "1 journal laissé de côté : il a été modifié après son export."], button: "Commencer", isReady: true },
  few: { name: "Too few for a class", number: 2, says: "journaux", notes: ["Il en faut au moins 3, pour que personne ne soit reconnu.", "1 fichier laissé de côté : ce n’est pas un journal, ou il est abîmé."], button: "Ajouter des fichiers" },
  none: { name: "Not one journal", number: 0, says: "journal", notes: ["1 fichier laissé de côté : ce n’est pas un journal, ou il est abîmé.", "Un journal vient du jeu. Son nom ressemble à stepwise-a7f3c2.json."], button: "Choisir d’autres fichiers" },
};
function writeStart(panel, key) {
  const { number, says, note, notes = note ? [note] : [], button } = PARK_STARTS[key];
  panel.className = `check-panel is-waiting ${number === undefined ? "" : "is-read"}`;
  panel.querySelector(".card-start").innerHTML = `<h1>Contrôle technique</h1>${number === undefined ? "" : `<b>${number}</b>`}<p>${says}</p>${notes.map(line => `<small>${inFrench(line)}</small>`).join("")}`;
  panel.querySelector(".check-go span").textContent = button;
  panel.closest(".park-stage").classList.toggle("is-over", key === "over");
}
// The film waits on its first image.
function waitForFiles() {
  Object.assign(parkLive, { ...PARK_FRESH, time: 0, isPlaying: false, start: "arrives" });
  startPark();
}
// The files are read: whatever they are, the mock-up has its made-up class.
function readFiles() {
  parkLive.start = "ready";
  changeCard(parkScreen().querySelector(".check-panel"), panel => writeStart(panel, "ready"), ".card-start > *");
  drawParkNow();
  focusGo();
}
// The card goes down, then the shutter goes up.
function startInspection() {
  if (classStill()) { playPark(); return; }
  parkScreen().querySelector(".check-panel").animate([{ translate: "0 0" }, { translate: "0 calc(100% + 12cqh)" }], { duration: 340, easing: "cubic-bezier(.5, 0, .9, .5)", fill: "forwards" }).finished.then(move => { playPark(); move.cancel(); });
}
const goOnFromStart = () => PARK_STARTS[parkLive.start].isReady ? startInspection() : readFiles();
for (const kind of ["dragover", "dragleave", "drop"]) document.addEventListener(kind, event => {
  const screen = event.target.closest?.("#park-live");
  if (!screen || !parkLive.start) return;
  event.preventDefault();
  if (kind === "drop") readFiles();
  else if (kind === "dragover" || !screen.contains(event.relatedTarget)) writeStart(screen.querySelector(".check-panel"), kind === "dragover" ? "over" : parkLive.start);
});

// Its states, side by side.
const paintStarts = () => document.querySelectorAll("[data-start] canvas").forEach(canvas => paintPark(canvas, parkAt(0)));
const startStates = () => {
  setTimeout(() => {
    document.querySelectorAll("[data-start]").forEach(still => writeStart(still.querySelector(".check-panel"), still.dataset.start));
    paintStarts();
  });
  return `<div class="start-board">${Object.entries(PARK_STARTS).map(([key, { name }]) => `<div class="page-slot" data-start="${key}"><span>${name}</span>
    <div class="app-window class-window start-window" lang="fr" inert><div class="class-page"><div class="class-stage park-stage"><canvas></canvas><div class="check-panel">${cardPanel()}</div></div></div></div></div>`).join("")}</div>`;
};
