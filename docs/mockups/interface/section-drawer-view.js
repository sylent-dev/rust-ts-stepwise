// Section, open (step 22f1): what the drawer of the manual shows, opened by F1 on a word of the code,
// chosen with the tab Drawer at the top of the page. Each drawer is live: scroll it, type in its search.
// 1. The entry and what follows it in its section, the place at the top of the text, which scrolls with
//    it: what comes before the entry isn't in the drawer (the drawer as drawn at step 3).
// 2. The whole section, scrolled to the entry, which the learner can scroll up from; the place fixed
//    under the search, following the part read, as the parts of the page follow the scroll
//    (recommended).

const drawerCategoryOf = id => MANUAL_COMMANDS.find(({ entries }) => entries.some(entry => entry.id === id));
const drawerPlace = part => `Manual<i> › </i>2. ${MANUAL_SECTIONS[1]}${part ? `<i> › </i>${part}` : ""}`;

// The text of the drawer opened on the entry `id` of 2. Commands, as the tab Drawer chooses; `up`, scrolled
// up as far as it goes.
function drawerView(id, up) {
  const category = drawerCategoryOf(id);
  if (chosen.drawer === "entry") {
    const entries = category.entries.slice(category.entries.findIndex(entry => entry.id === id));
    const after = MANUAL_COMMANDS.slice(MANUAL_COMMANDS.indexOf(category) + 1);
    return `<div class="manual-drawer-scroll"><div class="manual-drawer-place">${drawerPlace(category.category)}</div>
      <article class="manual-text">${entries.map(manualEntry).join("")}${after.map(manualCategory).join("")}</article></div>`;
  }
  return `<div class="manual-drawer-place is-fixed">${drawerPlace(up ? null : category.category)}</div>
    <div class="manual-drawer-scroll" data-at="${id}" ${up ? "data-up" : ""}><article class="manual-text">${MANUAL_PAGES[2].article()}</article></div>`;
}

const drawerOn = (id, up) => `<aside class="app-popup manual-drawer is-${chosen.drawer}">
  <div class="manual-drawer-head"><b>Manual</b><button type="button" class="app-chip manual-full">Full page${ICONS.external(13)}</button><button type="button" class="manual-drawer-close" title="Close (Esc)">${ICONS.close(15)}</button></div>
  <div class="manual-drawer-search">${manualSearch("")}</div>
  <div class="manual-drawer-results" hidden></div>
  ${drawerView(id, up)}
</aside>`;

// The level screen, the cursor on the word looked up, its line and column in the status bar.
const drawerWindow = (id, line, col, up = false) => readyWindow({
  editor: { cursor: `Ln ${line}, Col ${col}` },
  overlay: drawerOn(id, up),
});

// 2: the drawer opens scrolled to its entry, a little under its top, as a part asked for on the page.
new MutationObserver(() => document.querySelectorAll(".manual-drawer-scroll[data-at]:not([data-placed])").forEach(scroller => {
  scroller.dataset.placed = "";
  const entry = scroller.querySelector(`.manual-entry[data-entry="${scroller.dataset.at}"]`);
  if (entry && !("up" in scroller.dataset)) scroller.scrollTop = manualTop(scroller, entry) - 18;
})).observe(document.getElementById("sheet"), { childList: true, subtree: true });

// 2: the place follows the part read, the last heading in the top third of the view, or the section
// alone above its first part.
document.addEventListener("scroll", event => {
  const scroller = event.target;
  if (!scroller.classList?.contains("manual-drawer-scroll") || !scroller.dataset.at) return;
  const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
  const headings = [...scroller.querySelectorAll("h2[data-anchor]")];
  const here = atEnd ? headings.at(-1) : headings.filter(heading => manualTop(scroller, heading) - scroller.scrollTop <= scroller.clientHeight / 3).at(-1);
  scroller.closest(".manual-drawer").querySelector(".manual-drawer-place").innerHTML = drawerPlace(here?.dataset.anchor);
}, true);

SECTIONS.push(["Open: what the drawer shows", () => `
  <p class="drawer-view-intro">F1 on a word of the code opens its entry in the drawer. Choose with the tab <b>Drawer</b>, at the top of the page: <b>1</b>, the entry and what follows it, the place at the top of the text, scrolled with it; <b>2</b>, the whole section, scrolled to the entry, which the learner can scroll up from, the place fixed under the search and following the part read (recommended). Scroll each drawer.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, F1 on forward(), line 5: the first entry of Move</span>${drawerWindow("forward", 5, 10)}</div>
    <div class="page-slot"><span>1280 × 720, F1 on stop_painting(), line 6: an entry in the middle of the section</span>${drawerWindow("stop_painting", 6, 7)}</div>
    <div class="page-slot"><span>1280 × 720, F1 on print(), line 13: an entry near the end of the section</span>${drawerWindow("print", 13, 7)}</div>
    <div class="page-slot"><span>1280 × 720, F1 on stop_painting(), then scrolled up as far as it goes: in 1, the entry is still at the top; in 2, the start of the section</span>${drawerWindow("stop_painting", 6, 7, true)}</div>
  </div>`]);
