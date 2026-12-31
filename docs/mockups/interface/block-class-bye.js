// The end of the inspection, and of the session: the robot, still in its bay, becomes the head of the logo, as on
// the success panel, and thanks the class in the speech bubble of the manual. A click on its head says another
// farewell, as in the manual.
const CLASS_THANKS = "Merci à tous pour votre attention !";
const CLASS_BYES = [
  "La prochaine fois, prenez plus soin de moi !",
  "214 murs… et je n’ai fait que suivre vos instructions.",
  "La prochaine fois, je viens avec un casque.",
  "12 860 cases dans les chenilles : je vais me garer un peu.",
  "Je rentre me recharger. Vous aussi !",
];
const byeBubble = text => `<p class="bye-bubble">${inFrench(text)}</p>`;
const classBye = () => `<div class="bye-bay"><button type="button" class="bye-head" tabindex="-1" data-class="bye" aria-hidden="true">${DRAWINGS["robot-to-logo-lit"]}</button></div>${byeBubble(CLASS_THANKS)}`;
// The bubble of the moment, popped again.
function sayBye(stage, text) {
  stage.querySelector(".bye-bubble").outerHTML = byeBubble(text);
}
