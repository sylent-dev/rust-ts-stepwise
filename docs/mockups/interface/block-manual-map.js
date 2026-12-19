// The section 10. The map (step 22c4a): every element of the world, with its drawing and one sentence,
// the nine of the legend of the map (block-legend.js) and the painted passages. No example that plays:
// the drawing says it. Its texts are those of the mock-up; the manual writes its own.

// ——— The elements ———

// `cell`: what the drawing stacks, as appCell draws it; `rows` and `links`: a drawing of a few cells, the
// stroke joining them only along the passages that the robot painted. `scene`: the cells side by side,
// where a few say more than one (`columns`: 2 for a square of four). `text`: its sentence.
const MAP_ELEMENTS = {
  floor: { name: "Floor", cell: {},
    text: "The robot moves on the floor, one cell at a time; a thicker line every five cells helps to count them." },
  wall: { name: "Wall", cell: { wall: true },
    text: "The robot cannot go through a wall, nor past the edge of the map, which counts as one: <code>forward()</code> toward it is an <a class=\"errors-link\">error</a>." },
  paint: { name: "Paint", cell: { paint: "red", around: ["e", "w"] },
    scene: [{ paint: "red", around: ["e", "w"] }, { paint: "yellow", around: ["e", "w"] }, { paint: "blue", around: ["e", "w"] }],
    text: "The robot’s brush leaves it on each cell it moves into, in red, yellow or blue; some maps also have paint from the start. The eraser erases it." },
  passages: { name: "Painted passages", rows: ["rb"], links: ["0,0 1,0"],
    text: "A painted passage joins two cells where the robot crossed from one to the other with its brush down, so that the paint shows the robot’s path; the paint that a map has from the start has its passages too. Each half of a passage takes the color of its cell." },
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
  stand: { name: "Square", cell: { goalStand: true },
    text: "The robot must end the program on this cell." },
  missed: { name: "Goal not met", cell: { missed: true },
    scene: [{ goalPaint: "red", goalAround: ["e", "w"], missed: true }],
    text: "After a run, a small red flag is planted on each goal mark that the program missed." },
};

// ——— The drawing ———

// Each element above its name in the margin, as the name of a command, on a few cells where they say
// more than one: the three colors, the item and the robot that carries it, the robot facing each way, the
// flag on a goal mark (chosen by the owner on 2026-12-10, over one cell as the legend draws it, and the
// same cells beside the sentence, the name alone in the margin, where each sentence started elsewhere).

// The drawing of an element, on cells of 48 pixels as the maps of the examples.
const mapDrawing = element => {
  if (element.rows) return appMap(element.rows, {}, MANUAL_CELL, element.links);
  const cells = element.scene ?? [element.cell];
  return `<span class="map-cells" style="--columns:${element.columns ?? cells.length}">${cells.map(cell => appCell(cell, MANUAL_CELL)).join("")}</span>`;
};

// An entry: its drawing and its name in the margin, its sentence beside it.
const mapEntry = key => {
  const element = MAP_ELEMENTS[key];
  return `<section class="manual-entry map-entry">
    <h3 class="manual-sign map-sign"><span class="map-drawing">${mapDrawing(element)}</span><b>${element.name}</b></h3>
    <div class="manual-about"><p>${element.text}</p></div>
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
    text: "The marks of a goal show what the level asks, before the program runs. A map passes when every goal is met at the end of a run." },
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
