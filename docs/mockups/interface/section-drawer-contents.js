// Section, open: the contents of the manual in its drawer (step 27l), always over a level, beside its code: the
// ways to tell the list folded from the text, two ideas, the whole list, then other cases. Every drawer is live.
const drawerContentsWindow = (drawer, overrides = {}) => readyWindow({ ...overrides, overlay: manualContentsDrawer(drawer) });

// A picture still open: each of its candidates large, at its size, then read.
const pictureChoices = choices => `<div class="picture-sheet picture-choices">${Object.values(choices).map(({ title, draw }) =>
  `<span><span class="is-big">${draw()}</span><span>${draw()}</span><span class="is-read">${draw()}</span><b>${title}</b></span>`).join("")}</div>`;

SECTIONS.push(["The contents in the drawer of the manual", () => `
  <p class="motion-intro">The list shows whole when the drawer opens on no word, and each time its search takes the keyboard. Choose something in it, or type and press Enter: it folds on the left into a picture per section, and the text shows. The slider at the top of the page changes every drawer at once. Every drawer is live: click, scroll, type, press <b>↑ ↓</b>, <b>Enter</b> and <b>Esc</b> in the search.</p>
  <h3>6. Variables and 7. Functions: which picture?</h3>
  ${pictureChoices(MANUAL_VARIABLE_PICTURES)}
  ${pictureChoices(MANUAL_FUNCTION_PICTURES)}
  <h3>Folded beside the text, four ways to tell the pictures from the text: point at the pictures, then click in the search to unfold the list</h3>
  <div class="page-row">${Object.entries(MANUAL_EDGES).map(([edge, { title, text }]) => `
    <div class="page-slot"><span><b>${title}</b>: ${text} (1280 × 720, F1 on repeat, line 4)</span>${drawerContentsWindow({ edge, place: "5#repeat" }, { editor: { cursor: "Ln 4, Col 5" } })}</div>`).join("")}
  </div>
  <h3>Two ideas</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, a dot on the pictures of what the level teaches: here, functions</span>${drawerContentsWindow({ place: "5#repeat", fresh: [7] }, { editor: { cursor: "Ln 4, Col 5" } })}</div>
    <div class="page-slot"><span>1280 × 720, before the drawer: the status bar names the word under the cursor and the key that explains it</span>${readyWindow({ editor: { cursor: '<span class="look-up-tip"><kbd>F1</kbd><code>repeat</code></span>Ln 4, Col 5' } })}</div>
  </div>
  <h3>The whole list</h3>
  <div class="page-slot"><span>1280 × 720, F1 on no word, line 7</span>${drawerContentsWindow({}, { editor: { cursor: "Ln 7, Col 1" } })}</div>
  <h3>The ten pictures: large, then at their size, at rest, pointed at and read</h3>
  <div class="picture-sheet">${["is-big", "", "is-pointed", "is-read"].map(state => manualTrees("en").map(({ number, title }) =>
    `<span class="${state}">${MANUAL_SECTION_PICTURES[number]()}${state === "is-big" ? title : ""}</span>`).join("")).join("")}</div>
  <h3>Other cases: the variant of the tabs at the top of the page</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, <i>paint</i> typed: what is found, beside the list folded</span>${drawerContentsWindow({ query: "paint" })}</div>
    <div class="page-slot"><span>1280 × 720, F1 on stop_painting(), line 6: an entry in the middle of 2. Commands</span>${drawerContentsWindow({ place: "2#stop_painting" }, { editor: { cursor: "Ln 6, Col 7" } })}</div>
    <div class="page-slot"><span>1280 × 720, in French: the longest names</span>${drawerContentsWindow({ language: "fr" })}</div>
  </div>
  <h3>Large screen</h3>
  <div class="page-row">
    <div class="page-slot"><span>1920 × 1080, F1 on no word: the drawer is 1152 pixels wide</span>${drawerContentsWindow({}, { size: [1920, 1080] })}</div>
    <div class="page-slot"><span>1920 × 1080, 5. Loops</span>${drawerContentsWindow({ place: "5" }, { size: [1920, 1080] })}</div>
  </div>`]);
