// The report that ends the inspection (step 27k4): the card of the last point grows into the nine results at once, in
// two ways to choose from. Its style is block-park-report.css.
const CARD_REPORTS = {
  list: { name: "97 · The list", text: "A result a line, beside the robot: as the sheet of a garage." },
  sheet: { name: "98 · The large sheet", text: "Nine small cards in three rows, over the robot." },
};
// What the list leaves out of a result, its style hides: the clue of a number, the number of a name.
const reportResults = () => `<p class="report-title">Rapport du contrôle</p><ol>${CLASS_CHECKS.map(({ part, value, name, label }) =>
  `<li class="${name ? "is-named" : ""}" style="--answer-chars: ${(name ?? label).length}"><span class="result-clue">${part}</span><b class="result-number">${classDigits(value)}</b><span class="result-answer">${name ?? label}</span></li>`).join("")}</ol>`;
function writeReport(panel, kind = chosen.cardreport) {
  panel.className = "check-panel is-shown is-reported";
  Object.assign(panel.dataset, { step: CLASS_REPORT, report: kind });
  panel.querySelector(".card-report").innerHTML = reportResults();
  panel.querySelector(".check-place").textContent = "";
  for (const cell of panel.querySelectorAll(".check-cells i")) cell.className = "is-done";
  panel.querySelector(".check-go span").textContent = "Fin du contrôle";
}
// The card grows from its corner, its button staying at the bottom; once there is room, the results come down one
// after the other.
function showReport(panel, kind) {
  const sizeOf = () => ({ width: `${panel.offsetWidth}px`, height: `${panel.offsetHeight}px` });
  const before = sizeOf();
  writeReport(panel, kind);
  if (classStill()) return;
  panel.animate([before, sizeOf()], { duration: 460, easing: "cubic-bezier(.3, .9, .3, 1)" });
  panel.querySelectorAll(".report-title, .card-report li").forEach((line, index) =>
    line.animate([{ opacity: 0, transform: "translateY(-2.4cqh)" }, { opacity: 1, transform: "none" }], { duration: 340, delay: 260 + index * 60, easing: "cubic-bezier(.2, .7, .2, 1)", fill: "backwards" }));
}

// The two side by side, over the robot parked; a click gives one to the film, and shows here how it comes.
const cardReports = () => {
  setTimeout(paintReports);
  return `<div class="report-board">${Object.entries(CARD_REPORTS).map(([key, { name, text }]) => `<figure data-card-report="${key}">
    <figcaption><button type="button">${name}</button> ${text}</figcaption>
    <div class="app-window class-window report-window" lang="fr" inert><div class="class-page"><div class="class-stage park-stage"><canvas></canvas><div class="check-panel">${cardPanel()}</div></div></div></div></figure>`).join("")}</div>`;
};
function paintReports() {
  for (const still of document.querySelectorAll("[data-card-report]")) {
    paintPark(still.querySelector("canvas"), parkAt(PARK.ends + .6, chosen.filmcamera));
    writeReport(still.querySelector(".check-panel"), still.dataset.cardReport);
  }
}
// The report chosen, on the page at once.
function dressReport() {
  document.documentElement.dataset.cardreport = chosen.cardreport;
  for (const tab of document.querySelectorAll('button[data-variant="cardreport"]')) tab.setAttribute("aria-pressed", tab.dataset.value === chosen.cardreport);
  if (parkLive.step === CLASS_REPORT) goToReport();
}
document.addEventListener("click", event => {
  const still = event.target.closest?.("[data-card-report]");
  if (!still) return;
  chosen.cardreport = still.dataset.cardReport;
  keepInAddress();
  dressReport();
  const panel = still.querySelector(".check-panel");
  writeCard(panel, CLASS_REPORT - 1, { isStill: true });
  setTimeout(() => showReport(panel, chosen.cardreport), classStill() ? 0 : 400);
});
