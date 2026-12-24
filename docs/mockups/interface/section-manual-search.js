// Section: the search of the manual in its texts (open). Every column is live, on the real texts of
// web/manual/: type anything in its field. The first row compares the looks of a text found; the tabs
// Found in a text and A word typed change every other window.

const manualSearchColumn = (query, language, look) => `<div class="app-window manual-window manual-search-column" data-language="${language}" ${look ? `data-look="${look}"` : ""} data-page="0">
  <aside class="manual-side">${manualSearch(query, language)}<div class="manual-list">${manualList(query, { open: 0, language, look })}</div></aside>
</div>`;

const MANUAL_SEARCHES = [
  ["tourner à gauche", "fr", "each word looked for on its own"],
  ["ramasser", "fr", "the text says <i>Ramasse</i>: with <i>as typed</i>, <code>pick_up()</code> is lost"],
  ["couleurs", "fr", "a name first, then the texts"],
  ["variable", "fr", "many results: the names first"],
  ["turn", "en", "English, a word met everywhere"],
  ["%", "en", "a sign of the code"],
];

SECTIONS.push(["Open: the search of the manual in its texts", () => `
  <h3>Four looks of a text found, on <i>tourner</i></h3>
  <div class="page-row">${Object.entries(VARIANTS.found.options).map(([look, label]) =>
    `<div class="page-slot"><span>${label}</span>${manualSearchColumn("tourner", "fr", look)}</div>`).join("")}</div>
  <h3>Other searches, in the look and with the words chosen in the tabs</h3>
  <div class="page-row">${MANUAL_SEARCHES.map(([query, language, label]) =>
    `<div class="page-slot" style="max-width:250px"><span>${query}: ${label}</span>${manualSearchColumn(query, language)}</div>`).join("")}</div>
  <h3>In the whole window</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the page of the manual, color typed</span>${manualWindow({ query: "color" })}</div>
    <div class="page-slot"><span>1280 × 720, the drawer over the level, color typed: its results are wider</span>${readyWindow({ overlay: manualDrawer("forward", "color") })}</div>
  </div>`]);
