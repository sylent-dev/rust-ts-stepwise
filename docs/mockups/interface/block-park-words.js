// The words of the robot after its report (step 27k4), the end of the session: its hood closes, the camera comes down to
// its eyes (100), and the card becomes its speech bubble, whose button is what the class answers. Its style is
// block-park-words.css; the moves are those of parkAt (block-park-film.js).
const PARK_WORDS = [
  { says: "Merci à tous pour votre attention !", reply: "Merci à toi !" },
  { says: "La prochaine fois, prenez plus soin de moi !", reply: "Promis !" },
  { says: "À bientôt !" },
];
function writeWords(panel, index) {
  const { says, reply } = PARK_WORDS[index];
  panel.className = `check-panel is-shown is-talking ${reply ? "" : "is-last"}`;
  panel.dataset.step = CLASS_REPORT + 1 + index;
  panel.querySelector(".card-words").textContent = inFrench(says);
  panel.querySelector(".check-go span").textContent = reply ?? "";
}
const showWords = (panel, index) => changeCard(panel, () => writeWords(panel, index), ".card-words");
