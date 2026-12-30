// Section, open: the contents of the manual in its drawer (step 27l). The variants of the contents side by
// side, then the one of the tabs over a level. Every drawer is live.
const drawerContentsWindow = (drawer, overrides = {}) => readyWindow({ ...overrides, overlay: manualContentsDrawer(drawer) });

SECTIONS.push(["The contents in the drawer of the manual", () => `
  <p class="motion-intro">What the learner sees with <b>Help › Manual beside the code</b>, or F1 on no word. Every drawer is live, over the real texts of the manual: point at a stop, click it, come back with <b>Contents</b>, scroll, type in the search. Every example plays, with the steps that the core gave it.</p>
  <h3>The variants side by side, from the coolest to the hottest</h3>
  <div class="page-row">${Object.entries(MANUAL_CONTENTS).map(([contents, { title, text }]) => `
    <div class="page-slot"><span><b>${title}</b>: ${text}</span><div class="app-window contents-board">${manualContentsDrawer({ contents })}</div></div>`).join("")}
  </div>
  <h3>Over a level: the variant of the tabs at the top of the page</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, an idea, before the drawer: the status bar names the word under the cursor and the key that explains it</span>${readyWindow({ editor: { cursor: '<span class="look-up-tip"><kbd>F1</kbd><code>repeat</code></span>Ln 4, Col 5' } })}</div>
    <div class="page-slot"><span>1280 × 720, F1 on no word: the contents</span>${drawerContentsWindow({}, { editor: { cursor: "Ln 7, Col 1" } })}</div>
    <div class="page-slot"><span>1280 × 720, in French: the longest names</span>${drawerContentsWindow({ language: "fr" })}</div>
    <div class="page-slot"><span>1280 × 720, F1 on repeat, line 4: a part of 5. Loops (tab: A word opens)</span>${drawerContentsWindow({ place: "5#repeat" }, { editor: { cursor: "Ln 4, Col 5" } })}</div>
    <div class="page-slot"><span>1280 × 720, F1 on stop_painting(), line 6: an entry in the middle of 2. Commands (tab: A word opens)</span>${drawerContentsWindow({ place: "2#stop_painting" }, { editor: { cursor: "Ln 6, Col 7" } })}</div>
  </div>
  <h3>Large screen</h3>
  <div class="page-slot"><span>1920 × 1080, F1 on no word: the drawer is 1152 pixels wide</span>${drawerContentsWindow({}, { size: [1920, 1080] })}</div>`]);
