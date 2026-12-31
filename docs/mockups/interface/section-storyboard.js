// Section: the storyboard of the inspection in volume (step 27k4), open: the story in still pictures, before any
// of it moves, in the cartoon styles tried. First the styles side by side on the same three pictures, then the
// whole story in the one chosen by the tabs.
const boxOf = ([x, y, z], [width, height, depth], color) => ({ axis: "y", from: y, to: y + height, outline: { size: [width, depth], middle: [x, z], radius: 1 }, color });
const tubeOf = (axis, [a, b], radius, from, to, color) => ({ axis, from, to, outline: { size: [2 * radius, 2 * radius], middle: [a, b], radius }, color });
const STEEL = "#7d8798";
const sketchEngine = (view, up = [0, 2, 2, 0]) => view.solid(boxOf([0, 20, -7], [17, 5.5, 11], STEEL))
  + [[-4.5, -10], [4.5, -10], [-4.5, -4.5], [4.5, -4.5]].map(([x, z], index) => view.solid(tubeOf("y", [x, z], 2.6, 25.5, 28 + up[index], PAINTS.yellow))).join("");
const HOOD = 105;
// The panel of the point, roughly: its band, what is counted, the number, its button.
const sketchPanel = (title, counted, { number = "", stamp = "", button = "Contrôler" } = {}) => `<g font-family="Manrope" text-anchor="middle"><rect x="216" width="184" height="260" fill="#1e232b"/><rect x="216" width="184" height="52" fill="#2f3642"/>
  <text x="308" y="33" fill="#fff" font-size="21" font-weight="800">${title}</text><text x="308" y="84" fill="#fff" font-size="14">${counted}</text>
  <text x="308" y="150" fill="#fff" font-size="54" font-weight="800">${number}</text>
  ${stamp ? `<g transform="rotate(-4 308 188)" fill="none" stroke="#5fd0ae" stroke-width="2.5"><rect x="250" y="174" width="116" height="26" rx="4"/><text x="308" y="192" fill="#5fd0ae" stroke="none" font-size="13" font-weight="800">${stamp}</text></g>` : ""}
  <rect x="216" y="228" width="184" height="32" fill="${PAINTS.yellow}"/><text x="308" y="249" fill="${INK}" font-size="14" font-weight="800">${button}</text></g>`;
const BESIDE = { shift: [-92, 0] };

// The pictures: each a function of a style. The robot parked in the garage, ready for its inspection, is the one
// that shows a style first; the crash into a wall is also a lead for the teaser of the Steam page (step 33).
const drawArrival = style => { const view = sketchView({ style, turn: -27, tilt: 14, zoom: 3.15, at: [2, 24, 0], shift: [0, 4], isWide: true }); return sketch(view, sketchRobot(view)); };
const engineView = (style, more = {}) => sketchView({ style, turn: -28, tilt: 38, zoom: 4.5, at: [0, 19, -3], ...more });
const drawIdle = style => { const view = engineView(style, BESIDE); return sketch(view, sketchRobot(view, { open: HOOD, inside: sketchEngine(view) }), { panel: sketchPanel("Moteur", "Programmes exécutés") }); };
const drawRace = (style, isAlone) => {
  const view = engineView(style, isAlone ? { shift: [-52, 8] } : BESIDE);
  const x = isAlone ? 316 : 58;
  return sketch(view, sketchRobot(view, { open: HOOD, inside: sketchEngine(view, [4.5, 0, 0, 4.5]), mood: "wow" }), { mood: "action",
    panel: isAlone ? "" : sketchPanel("Moteur", "Programmes exécutés", { number: "912", stamp: "TOURNE ROND", button: "Point suivant" }) });
};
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
  return sketch(view, sketchRobot(view, { open: HOOD, inside: page(-1) + page(1), mood: "happy" }));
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
  const roller = z => view.solid(tubeOf("x", [z, 1], 4, -27, 27, "#c3cad4"));
  return sketch(view, view.solid(boxOf([0, -1, 0], [60, 2, 42], STEEL)) + roller(-10) + roller(10) + sketchRobot(view, { up: 4.4, mood: "squint" }), { mood: "action" });
};
const drawFault = style => {
  const view = sketchView({ style, turn: -28, tilt: 32, zoom: 3.8, at: [0, 22, -3] });
  const smoke = [[-7, 33, 3.6], [3, 37, 4.6], [-4, 43, 5.6], [6, 48, 4.2]].map(([x, y, radius]) => view.face(view.oval([x, y, -8], radius, radius), style.paint("#c3cad4", 1).fill, `stroke="${style.ink}" stroke-width="${style.line * .55}"`)).join("");
  const [x, y] = view.project([27, 34, 0]);
  return sketch(view, sketchRobot(view, { open: HOOD, inside: sketchEngine(view, [0, 0, 0, 0]), mood: "squint" }) + smoke
    + `<path d="M${x} ${y - 26}l28 48h-56Z" fill="${PAINTS.yellow}" stroke="${style.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M${x} ${y - 8}v14m0 8v.5" stroke="${style.ink}" stroke-width="6" stroke-linecap="round"/>`);
};
const drawBump = style => {
  const view = sketchView({ style, turn: -52, tilt: 14, zoom: 3.4, at: [0, 12, 12], shift: [-4, 30], isWide: true });
  const wall = boxOf([0, 0, 34], [56, 25, 26], "#444c5a");
  return sketch(view, view.solid(wall) + sketchRobot(view, { mood: "squint" }) + sketchStar(view, [23, 8, 20], 7.4), { mood: "action", isInGarage: false, casts: [wall] });
};
// The first picture is the map as it is, the same in every style.
const drawMap = () => `<svg viewBox="0 0 400 260"><rect width="400" height="260" fill="#f4f6f8"/>${Array.from({ length: 14 }, (_, index) => `<path d="M${20 + index * 30} 0V260M0 ${-5 + index * 30}H400" stroke="#d9e0e9" stroke-width="${index % 4 === 1 ? 3 : 1}"/>`).join("")}
  <path d="M200 260V196" stroke="${PAINTS.yellow}" stroke-width="5" stroke-dasharray="11 9"/><image href="${element("robot")}" x="140" y="55" width="120" height="120"/></svg>`;

const STORY_POINT = [
  ["1. The map", "Seen from straight above, as a level: the robot comes in and stops on its cell.", drawMap],
  ["2. The camera comes down", "The surprise: the map tips over, the robot turns out to be in volume, parked in its garage.", drawArrival],
  ["3. The hood opens", "The camera goes to the part, the hood lifts, the engine idles. The panel comes in: what is counted, no number yet.", drawIdle],
  ["4. Contrôler", "The engine races, the number climbs with it, the stamp lands. Next point: the hood shuts, the camera goes to the next part.", drawRace],
];
const STORY_PARTS = [
  ["Boîte de vitesses · Nombre de pas", "The track slides aside; three gears turn in the flank, one notch at a time.", drawGears],
  ["Chenilles · Cases parcourues", "From the side: the tracks run and the cells go by under them.", drawTracks],
  ["Phares · Indices demandés", "The garage goes dark and the two beams come on.", drawLights],
  ["Carnet d’entretien · Ouvertures du manuel", "The hood opens on a book, which rises and turns its pages.", drawBook],
  ["Freins · Arrêts avant la fin", "From behind: it brakes hard, two red lights come on, the tracks leave their marks.", drawBrakes],
  ["Banc d’essai · Niveau le plus coriace", "On two rollers, tracks at full speed: it shakes and doesn’t move forward.", drawBench],
  ["Panne la plus fréquente · Erreur star", "The hood opens by itself, smoke comes out, the warning sign pops up.", drawFault],
  ["Pare-chocs · Murs touchés", "A wall of the maps comes down in front of it, and it runs into it. Three times.", drawBump],
];
const storyCards = (pictures, style) => `<div class="story">${pictures.map(([title, text, draw]) => `<figure>${draw(style)}<figcaption><b>${title}</b> ${text}</figcaption></figure>`).join("")}</div>`;
// The board first, the style that the owner works on; then the leads looked at before, closed.
const SKETCH_BOARDS = {
  board: ["43 · The board, amber", "The game as a board on a table: the sun comes in through the door and between the slats of the shutter."],
  boardwhite: ["52 · The board, white", "The same on white, nothing around it but its shadow."],
  boardmanga: ["53 · The board, manga", "The 37: black, white and dots; the shadow is made of dots too, smaller and smaller."],
  boardmangaamber: ["54 · The board, manga on amber", "The 53, whose only color goes all around."],
  boardpen: ["55 · The board, pen and ink", "The 48: hatching line by line, on a cream paper."],
};
const SKETCH_LEADS = {
  game: "36 · The game", lively: "42 · The game, livelier", night: "44 · The garage at night", paper: "45 · Cut paper",
  manga: "37 · Manga", shonen: "46 · Shōnen", kawaii: "47 · Kawaii", pen: "48 · Pen and ink",
  meadow: "49 · Summer morning", workshop: "50 · Wooden workshop", forest: "51 · Forest at night",
};
const styleRow = (key, name, text = "") => `<div class="story-style"><p><b>${name}</b> ${text}</p>${[drawArrival, style => drawRace(style, true), drawBump].map(draw => draw(SKETCH_STYLES[key])).join("")}</div>`;
// The blocks that the sliders of the board draw again, one by one.
const BOARD_BLOCKS = [
  ...Object.entries(SKETCH_BOARDS).map(([key, [name, text]]) => () => styleRow(key, name, text)),
  () => `<h3>The whole story, in the style of the tabs</h3>${storyCards(STORY_POINT, SKETCH_STYLES[chosen.cartoon])}`,
  () => `<h3>What the eight other points show</h3>${storyCards(STORY_PARTS, SKETCH_STYLES[chosen.cartoon])}`,
];
SECTIONS.push(["Storyboard of the inspection in volume", () => `${sketchDefinitions()}
  <p class="motion-intro">Still pictures, to agree on the story and on its style before anything is built or moves. Each board on the same three pictures: the robot parked in the garage, ready for its inspection; the hood that opens; and the crash into a wall, a lead for the teaser of the Steam page. No text in the pictures: the window of the statistics brings its own.</p>
  <div class="page-tabs near-controls">${controls("story")}</div>
  <div id="board-definitions">${boardDefinitions()}</div><div id="boards">${BOARD_BLOCKS.map(draw => `<div>${draw()}</div>`).join("")}</div>
  <h3>The end</h3>
  <p class="motion-intro">The report, then the camera goes back up: the robot is flat again, as on a map, becomes the head of the logo and says goodbye, as in the section 2.</p>
  <details class="story-leads"><summary>The eleven other styles, set aside for now</summary>${Object.entries(SKETCH_LEADS).map(([key, name]) => styleRow(key, name)).join("")}</details>`]);
