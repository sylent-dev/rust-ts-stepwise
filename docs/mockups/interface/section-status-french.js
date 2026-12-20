// Section, open (step 31b2): the status bar in French, whose longest states don't hold in the half
// of a window of 1280 pixels. Each tab hides something else once the bar is too short; the slider
// sets the width of the bar, 640 pixels being the code of a window of 1280.

VARIANTS.statusFit = {
  label: "French status bar",
  options: {
    reminder: "1. The reminder goes",
    ellipsis: "2. The state ends with …",
    cursor: "3. The cursor goes",
    speed: "4. Speed, then the cursor go",
  },
  fallback: "reminder",
};
chosen.statusFit = accepts(VARIANTS.statusFit, params.get("statusFit")) ? params.get("statusFit") : VARIANTS.statusFit.fallback;
VARIANTS.statusWidth = { label: "Width of the bar", range: { min: 520, max: 1000, step: 10 }, fallback: "640", unit: "px", variable: "--status-width" };
chosen.statusWidth = accepts(VARIANTS.statusWidth, params.get("statusWidth")) ? params.get("statusWidth") : VARIANTS.statusWidth.fallback;

// The French states, from web/locales/fr/interface.ftl. `reminder` is the end that says how to
// change the code again, which the flash says too when the learner types.
const RESET_TO_EDIT = "Réinitialiser pour modifier";
const FRENCH_STATUS = [
  { caption: "Ready, two errors underlined", state: "Prêt", errors: "2 erreurs", steps: "0 pas" },
  { caption: "Running", state: "En cours", reminder: RESET_TO_EDIT, steps: "58 pas" },
  { caption: "Paused", state: "En pause à la ligne 12", reminder: RESET_TO_EDIT, tone: "paused", steps: "58 pas" },
  { caption: "Paused on a breakpoint: the longest", state: "En pause à la ligne 12 · point d’arrêt", reminder: RESET_TO_EDIT, tone: "paused", steps: "1\u202f234 pas" },
  { caption: "Error while running", state: "Erreur à la ligne 12", tone: "failed", steps: "58 pas" },
  { caption: "Goal not met", state: "Terminé · objectif non atteint", steps: "58 pas" },
  { caption: "A map passed", state: "Terminé · carte 2 réussie", tone: "passed", steps: "58 pas" },
  { caption: "The level done", state: "Terminé · niveau réussi", tone: "passed", steps: "58 pas" },
  { caption: "The flash: the learner typed while the program runs", state: "Réinitialiser pour modifier ton code.", tone: "flash", steps: "58 pas" },
];

const frenchStatus = ({ state, reminder, tone, errors, steps }, words = { speed: "Vitesse", cursor: "Ln 12, Col 5" }) =>
  `<div class="app-status status-french ${tone ? `is-${tone}` : ""}">
    <b><span class="status-main">${state}</span>${reminder ? `<span class="status-reminder">\u00a0· ${reminder}</span>` : ""}</b>
    ${errors ? `<span class="app-status-errors">${errors}</span>` : ""}
    <span class="app-steps">${steps}</span>
    <div class="app-speed"><span class="status-speed-name">${words.speed}</span>${[1, 2, 3, 4, 5].map(speed => `<i class="${speed <= 2 ? "is-on" : ""}"></i>`).join("")}</div>
    <span class="app-cursor">${words.cursor}</span>
  </div>`;

// Tab 4 hides the name of the speed, then the cursor, while the bar is too short: measured, since
// what is too short depends on the length of the state.
function fitFrenchStatus(bar) {
  const hidden = [bar.querySelector(".status-speed-name"), bar.querySelector(".app-cursor")];
  for (const element of hidden) element.hidden = false;
  bar.classList.remove("is-cut");
  if (document.documentElement.dataset.statusFit !== "speed") return;
  for (const element of hidden) {
    if (bar.scrollWidth <= bar.clientWidth) return;
    element.hidden = true;
  }
  bar.classList.toggle("is-cut", bar.scrollWidth > bar.clientWidth);
}
const statusObserver = new ResizeObserver(entries => {
  for (const entry of entries) fitFrenchStatus(entry.target);
});

SECTIONS.push(["Open: the status bar in French", () => {
  requestAnimationFrame(() => {
    statusObserver.disconnect();
    for (const bar of document.querySelectorAll(".status-french")) statusObserver.observe(bar);
  });
  return `<p class="status-intro">At 1280 pixels, the code and its bar are 640 pixels wide: the longest French state passes the edge by about 57 pixels, and today the bar cuts what passes it, the cursor first. The slider widens the bar, as a wider window does.</p>
  <div class="status-board" data-fit="${chosen.statusFit}">
    <figure><figcaption>English, for comparison: paused on a breakpoint</figcaption>${frenchStatus(
      { state: "Paused at line 12 · breakpoint", reminder: "Reset to edit", tone: "paused", steps: "1,234 steps" }, { speed: "Speed", cursor: "Ln 12, Col 5" })}</figure>
    ${FRENCH_STATUS.map(status => `<figure><figcaption>${status.caption}</figcaption>${frenchStatus(status)}</figure>`).join("")}
  </div>`;
}]);
