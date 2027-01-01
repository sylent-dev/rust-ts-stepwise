// Section: the robot that parks for its inspection (step 27k4), open: its film, from two cameras, the cards to choose from, then the other
// points of the inspection in still pictures, before they move, and the styles set aside.
const HOOD = 105;
// The pictures: each a function of a style. The robot parked in the garage, ready for its inspection, is the one
// that shows a style first; the crash into a wall is no part of the story, only a lead for the teaser of the Steam
// page (step 33).
const drawArrival = style => { const view = sketchView({ style, turn: -27, tilt: 14, zoom: 3.15, at: [2, 24, 0], shift: [0, 4], isWide: true }); return sketch(view, sketchRobot(view)); };
const engineView = (style, more = {}) => sketchView({ style, turn: -28, tilt: 38, zoom: 4.5, at: [0, 19, -3], ...more });
const drawHood = style => { const view = engineView(style, { shift: [-20, 8] }); return sketch(view, sketchRobot(view, { open: HOOD, inside: sketchEngine(view), mood: "wow" })); };
const drawGears = style => {
  const view = sketchView({ style, turn: -56, tilt: 17, zoom: 4.2, at: [12, 10, 0] });
  const gear = ([z, y], radius, teeth, color) => view.solid({ axis: "x", from: 16, to: 18.5, outline: gearOutline([z, y], radius, teeth), color }) + view.solid(tubeOf("x", [z, y], 1.7, 18.5, 19.5, "#c3cad4"));
  return sketch(view, sketchRobot(view, { apart: 19, flank: gear([-8, 14.5], 6.4, 10, PAINTS.yellow) + gear([2.8, 17], 4.6, 8, STEEL) + gear([9.8, 11.4], 4.6, 8, PAINTS.blue) }));
};
const drawTracks = style => {
  const view = sketchView({ style, turn: -74, tilt: 8, zoom: 4.6, at: [0, 11, -4] });
  const wind = [[6, -28, -58], [13, -25, -44], [20, -27, -62]].map(([y, from, to]) => view.line([[21, y, from], [21, y, to]], style.ink, 4)).join("");
  return sketch(view, sketchRobot(view) + wind, { mood: "action" });
};
const drawLights = style => {
  const view = sketchView({ style, turn: -30, tilt: 13, zoom: 3.6, at: [6, 12, 14] });
  const beam = x => view.face([[x - 2.8, 20.5, 19.6], [x + 2.8, 20.5, 19.6], [x * 2.4 + 9, 0, 62], [x * 2.4 - 9, 0, 62]], "#ffd25e", `opacity=".6"`);
  const lamp = x => view.face(view.oval([x, 18.4, 19.7], 4.4, 4.4), "#fff1c2");
  return sketch(view, sketchRobot(view) + `<rect width="400" height="260" fill="#0d1018" opacity=".6"/>` + beam(-5.5) + beam(5.5) + lamp(-5.5) + lamp(5.5));
};
const drawBook = style => {
  const view = sketchView({ style, turn: -24, tilt: 36, zoom: 4.1, at: [0, 22, -3] });
  const page = side => view.solid(boxOf([side * 6.8, 0, 0], [13, 1.6, 17], "#ffffff"), ([x, y, z]) => [x, 35 + y + Math.abs(x) * .4, z - 7])
    + [-5, -1.5, 2, 5].map(z => view.line([[side * 3, 37.9, z - 7], [side * 10.5, 40.9, z - 7]], style.ink, 1.6, `opacity=".6"`)).join("");
  return sketch(view, sketchRobot(view, { open: HOOD, above: page(-1) + page(1), mood: "happy" }));
};
const drawBrakes = style => {
  const view = sketchView({ style, turn: -152, tilt: 22, zoom: 3.9, at: [0, 9, -8] });
  const end = style.slab ? -53 : -74;
  const marks = [-17, 17].map(x => view.face([[x - 3.5, 0, -17], [x + 3.5, 0, -17], [x + 3.5, 0, end], [x - 3.5, 0, end]], style.ink, `opacity=".5"`)).join("");
  const light = x => view.solid({ axis: "z", from: -18.9, to: -18, outline: { size: [7, 4.4], middle: [x, 17], radius: 1.8 }, color: PAINTS.red }) + view.face(view.oval([x, 17, -19], 6.4, 5), PAINTS.red, `opacity=".3"`) + view.face(view.oval([x, 17, -19], 2.8, 1.6), "#ff6a5e");
  return sketch(view, marks + sketchRobot(view) + light(-9) + light(9), { mood: "action" });
};
const drawBench = style => {
  const view = sketchView({ style, turn: -46, tilt: 20, zoom: 3.9, at: [0, 9, 0] });
  return sketch(view, sketchRobot(view, { mood: "squint" }), { mood: "action" });
};
const drawFault = style => {
  const view = sketchView({ style, turn: -28, tilt: 32, zoom: 3.8, at: [0, 22, -3] });
  const smoke = [[-7, 33, 3.6], [3, 37, 4.6], [-4, 43, 5.6], [6, 48, 4.2]].map(([x, y, radius]) => view.face(view.oval([x, y, -8], radius, radius), style.paint("#c3cad4", 1).fill, `stroke="${style.ink}" stroke-width="${style.line * .55}"`)).join("");
  const [x, y] = view.project([27, 34, 0]);
  return sketch(view, sketchRobot(view, { open: HOOD, inside: sketchEngine(view), mood: "squint" }) + smoke
    + `<path d="M${x} ${y - 26}l28 48h-56Z" fill="${PAINTS.yellow}" stroke="${style.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M${x} ${y - 8}v14m0 8v.5" stroke="${style.ink}" stroke-width="6" stroke-linecap="round"/>`);
};
const drawBump = style => {
  const view = sketchView({ style, turn: -52, tilt: 14, zoom: 3.4, at: [0, 12, 12], shift: [-4, 30], isWide: true });
  const wall = boxOf([0, 0, 34], [56, 25, 26], "#444c5a");
  return sketch(view, view.solid(wall) + sketchRobot(view, { mood: "squint" }) + sketchStar(view, [23, 8, 20], 7.4), { mood: "action", isInGarage: false, casts: [wall] });
};
const drawBumper = style => { const view = sketchView({ style, turn: -14, tilt: 12, zoom: 5.4, at: [0, 12, 14] }); return sketch(view, sketchRobot(view)); };
const STORY_PARTS = [
  ["Boîte de vitesses · Nombre de pas", "The track slides aside; three gears turn in the flank, one notch at a time.", drawGears],
  ["Chenilles · Cases parcourues", "From the side: the tracks run and the cells go by under them.", drawTracks],
  ["Phares · Indices demandés", "The garage goes dark and the two beams come on.", drawLights],
  ["Carnet d’entretien · Ouvertures du manuel", "The hood opens on a book, which rises and turns its pages.", drawBook],
  ["Freins · Arrêts avant la fin", "From behind: it brakes hard, two red lights come on, the tracks leave their marks.", drawBrakes],
  ["Banc d’essai · Niveau le plus coriace", "No machine: its tracks run on the spot, the robot itself stays still.", drawBench],
  ["Panne la plus fréquente · Erreur star", "The hood opens by itself, smoke comes out, the warning sign pops up.", drawFault],
  ["Pare-chocs · Murs touchés", "The camera goes down in front of it, to its bumper.", drawBumper],
];
const storyCards = (pictures, style) => `<div class="story">${pictures.map(([title, text, draw]) => `<figure>${draw(style)}<figcaption><b>${title}</b> ${text}</figcaption></figure>`).join("")}</div>`;
const SKETCH_LEADS = {
  board: "43 · The board, amber", boardmanga: "53 · The board, manga", boardmangaamber: "54 · The board, manga on amber", boardpen: "55 · The board, pen and ink",
  game: "36 · The game", lively: "42 · The game, livelier", night: "44 · The garage at night", paper: "45 · Cut paper",
  manga: "37 · Manga", shonen: "46 · Shōnen", kawaii: "47 · Kawaii", pen: "48 · Pen and ink",
  meadow: "49 · Summer morning", workshop: "50 · Wooden workshop", forest: "51 · Forest at night",
};
const styleRow = (key, name) => `<div class="story-style"><p><b>${name}</b></p>${[drawArrival, drawHood].map(draw => draw(SKETCH_STYLES[key])).join("")}</div>`;
const FONT_PAIRS = [["Fredoka", "Nunito"], ["Fredoka", "Manrope"], ["Fredoka", "Lexend"], ["Fredoka", "Rubik"], ["Fredoka", "Quicksand"], ["Fredoka", "Fredoka"], ["Baloo 2", "Nunito"], ["Nunito", "Nunito"]];
// The blocks that the sliders of the board draw again, one by one.
const BOARD_BLOCKS = [() => storyCards(STORY_PARTS, { ...SKETCH_STYLES.boardwhite, line: Number(chosen.robotline) })];
SECTIONS.push(["The robot parks, ready for its inspection", () => `${sketchDefinitions()}
  <p class="motion-intro">The board on white (52), filmed two ways. The shutter goes up, the robot comes in from behind, parks, and the shutter comes down halfway behind it; the camera goes from afar to the robot, the hood opens while the card of the first point comes up from the bottom. From then on the robot stays still, as in any inspection: its button makes the card grow with the number, and the robot looks at it. The bar under the window stops the film anywhere.</p>
  <div class="page-tabs near-controls">${controls("film")}</div>
  <ul class="park-cameras">${Object.values(PARK_CAMERAS).map(({ name, text }) => `<li><b>${name}</b> ${text}</li>`).join("")}</ul>
  <div class="page-slot"><span>1280 × 720, live</span>${parkWindow()}</div>
  <h3>The card, in eight looks</h3>
  <p class="motion-intro">A click on a card puts it in the film, from the moment it comes up. The controls under the board change them all at once.</p>
  <div class="page-tabs near-controls">${controls("cards")}</div>
  ${cardBoard()}
  <h3>The settings of the card</h3>
  <div class="page-tabs near-controls">${controls("card")}</div>
  <p class="motion-intro">Pairs of fonts, a click gives one to the card: Fredoka for the title first, with the text fonts that go with it, then two titles instead of it.</p>
  <div class="font-pairs" lang="fr">${FONT_PAIRS.map(([title, text]) => `<button type="button" data-fonts="${title}|${text}"><small>${title} + ${text}</small><b style="font-family: '${title}'">Boîte de vitesses</b><i style="font-family: '${text}'">Point de contrôle 2 / 9</i><span style="font-family: '${text}'">Nombre de pas</span></button>`).join("")}</div>
  <h3>What the eight other points show</h3>
  <p class="motion-intro">Still pictures, to agree on them before they move: the robot alone, no machine around it, the camera going from a part to the next.</p>
  <div id="board-definitions">${boardDefinitions()}</div><div id="boards">${BOARD_BLOCKS.map(draw => `<div>${draw()}</div>`).join("")}</div>
  <details class="story-leads"><summary>The other styles, set aside, and the lead for the teaser of the Steam page</summary>${Object.entries(SKETCH_LEADS).map(([key, name]) => styleRow(key, name)).join("")}
    <div class="story-style"><p><b>For the teaser alone</b> The robot runs into a wall, in the manga on amber (54).</p>${drawBump(SKETCH_STYLES.boardmangaamber)}</div></details>`]);
