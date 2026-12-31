// Section: the manual. Every window is live: type in the search, use the arrows and Enter, scroll the
// page or click a part of the open section; each example plays on its small map.

// The drawer: Ctrl+click on forward(), on line 5 of the sample code, the hand of the mouse on the name;
// F1 on repeat, on line 4, the cursor there.
const manualDrawerWindow = () => readyWindow({
  editor: { underlines: [{ line: 5, col: 9, length: 9, kind: "link" }] },
  overlay: `${manualDrawer({ place: "2#forward" })}<span class="manual-hand-place">${MANUAL_HAND}</span>`,
});
const manualDrawerOver = (drawer, overrides = {}) => readyWindow({ ...overrides, overlay: manualDrawer(drawer) });

// The ten pictures, large, then as they are at rest and read.
const manualPictureSheet = () => `<div class="picture-sheet">${["is-big", "", "is-read"].map(state => manualTrees("en").map(({ number, title }) =>
  `<span class="${state}">${MANUAL_SECTION_PICTURES[number]()}${state === "is-big" ? title : ""}</span>`).join("")).join("")}</div>`;

// The searches of the texts, each with what it shows.
const MANUAL_SEARCHES = [
  ["tourner", "fr", "no name: the texts alone, and how a word ends doesn’t matter (<i>tourne</i>)"],
  ["tourner à gauche", "fr", "each word on its own, <i>à</i> too short to be looked for in the texts"],
  ["ramasser", "fr", "the text of <code>pick_up()</code> says <i>Ramasse</i>"],
  ["variable", "fr", "the names first, then the texts"],
  ["turn", "en", "a word met everywhere"],
  ["%", "en", "a sign of the code"],
];

SECTIONS.push(["Manual", () => `
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, 2. Commands, opened from a level: scroll it, click a part, type in the search</span>${manualWindow()}</div>
    <div class="page-slot"><span>1280 × 720, paint typed: the names, the parts and the entries of 2. Commands and of 10. The map, each under its place, then the texts; the arrows move in them, Enter opens the one chosen</span>${manualWindow({ query: "paint" })}</div>
    <div class="page-slot"><span>1280 × 720, error typed: a section, its parts and its entries at once, before the texts</span>${manualWindow({ query: "error" })}</div>
    <div class="page-slot"><span>1280 × 720, turn left typed, with a space: an underscore reads as a space, and the texts hold the two words</span>${manualWindow({ query: "turn left" })}</div>
    <div class="page-slot"><span>1280 × 720, loop typed: a section alone, under the manual, then the texts</span>${manualWindow({ query: "loop" })}</div>
    <div class="page-slot"><span>1280 × 720, a search that finds nothing</span>${manualWindow({ query: "pizza" })}</div>
    <div class="page-slot"><span>1280 × 720, opened from the home screen: the button and the logo lead back to it</span>${manualWindow({ back: null })}</div>
  </div>
  <h3>The drawer beside the code</h3>
  <p class="motion-intro">Point at the pictures, click them, scroll the text, click in the search to unfold the list, type, press <b>↑ ↓</b>, <b>Enter</b> and <b>Esc</b>.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, F1 on repeat, line 4: the drawer over the map and the panels, the code still in view; the entry and what follows it in its section, which the name over it opens whole; a picture shows the parts of its section in a menu</span>${manualDrawerOver({ place: "5#repeat" }, { editor: { cursor: "Ln 4, Col 5" } })}</div>
    <div class="page-slot"><span>1280 × 720, F1 on no word, or Help › Manual beside the code: the whole list, which folds once a section is chosen</span>${manualDrawerOver()}</div>
    <div class="page-slot"><span>1280 × 720, Ctrl+click on forward()</span>${manualDrawerWindow()}</div>
    <div class="page-slot"><span>1280 × 720, color typed: what is found, beside the list folded</span>${manualDrawerOver({ place: "2#forward", query: "color" })}</div>
    <div class="page-slot"><span>1280 × 720, in French: a section from its top</span>${manualDrawerOver({ place: "6", language: "fr" })}</div>
    <div class="page-slot"><span>1920 × 1080: the drawer is 1152 pixels wide</span>${manualDrawerOver({ place: "5" }, { size: [1920, 1080] })}</div>
  </div>
  ${manualPictureSheet()}
  <h3>Search in the texts</h3>
  <div class="page-row">${MANUAL_SEARCHES.map(([query, language, label]) =>
    `<div class="page-slot" style="max-width:250px"><span>${query}: ${label}</span>${manualSearchColumn(query, language)}</div>`).join("")}
  </div>
  <h3>Examples and tables</h3>
  <div class="page-row">
    <div class="page-slot"><span>Examples of every height, the map of 15 cells beside them: centered in its side, on the grey of the console, when the code is taller; ▶ plays each one</span>${manualTallColumn()}</div>
    <div class="page-slot"><span>4. Conditions, and, or, not: the truth tables, side by side</span>${manualTruthColumn()}</div>
  </div>
  <h3>8. Conventions</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, 8. Conventions: the table of what Stepwise checks under its lead, each row a link to its part</span>${manualWindow({ open: 8 })}</div>
    <div class="page-slot"><span>The same section in full, as tall as its text; every example plays</span><div class="app-window manual-column"><article class="manual-text">${MANUAL_PAGES[8].article()}</article></div></div>
  </div>
  <h3>9. Errors</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, 9. Errors: how to read an error, the table of the families, a link to each common error, then a part per family</span>${manualWindow({ open: 9 })}</div>
    <div class="page-slot"><span>The same section in full, as tall as its text, an entry per family; ▶ plays an example until its error</span><div class="app-window manual-column"><article class="manual-text">${MANUAL_PAGES[9].article()}</article></div></div>
  </div>
  <h3>10. The map</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, 10. The map: its five parts on the left, by kind of element; click one</span>${manualWindow({ open: 10 })}</div>
    <div class="page-slot"><span>The same section in full, as tall as its text: each element, its drawing and its name in the margin, a few cells where they say more, its sentence beside it</span><div class="app-window manual-column"><article class="manual-text">${MANUAL_PAGES[10].article()}</article></div></div>
  </div>
  <h3>Narrow window</h3>
  <div class="page-row">
    <div class="page-slot"><span>1024 × 720, 2. Commands: the name of an entry above it, as in the drawer, the map beside the code</span>${manualWindow({ size: [1024, 720] })}</div>
    <div class="page-slot"><span>800 × 600, 2. Commands, opened from a level: the column of the sections kept, the map under the code, centered on its grey</span>${manualWindow({ size: [800, 600] })}</div>
    <div class="page-slot"><span>800 × 600, 9. Errors: the map under the code, the console of an error across its width under the map</span>${manualWindow({ size: [800, 600], open: 9 })}</div>
    <div class="page-slot"><span>800 × 480, the smallest window of the manual (chosen by the owner on 2026-12-10, over 800 × 600 and 800 × 720): the column of the sections scrolls, the part in view kept in sight in it</span>${manualWindow({ size: [800, 480] })}</div>
    <div class="page-slot"><span>1366 × 650, a laptop of 1366 × 768 whose window fills its screen: the manual shows, where the other screens show their message</span>${manualWindow({ size: [1366, 650] })}</div>
  </div>
  <h3>Large screen</h3>
  <div class="page-slot"><span>1920 × 1080, opened from the home screen, in the same tab: the button and the logo lead back to it; the column of text stays under about 760 pixels, the robot in the room left on its right, from 1613 pixels wide, where its longest sentence fits with 24 pixels on each side; a click on its head makes it say the next one; the scroll bar at the edge of the window</span>${manualWindow({ size: [1920, 1080], back: null })}</div>`]);
