// The card of a point of the inspection, in the looks to choose from: in the film, and side by side on a board of
// still pictures, over the last image of the film. Their styles are block-park-cards.css.
const CARD_LOOKS = {
  white: { name: "66 · White", text: "The card of the film until now, without its clip: everything centered." },
  visor: { name: "68 · The visor", text: "Dark as the front of the robot, its number in the blue of its eyes." },
  band: { name: "69 · Ink band", text: "The part on a dark band, what is counted on white." },
  stories: { name: "70 · On the left", text: "Written from the left, the progress along its top, as in the stories of a phone." },
  callout: { name: "71 · The line to the part", text: "A line goes from the card to the part inspected: it would go to the gears, then to the tracks…" },
  odometer: { name: "72 · Odometer", text: "The digits in the drums of a car, one cell each." },
  glass: { name: "73 · Glass", text: "Frosted: the floor and the sun are seen through it." },
  ticket: { name: "74 · Ticket", text: "Notched: the number comes out as a ticket does." },
};
const CARD_STATES = { before: 0, after: 1, longest: 15 };

// The line from the card to the part, for the look that has one (71): it grows with the card, and follows it while it
// grows. Ink on a white edge, to be read on the robot as on the floor.
const ENGINE_PLACE = [4.3, 23, -4.8];
function drawCardLead(stage, { camera: shot, card: part, robot }) {
  if (stage.dataset.look !== "callout" || part <= 0) return;
  const canvas = stage.querySelector("canvas");
  const context = canvas.getContext("2d");
  const unit = canvas.width / SKETCH.width;
  const toUnits = size => size * SKETCH.width / stage.clientWidth;
  const camera = cameraOf({ ...shot, middle: [SKETCH.width / 2 + shot.side, canvas.height / unit / 2] });
  const [x, y] = camera.project([ENGINE_PLACE[0], ENGINE_PLACE[1], ENGINE_PLACE[2] + robot.z]);
  const panel = stage.querySelector(".check-panel");
  const title = panel.querySelector("h1");
  const [right, high] = [toUnits(panel.offsetLeft), toUnits(panel.offsetTop + title.offsetTop + title.offsetHeight / 2)];
  const bend = [Math.min(x + Math.abs(high - y) * .7, right - 8), high];
  const long = PARK_EASE.out(part);
  const first = Math.hypot(bend[0] - x, bend[1] - y);
  const gone = long * (first + right - bend[0]);
  const along = gone < first ? [[x, y], [x + (bend[0] - x) * gone / first, y + (bend[1] - y) * gone / first]] : [[x, y], bend, [bend[0] + gone - first, bend[1]]];
  context.save();
  context.setTransform(unit, 0, 0, unit, 0, 0);
  context.lineJoin = "round";
  for (const [color, width, radius] of [["#fff", 2.6, 3.3], [INK, 1, 2.5]]) {
    Object.assign(context, { strokeStyle: color, fillStyle: color, lineWidth: width });
    context.beginPath();
    along.forEach(point => context.lineTo(...point));
    context.stroke();
    context.beginPath();
    context.arc(x, y, radius, 0, 7);
    context.fill();
  }
  context.restore();
}

// The board: the same image behind every card, painted once, then copied.
const cardStill = ([key, { name, text }]) => `<figure data-card="${key}"><div class="app-window class-window card-still" lang="fr" inert><div class="class-page">
    <div class="class-stage park-stage" data-look="${key}"><canvas></canvas><div class="check-panel">${checkPanel()}</div></div></div></div>
  <figcaption><button type="button" data-card="${key}">${name}</button> ${text}</figcaption></figure>`;
const cardBoard = () => `<div class="card-board" id="card-board">${Object.entries(CARD_LOOKS).map(cardStill).join("")}</div>`;
let cardsWaiting;
function drawCardBoard() {
  cancelAnimationFrame(cardsWaiting);
  cardsWaiting = requestAnimationFrame(() => {
    const board = document.getElementById("card-board");
    const film = parkScreen();
    if (!board || !film) return;
    // The pictures keep the proportions of the window of the film.
    const size = part => film.querySelector(part).clientHeight / film.querySelector(".park-stage").clientWidth;
    board.style.setProperty("--page-high", size(".class-page"));
    board.style.setProperty("--stage-high", size(".park-stage"));
    const moment = parkAt(PARK.ends + .1, chosen.filmcamera);
    let painted;
    for (const figure of board.children) {
      const canvas = figure.querySelector("canvas");
      if (painted) { Object.assign(canvas, { width: painted.width, height: painted.height }); canvas.getContext("2d").drawImage(painted, 0, 0); } else paintPark(canvas, moment);
      painted ??= canvas;
      writeCheck(figure.querySelector(".check-panel"), CARD_STATES[chosen.cardstate], { isStill: true });
      drawCardLead(figure.querySelector(".park-stage"), moment);
      figure.querySelector("button[data-card]").setAttribute("aria-pressed", figure.dataset.card === chosen.cardlook);
    }
  });
}
// A card clicked goes into the film, which starts again a little before it comes up.
document.addEventListener("click", event => {
  const look = event.target.closest?.("[data-card]")?.dataset.card;
  if (!look) return;
  chosen.cardlook = look;
  for (const tab of document.querySelectorAll('button[data-variant="cardlook"]')) tab.setAttribute("aria-pressed", tab.dataset.value === look);
  keepInAddress();
  playPark(PARK.card[0] - .9);
  parkScreen().scrollIntoView({ block: "center", behavior: classStill() ? "auto" : "smooth" });
});
// What the film shows has changed: its sliders, the sizes of the card.
document.addEventListener("input", event => { if (["film", "card"].includes(VARIANTS[event.target.dataset?.variant]?.near)) drawCardBoard(); });
