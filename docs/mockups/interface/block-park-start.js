// Before the film (step 27k4): the garage is closed, and the card asks for the files of the class, at the place that
// it keeps to the end. They are dropped anywhere on the window, or chosen with its button. Its style is
// block-park-start.css.
const PARK_START_TEXTS = { title: "Contrôle technique", asks: "Dépose ici les journaux de la classe.", drops: "Lâche les fichiers ici.", note: "Rien n’est envoyé : les fichiers restent sur cet ordinateur." };
function writeStart(panel, { isOver = false } = {}) {
  const { title, asks, drops, note } = PARK_START_TEXTS;
  panel.className = "check-panel is-waiting";
  panel.querySelector(".card-start").innerHTML = `<h1>${title}</h1><p>${isOver ? drops : asks}</p><small>${inFrench(note)}</small>`;
  panel.querySelector(".check-go span").textContent = "Choisir les fichiers";
  panel.closest(".park-stage").classList.toggle("is-over", isOver);
}
// The film waits on its first image.
function waitForFiles() {
  Object.assign(parkLive, { ...PARK_FRESH, time: 0, isPlaying: false, isWaiting: true });
  startPark();
}
// The card goes down, then the shutter goes up.
function takeFiles() {
  const panel = parkScreen().querySelector(".check-panel");
  parkScreen().querySelector(".park-stage").classList.remove("is-over");
  if (classStill()) { playPark(); return; }
  panel.animate([{ translate: "0 0" }, { translate: "0 calc(100% + 12cqh)" }], { duration: 340, easing: "cubic-bezier(.5, 0, .9, .5)", fill: "forwards" }).finished.then(move => { playPark(); move.cancel(); });
}
// The files over the window, then dropped: whatever they are, the mock-up plays its made-up class.
for (const kind of ["dragover", "dragleave", "drop"]) document.addEventListener(kind, event => {
  const screen = event.target.closest?.("#park-live");
  if (!screen || !parkLive.isWaiting) return;
  event.preventDefault();
  if (kind === "drop") takeFiles();
  else if (kind === "dragover" || !screen.contains(event.relatedTarget)) writeStart(screen.querySelector(".check-panel"), { isOver: kind === "dragover" });
});

// Its two states, side by side.
const startStates = () => {
  setTimeout(() => document.querySelectorAll(".start-window .park-stage").forEach((stage, index) => {
    paintPark(stage.querySelector("canvas"), parkAt(0, chosen.filmcamera));
    writeStart(stage.querySelector(".check-panel"), { isOver: index === 1 });
  }));
  return `<div class="start-board">${["On arriving", "Files held over the window"].map(name => `<div class="page-slot"><span>${name}</span>
    <div class="app-window class-window start-window" lang="fr" inert><div class="class-page"><div class="class-stage park-stage"><canvas></canvas><div class="check-panel">${cardPanel()}</div></div></div></div></div>`).join("")}</div>`;
};
