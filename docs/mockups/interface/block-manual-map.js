// The section 10. The map (step 22c4a): every element of the world, with its drawing and one sentence,
// the nine of the legend of the map (block-legend.js) and the painted passages. No example that plays:
// the drawing says it. Its texts are those of the mock-up; the manual writes its own.

// ——— The elements ———

// `cell`: what the drawing stacks, as appCell draws it; `rows` and `links`: a drawing of a few cells, the
// stroke joining them only along the passages that the robot painted. `scene`: the cells of the tabs 5
// and 6, side by side, where a few say more than one (`columns`: 2 for a square of four). `text`: its
// sentence.
const MAP_ELEMENTS = {
  floor: { name: "Floor", cell: {},
    text: "The robot moves on the floor, one cell at a time; a thicker line every five cells helps to count them." },
  wall: { name: "Wall", cell: { wall: true },
    text: "The robot can't go through a wall, nor past the edge of the map, which counts as one: <code>forward()</code> toward it is an <a class=\"errors-link\">error</a>." },
  paint: { name: "Paint", cell: { paint: "red", around: ["e", "w"] },
    scene: [{ paint: "red", around: ["e", "w"] }, { paint: "yellow", around: ["e", "w"] }, { paint: "blue", around: ["e", "w"] }],
    text: "The brush of the robot leaves it on each cell it moves into, in red, yellow or blue; the eraser takes it away." },
  passages: { name: "Painted passages", rows: ["rb"], links: ["0,0 1,0"],
    text: "A stroke joins two cells only where the robot crossed from one to the other with its brush down, so that it follows its path; each cell draws its half in its own color." },
  goalPaint: { name: "Paint to do", cell: { goalPaint: "red", goalAround: ["e", "w"] },
    text: "This cell must end painted in this color." },
  item: { name: "Item", cell: { item: true },
    scene: [{ item: true }, { robot: "east", carrying: true }],
    text: "The robot picks it up with <code>pick_up()</code> and drops it with <code>drop()</code>, one at a time; it carries it at its back." },
  slot: { name: "Item slot", cell: { goalItem: true },
    text: "An item must end on this cell." },
  robot: { name: "Robot", cell: { robot: "east" },
    scene: [{ robot: "north" }, { robot: "east" }, { robot: "west" }, { robot: "south" }], columns: 2,
    text: "Its eyes show where it faces: <code>forward()</code> moves it that way, <code>turn_left()</code> and <code>turn_right()</code> turn it on its cell." },
  stand: { name: "Where to stand", cell: { goalStand: true },
    text: "The robot must end the program on this cell." },
  missed: { name: "Goal not met", cell: { missed: true },
    scene: [{ goalPaint: "red", goalAround: ["e", "w"], missed: true }],
    text: "After a run, a small red flag is planted on each goal mark that the program missed." },
};

// ——— The drawing: the open decision ———

// 4. One cell, as the legend draws it, above the name in the margin. 5. A few cells where they say more:
// the three colors, the item carried, the robot facing each way, the flag on a goal mark. 6. The same
// cells beside the sentence, the name alone in the margin, as a command and its example.
const mapScenes = () => chosen.mapDrawing !== "cell";

// The drawing of an element, on cells of 48 pixels as the maps of the examples.
const mapDrawing = element => {
  if (element.rows) return appMap(element.rows, {}, MANUAL_CELL, element.links);
  const cells = mapScenes() && element.scene ? element.scene : [element.cell];
  return `<span class="map-cells" style="--columns:${element.columns ?? cells.length}">${cells.map(cell => appCell(cell, MANUAL_CELL)).join("")}</span>`;
};

// An entry: its drawing and its name in the margin, as the name of a command, its sentence beside it; or,
// in the tab 6, its name alone in the margin, its drawing beside its sentence.
const mapEntry = key => {
  const element = MAP_ELEMENTS[key];
  const drawing = `<span class="map-drawing">${mapDrawing(element)}</span>`;
  const beside = chosen.mapDrawing === "beside";
  return `<section class="manual-entry map-entry ${beside ? "is-beside" : ""}">
    <h3 class="manual-sign map-sign">${beside ? "" : drawing}<b>${element.name}</b></h3>
    <div class="manual-about">${beside ? drawing : ""}<p>${element.text}</p></div>
  </section>`;
};

// ——— The parts ———

// Five parts, by kind of element, the goals together as the level asks them (chosen by the owner on
// 2026-12-10, as the one that grows best: a new element joins the part of its kind; over a part per
// element of the legend, and the parts that specs.md listed, the goal marks apart from their flag).
// `text`: what a part says before its entries.
const MAP_PARTS = [
  { title: "Floor and walls", entries: ["floor", "wall"] },
  { title: "Paint", entries: ["paint", "passages"] },
  { title: "Items", entries: ["item"] },
  { title: "The robot", entries: ["robot"] },
  { title: "Goals", entries: ["stand", "goalPaint", "slot", "missed"],
    text: "The marks of a goal show what the level asks before the program runs: the map is passed when the robot meets every one at the end of a run." },
];

// A part: its heading, what it says, its entries.
const mapPart = part => `<h2 data-anchor="${part.title}">${part.title}</h2>${part.text ? `<p>${part.text}</p>` : ""}
  ${part.entries.map(mapEntry).join("")}`;

const MAP_LEAD = "The map is a grid of cells seen from above, where the robot moves. Each element has its drawing; the legend of a level shows those of its map.";

MANUAL_PAGES[10] = {
  anchors: MAP_PARTS.map(({ title }) => title),
  article: () => `<h1>10. ${MANUAL_SECTIONS[9]}</h1>
    <p class="manual-lead">${MAP_LEAD}</p>
    ${MAP_PARTS.map(mapPart).join("")}`,
};
