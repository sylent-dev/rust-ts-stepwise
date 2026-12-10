// The section 10. The map (step 22c4a): every element of the world, with its drawing and one sentence,
// the nine of the legend of the map (block-legend.js) and the painted passages. No example that plays:
// the drawing says it. Its texts are those of the mock-up; the manual writes its own.

// ——— The elements ———

// `cell`: what the drawing stacks, as appCell draws it; `rows` and `links`: a drawing of a few cells, the
// stroke joining them only along the passages that the robot painted. `text`: its sentence.
const MAP_ELEMENTS = {
  floor: { name: "Floor", cell: {},
    text: "The robot moves on the floor, one cell at a time; a thicker line every five cells helps to count them." },
  wall: { name: "Wall", cell: { wall: true },
    text: "The robot can't go through a wall, nor past the edge of the map, which counts as one: <code>forward()</code> toward it is an <a class=\"errors-link\">error</a>." },
  paint: { name: "Paint", cell: { paint: "red", around: ["e", "w"] },
    text: "The brush of the robot leaves it on each cell it moves into, in red, yellow or blue; the eraser takes it away." },
  passages: { name: "Painted passages", rows: ["rb"], links: ["0,0 1,0"],
    text: "A stroke joins two cells only where the robot crossed from one to the other with its brush down, so that it follows its path; each cell draws its half in its own color." },
  goalPaint: { name: "Paint to do", cell: { goalPaint: "red", goalAround: ["e", "w"] },
    text: "This cell must end painted in this color." },
  item: { name: "Item", cell: { item: true },
    text: "The robot picks it up with <code>pick_up()</code> and drops it with <code>drop()</code>, one at a time." },
  slot: { name: "Item slot", cell: { goalItem: true },
    text: "An item must end on this cell." },
  robot: { name: "Robot", cell: { robot: "east" },
    text: "Its eyes show where it faces: <code>forward()</code> moves it that way, <code>turn_left()</code> and <code>turn_right()</code> turn it on its cell." },
  stand: { name: "Where to stand", cell: { goalStand: true },
    text: "The robot must end the program on this cell." },
  missed: { name: "Goal not met", cell: { missed: true },
    text: "After a run, a small red flag is planted on each goal mark that the program missed." },
};

// The drawing of an element, on cells of 48 pixels as the maps of the examples.
const mapDrawing = element => element.rows
  ? appMap(element.rows, {}, MANUAL_CELL, element.links)
  : appCell(element.cell, MANUAL_CELL);

// An entry: its drawing and its name in the margin, as the name of a command; its sentence beside it.
// `named`: false when the heading of its part already names it.
const mapEntry = (key, named = true) => {
  const element = MAP_ELEMENTS[key];
  return `<section class="manual-entry map-entry">
    <h3 class="manual-sign map-sign"><span class="map-drawing">${mapDrawing(element)}</span>${named ? `<b>${element.name}</b>` : ""}</h3>
    <div class="manual-about"><p>${element.text}</p></div>
  </section>`;
};

// ——— The parts: the open decision ———

// `text`: what a part says before its entries.
const MAP_GOALS_TEXT = "The marks of a goal show what the level asks before the program runs: the map is passed when the robot meets every one at the end of a run.";

const MAP_PARTS = {
  // 1. Five parts, by kind of element: the goals together, as the level asks them.
  kinds: [
    { title: "Floor and walls", entries: ["floor", "wall"] },
    { title: "Paint", entries: ["paint", "passages"] },
    { title: "Items", entries: ["item"] },
    { title: "The robot", entries: ["robot"] },
    { title: "Goals", text: MAP_GOALS_TEXT, entries: ["stand", "goalPaint", "slot", "missed"] },
  ],
  // 2. One part per element of the legend, in its order: a link of the legend leads to each.
  legend: ["floor", "wall", "paint", "goalPaint", "item", "slot", "robot", "stand", "missed"].map(key =>
    ({ title: MAP_ELEMENTS[key].name, entries: key === "paint" ? ["paint", "passages"] : [key], alone: key })),
  // 3. The parts that specs.md lists, in its order, and that the search of the mock-up named.
  spec: [
    { title: "Floor", entries: ["floor"], alone: "floor" },
    { title: "Wall", entries: ["wall"], alone: "wall" },
    { title: "Paints", entries: ["paint"], alone: "paint" },
    { title: "Painted passages", entries: ["passages"], alone: "passages" },
    { title: "Item", entries: ["item"], alone: "item" },
    { title: "Goal marks", text: MAP_GOALS_TEXT, entries: ["stand", "goalPaint", "slot"] },
    { title: "Goal not met", entries: ["missed"], alone: "missed" },
    { title: "Robot", entries: ["robot"], alone: "robot" },
  ],
};
const mapParts = () => MAP_PARTS[chosen.mapParts];

// A part: its heading, what it says, its entries; the entry that the heading names has no name of its own.
const mapPart = part => `<h2 data-anchor="${part.title}">${part.title}</h2>${part.text ? `<p>${part.text}</p>` : ""}
  ${part.entries.map(key => mapEntry(key, key !== part.alone)).join("")}`;

const MAP_LEAD = "The map is a grid of cells seen from above, where the robot moves. Each element has its drawing; the legend of a level shows those of its map.";

MANUAL_PAGES[10] = {
  get anchors() { return mapParts().map(({ title }) => title); },
  article: () => `<h1>10. ${MANUAL_SECTIONS[9]}</h1>
    <p class="manual-lead">${MAP_LEAD}</p>
    ${mapParts().map(mapPart).join("")}`,
};
