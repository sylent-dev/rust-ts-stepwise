// Section, open (step 22c4a): 10. The map, in the manual. Every element of the world with its drawing and
// one sentence; the tab "10. The map: its parts" at the top of the page groups them. It joins the section
// Manual once decided.

SECTIONS.push(["Manual, 10. The map (open)", () => `
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, 10. The map: its parts on the left, as the tab at the top of the page groups them; click one</span>${manualWindow({ open: 10 })}</div>
    <div class="page-slot"><span>The same section in full, as tall as its text: each element, its drawing and its name in the margin, its sentence beside it</span><div class="app-window manual-column"><article class="manual-text">${MANUAL_PAGES[10].article()}</article></div></div>
  </div>`]);
