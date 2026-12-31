// The panel of a point of the inspection, from the header to the status bar: its band, the question that the class
// answers aloud, the number, and one button along its bottom, crossed by the robot as in the levels. It is drawn
// once, and each step writes in it, so that the button stays under the pointer.
const checkPanel = () => `<div class="check-band"><h1></h1><p class="check-place"></p>
    <div class="check-cells" aria-hidden="true">${CLASS_CHECKS.map(() => "<i></i>").join("")}</div></div>
  <div class="check-body"><p class="check-asks"></p><p class="check-answer"></p><p class="check-label"></p><p class="check-like"></p><p class="check-opinion"><i></i><span></span></p></div>
  <button type="button" class="goal-go check-go" data-class="next"><span></span></button>`;
function writeCheck(panel, step) {
  const { check, shown } = classStep(step);
  const at = Math.floor(step / 2);
  const write = (place, text) => { panel.querySelector(place).textContent = text; };
  panel.className = `check-panel ${shown ? `is-shown is-${check.grade}` : ""}`;
  write("h1", check.part);
  write(".check-place", `Point de contrôle ${at + 1} / ${CLASS_CHECKS.length}`);
  panel.querySelectorAll(".check-cells i").forEach((cell, index) => { cell.className = index < at || index === at && shown ? "is-done" : index === at ? "is-here" : ""; });
  // A verb and its pronoun stay on the same line: a word joiner after their hyphen.
  write(".check-asks", inFrench(check.asks).replaceAll("-", "-\u2060"));
  // The question says what the number counts: only an answer that is a name has words under it.
  const answer = panel.querySelector(".check-answer");
  answer.className = `check-answer ${check.name ? "is-name" : ""}`;
  answer.textContent = check.name ?? classDigits(check.value);
  write(".check-label", check.name ? check.label : "");
  write(".check-like", inFrench(check.like));
  write(".check-opinion span", check.opinion);
  write(".check-go span", !shown ? "Contrôler" : at === CLASS_CHECKS.length - 1 ? "Voir le rapport" : "Point suivant");
  if (shown && !check.name && !classStill()) countUp(answer, check.value);
}
