// Section, open (step 31b2): the status bar in French, whose longest states don't hold in the half
// of a window of 1280 pixels. Each tab hides the end of the state otherwise once the bar is too
// short, the whole state in the tip of the browser under the pointer; the slider sets the width of
// the bar, 640 pixels being the code of a window of 1280.

VARIANTS.statusFit = {
  label: "French status bar",
  options: {
    reminder: "1. The reminder goes, a tip on hover",
    ellipsis: "2. The state ends with …, a tip on hover",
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

// A state cut, its reminder gone or its end in …, shows whole in the tip of the browser, as the
// squares of the speed name their speed: measured, since what is cut depends on the length of the
// state and on the width of the bar.
function fitFrenchStatus(bar) {
  const state = bar.querySelector("b");
  const cut = state.scrollWidth > state.clientWidth || state.scrollHeight > state.clientHeight;
  if (cut) state.title = state.textContent.trim();
  else state.removeAttribute("title");
}
const statusObserver = new ResizeObserver(entries => {
  for (const entry of entries) fitFrenchStatus(entry.target);
});

SECTIONS.push(["Open: the status bar in French", () => {
  requestAnimationFrame(() => {
    statusObserver.disconnect();
    for (const bar of document.querySelectorAll(".status-french")) statusObserver.observe(bar);
  });
  return `<p class="status-intro">At 1280 pixels, the code and its bar are 640 pixels wide: the longest French state passes the edge by 41 to 84 pixels, as its line and its steps grow, and today the bar cuts what passes it, the cursor first. A state cut shows whole in the tip of the browser, under the pointer: drawn on the first French bar, and live on every bar cut. The slider widens the bar, as a wider window does.</p>
  <div class="status-board" data-fit="${chosen.statusFit}">
    <figure><figcaption>English, for comparison: paused on a breakpoint</figcaption>${frenchStatus(
      { state: "Paused at line 12 · breakpoint", reminder: "Reset to edit", tone: "paused", steps: "1,234 steps" }, { speed: "Speed", cursor: "Ln 12, Col 5" })}</figure>
    <figure class="status-pointed"><figcaption>Paused on a breakpoint, the pointer resting on the state</figcaption>${frenchStatus(FRENCH_STATUS[3])}
      <svg class="status-pointer" viewBox="0 0 12 18" width="12" height="18" aria-hidden="true"><path d="M1 1 L1 15 L4.5 11.5 L7 17 L9 16 L6.5 10.5 L11 10.5 Z" fill="#fff" stroke="#000" stroke-width="1" stroke-linejoin="round"/></svg>
      <span class="status-tip">${FRENCH_STATUS[3].state} · ${FRENCH_STATUS[3].reminder}</span></figure>
    ${FRENCH_STATUS.map(status => `<figure><figcaption>${status.caption}</figcaption>${frenchStatus(status)}</figure>`).join("")}
  </div>`;
}]);
