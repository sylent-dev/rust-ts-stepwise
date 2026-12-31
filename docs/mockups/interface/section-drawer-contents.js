// Section, open: the contents of the manual in its drawer (step 27l), always over a level, beside its code: the
// whole list, the ways to mark the section read, then other cases of the one of the tabs. Every drawer is
// live.
const drawerContentsWindow = (drawer, overrides = {}) => readyWindow({ ...overrides, overlay: manualContentsDrawer(drawer) });

SECTIONS.push(["The contents in the drawer of the manual", () => `
  <p class="motion-intro">The list shows whole when the drawer opens on no word, and each time its search takes the keyboard. Choose something in it, or type and press Enter: it folds on the left into a picture per section, and the text shows. The sliders at the top of the page change every drawer at once. Every drawer is live: click, scroll, type, press <b>↑ ↓</b>, <b>Enter</b> and <b>Esc</b> in the search.</p>
  <h3>The ten pictures, on one grid: large, then at their size, at rest, pointed at and read</h3>
  <div class="picture-sheet">${["is-big", "", "is-pointed", "is-read"].map(state => manualTrees("en").map(({ number, title }) =>
    `<span class="${state}">${MANUAL_SECTION_PICTURES[number]()}${state === "is-big" ? title : ""}</span>`).join("")).join("")}</div>
  <h3>The whole list</h3>
  <div class="page-slot"><span>1280 × 720, F1 on no word, line 7</span>${drawerContentsWindow({}, { editor: { cursor: "Ln 7, Col 1" } })}</div>
  <h3>Folded beside the text, four ways to mark the section read: point at the pictures, then click in the search to unfold the list</h3>
  <div class="page-row">${Object.entries(MANUAL_MARKS).map(([mark, { title, text }]) => `
    <div class="page-slot"><span><b>${title}</b>: ${text} (1280 × 720, F1 on repeat, line 4)</span>${drawerContentsWindow({ mark, place: "5#repeat" }, { editor: { cursor: "Ln 4, Col 5" } })}</div>`).join("")}
  </div>
  <h3>Other cases: the variant of the tabs at the top of the page</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, <i>paint</i> typed: what is found, beside the list folded</span>${drawerContentsWindow({ query: "paint" })}</div>
    <div class="page-slot"><span>1280 × 720, F1 on stop_painting(), line 6: an entry in the middle of 2. Commands (tab: A word opens)</span>${drawerContentsWindow({ place: "2#stop_painting" }, { editor: { cursor: "Ln 6, Col 7" } })}</div>
    <div class="page-slot"><span>1280 × 720, in French: the longest names</span>${drawerContentsWindow({ language: "fr" })}</div>
    <div class="page-slot"><span>1280 × 720, an idea, before the drawer: the status bar names the word under the cursor and the key that explains it</span>${readyWindow({ editor: { cursor: '<span class="look-up-tip"><kbd>F1</kbd><code>repeat</code></span>Ln 4, Col 5' } })}</div>
  </div>
  <h3>Large screen</h3>
  <div class="page-row">
    <div class="page-slot"><span>1920 × 1080, F1 on no word: the drawer is 1152 pixels wide</span>${drawerContentsWindow({}, { size: [1920, 1080] })}</div>
    <div class="page-slot"><span>1920 × 1080, 5. Loops</span>${drawerContentsWindow({ place: "5" }, { size: [1920, 1080] })}</div>
  </div>`]);
