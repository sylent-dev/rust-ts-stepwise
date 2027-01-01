// The report that ends the inspection (step 27k4): the card of the last point grows into the nine results, a line
// each, beside the robot (97). Its style is block-park-report.css.
const reportResults = () => `<p class="report-title">Rapport du contrôle technique</p><ol>${CLASS_CHECKS.map(({ part, value, name, label }) =>
  `<li><span>${name ? part : label}</span><b class="${name ? "is-name" : ""}" style="--answer-chars: ${name?.length ?? 1}">${name ?? classDigits(value)}</b></li>`).join("")}</ol>`;
function writeReport(panel) {
  panel.className = "check-panel is-shown is-reported";
  panel.dataset.step = CLASS_REPORT;
  panel.querySelector(".card-report").innerHTML = reportResults();
  panel.querySelector(".check-place").textContent = "";
  for (const cell of panel.querySelectorAll(".check-cells i")) cell.className = "is-done";
  panel.querySelector(".check-go span").textContent = "Terminer le contrôle";
}
// The card takes the size of what comes next, its button staying at the bottom; then the lines that `lines` finds
// come down one after the other.
function changeCard(panel, write, lines) {
  const sizeOf = () => (({ width, height, bottom }) => ({ width, height, bottom }))(getComputedStyle(panel));
  const before = sizeOf();
  write(panel);
  if (classStill()) return;
  panel.animate([before, sizeOf()], { duration: 460, easing: "cubic-bezier(.3, .9, .3, 1)" });
  panel.querySelectorAll(lines).forEach((line, index) =>
    line.animate([{ opacity: 0, transform: "translateY(-2.4cqh)" }, { opacity: 1, transform: "none" }], { duration: 340, delay: 260 + index * 60, easing: "cubic-bezier(.2, .7, .2, 1)", fill: "backwards" }));
}
const showReport = panel => changeCard(panel, writeReport, ".report-title, .card-report li");
