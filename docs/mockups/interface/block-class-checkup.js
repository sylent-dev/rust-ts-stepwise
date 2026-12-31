// 8. The check-up: the robot after the session, on the sheet of its technical inspection. Each number is what a
// part of it has been through.
const CHECKUP_NOTES = [
  // Side, height of the note, the part, its number, what is said of it, then the point of the robot it shows.
  ["left", 13, "Front", "walls", "chocs, un toutes les 29 secondes", [41, 27]],
  ["left", 34, "Yeux", "manual", "coups d’œil au manuel", [45, 40]],
  ["left", 55, "Mémoire", "steps", "pas exécutés, un par un", [41, 50]],
  ["left", 76, "Chenilles", "cells", "cases au compteur", [46, 66]],
  ["right", 13, "Antenne", "hints", "indices soufflés", [58, 24]],
  ["right", 34, "Processeur", "programs", "programmes exécutés à la lettre", [59, 40]],
  ["right", 55, "Bouton d’arrêt", "stopped", "arrêts d’urgence", [56.5, 51]],
  ["right", 76, "Pièce fragile", "star", "fois un nom mal écrit", [54, 68]],
];
CLASS_LOOKS.checkup = {
  draw: () => `<div class="checkup">
    <h1>Contrôle technique du robot</h1>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${CHECKUP_NOTES.map(([side, top, , , , [x, y]], index) =>
      `<path style="--late:${.3 + index * .14}s" d="M${side === "left" ? 29 : 71} ${top + 6} H${side === "left" ? 34 : 66} L${x} ${y}"/>`).join("")}</svg>
    ${CHECKUP_NOTES.map(([side, top, part, key, text], index) => `<div class="checkup-note is-${side}" style="top:${top}%;--late:${.3 + index * .14}s"><i>${part}</i><b>${classDigits(classNumber(key).value)}</b><span>${text}</span></div>`).join("")}
    <div class="checkup-robot">${classHead("dizzy")}${castShadow(drawingOf("robot-shadow"))}<img src="world-elements/daylight/robot.svg" alt=""></div>
    <p class="checkup-verdict"><b>${classDigits(classNumber("done").value)}</b> niveaux terminés.<br>Épreuve la plus dure : <b>${classNumber("hardest").name}</b>, ${classNumber("hardest").value} programmes.</p>
    <div class="checkup-stamp">Apte à<br>recommencer</div>
  </div>`,
};
