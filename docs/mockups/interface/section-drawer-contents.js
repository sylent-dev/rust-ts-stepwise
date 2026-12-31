// Section, open: the contents of the manual in its drawer (step 27l), over a level, beside its code. One drawer
// for every decision, which the controls at the top of the page change at once (the owner, 2026-12-31, over a
// window per variant beside the controls that show the same), then the same in other cases. Every drawer is live.
const drawerContentsWindow = (drawer, overrides = {}) => readyWindow({ ...overrides, overlay: manualContentsDrawer({ fresh: [7], ...drawer }) });

SECTIONS.push(["The contents in the drawer of the manual", () => `
  <p class="motion-intro">The controls at the top of the page change this drawer, which stays where you left it. Point at the pictures, click them, scroll the text, click in the search to unfold the list, type, press <b>↑ ↓</b>, <b>Enter</b> and <b>Esc</b>.</p>
  <div class="page-slot"><span>1280 × 720, F1 on repeat, line 4</span>${drawerContentsWindow({ place: "5#repeat" }, { editor: { cursor: '<span class="look-up-tip"><kbd>F1</kbd><code>repeat</code></span>Ln 4, Col 5' } })}</div>
  <h3>The same settings in other cases</h3>
  <div class="picture-sheet">${["is-big", "", "is-read"].map(state => manualTrees("en").map(({ number, title }) =>
    `<span class="${state}">${MANUAL_SECTION_PICTURES[number]()}${state === "is-big" ? title : ""}</span>`).join("")).join("")}</div>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, F1 on no word, in French: the whole list</span>${drawerContentsWindow({ language: "fr" })}</div>
    <div class="page-slot"><span>1920 × 1080: the drawer is 1152 pixels wide</span>${drawerContentsWindow({ place: "5" }, { size: [1920, 1080] })}</div>
  </div>`]);
