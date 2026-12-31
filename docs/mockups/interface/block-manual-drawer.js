// The drawer of the manual over the level screen, beside the code, live: type in its search, click a section or a
// part, scroll the text, press the arrows and Enter. Without a title: its search says what it is (the owner,
// 2026-12-30). It shows its list as long as nothing is read, and each time its search takes the keyboard; the
// list folds beside what is found, then beside what is read (block-manual-contents.js). A word looked up, by
// Ctrl+click or F1, opens at its entry and what follows it in its section (the owner, 2026-12-13, over its whole
// section scrolled to it): the section over it and the pictures lead to the rest. No Full page: Help › Manual
// in a new tab opens the page (the owner, 2026-12-13).
//
// A place is written as the address of the manual writes it: `5` a section, `5#while` a part or an entry.

const MANUAL_DRAWER_WORDS = {
  en: { field: "Search the manual", next: "Next section" },
  fr: { field: "Rechercher dans le manuel", next: "Section suivante" },
};

// `place` is what it opens at; none for F1 on no word, which shows the list.
function manualDrawer({ place, language = "en", query = "" } = {}) {
  const field = manualSearch(query, language).replace(MANUAL_SEARCH_WORDS[language].field, MANUAL_DRAWER_WORDS[language].field);
  return `<aside class="app-popup manual-drawer" data-language="${language}" data-shows="${place ? "text" : "list"}" data-place="${place ?? "1"}" ${place ? "" : "data-listing data-unread"} data-fresh>
    <div class="manual-drawer-search">${field}<button type="button" class="manual-drawer-close" title="Close (Esc)">${ICONS.close(15)}</button></div>
    <div class="manual-drawer-body">
      ${manualIndex(language)}
      <div class="manual-drawer-list" hidden></div>
      <div class="manual-drawer-read"><div class="manual-drawer-scroll"><div class="manual-drawer-place"></div><div class="manual-laid-out"><article class="manual-text"></article></div></div></div>
    </div>
  </aside>`;
}

const manualDrawerField = drawer => drawer.querySelector(".manual-search input");
const manualDrawerSection = drawer => drawer.dataset.place.split("#")[0];

// What the drawer shows: what its search finds, its list, or its text.
function manualDrawerDraw(drawer, { picked = 0 } = {}) {
  const query = manualDrawerField(drawer).value.trim();
  const list = drawer.querySelector(".manual-drawer-list");
  const wasList = drawer.dataset.shows === "list";
  drawer.dataset.shows = query ? "results" : "listing" in drawer.dataset ? "list" : "text";
  list.innerHTML = query ? manualResults(query, picked, drawer.dataset.language) : "";
  list.hidden = !query;
  list.scrollTop = 0;
  manualDrawerMark(drawer);
  // Folded by the keys, the list forgets the row that the pointer was on: its menu comes at the next move.
  if (wasList && drawer.dataset.shows !== "list" && !drawer.querySelector(".manual-index.has-chosen") && drawer.contains(manualPointed)) manualPointAt(null);
}

// The section and the part that the learner reads, marked in the list, whole or folded.
function manualDrawerMark(drawer) {
  const { here } = drawer.dataset;
  const number = "unread" in drawer.dataset ? null : manualDrawerSection(drawer);
  for (const row of drawer.querySelectorAll(".index-row")) row.classList.toggle("is-here", row.dataset.section === number);
  for (const part of drawer.querySelectorAll(".index-part")) part.classList.toggle("is-here", part.dataset.place === `${number}#${here}`);
}

// The part that the text of the drawer shows: the last one whose heading has gone up past the first third
// of the block, none at the top of a section; or the one asked for, until the learner scrolls.
function manualDrawerFollow(drawer) {
  if (drawer.dataset.asked) return;
  const scroller = drawer.querySelector(".manual-drawer-scroll");
  const passed = [...scroller.querySelectorAll("h2[data-anchor]")]
    .filter(heading => manualTop(scroller, heading) - scroller.scrollTop <= scroller.clientHeight / 3).at(-1);
  // A text that starts at an entry has no heading for its part, which it was opened for.
  const [number, anchor] = drawer.dataset.place.split("#");
  const start = manualFindPlace(manualTrees(drawer.dataset.language)[number - 1], anchor).part;
  drawer.dataset.here = passed ? passed.dataset.anchor.split(" ")[0] : start?.anchors[0] ?? "";
  manualDrawerMark(drawer);
}

// Opens `place`: a section from its top, a part or an entry from itself.
function manualDrawerOpen(drawer, place) {
  const { language } = drawer.dataset;
  const [number, anchor] = place.split("#");
  const [section, next] = [manualTrees(language)[number - 1], manualTrees(language)[number]];
  const { part, entry } = manualFindPlace(section, anchor);
  drawer.dataset.place = place;
  drawer.dataset.here = part?.anchors[0] ?? "";
  drawer.dataset.asked = "yes";
  delete drawer.dataset.listing;
  if (!("fresh" in drawer.dataset)) delete drawer.dataset.unread;
  manualDrawerField(drawer).value = "";
  // The text takes the keyboard back.
  manualDrawerField(drawer).blur();
  drawer.querySelector(".manual-clear").hidden = true;
  const over = drawer.querySelector(".manual-drawer-place");
  over.hidden = !part;
  over.innerHTML = part ? `<a data-place="${number}">${section.title}</a>${entry ? `<i> › </i>${part.title}` : ""}` : "";
  const article = drawer.querySelector(".manual-text");
  // The end of a section leads on to the next one.
  article.innerHTML = manualSectionText(section, anchor)
    + (next ? `<a class="manual-next" data-place="${next.number}"><span><small>${MANUAL_DRAWER_WORDS[language].next}</small><b>${next.title}</b></span>${ICONS.chevron(16)}</a>` : "");
  manualDrawerDraw(drawer);
  drawer.querySelector(".manual-drawer-scroll").scrollTop = 0;
}

// Back to the text, where it was left.
function manualDrawerResume(drawer) {
  delete drawer.dataset.listing;
  manualDrawerField(drawer).blur();
  manualDrawerDraw(drawer);
}

// ——— Its life ———

// A drawer just drawn opens at its place, once it is in the page: its text is measured there. A tab draws the
// page again: each drawer goes on where the one it replaces was left.
new MutationObserver(records => {
  const left = records.flatMap(({ removedNodes }) => [...removedNodes]).flatMap(node => [...node.querySelectorAll?.(".manual-drawer") ?? []]);
  document.querySelectorAll(".manual-drawer[data-fresh]").forEach((drawer, index) => {
    const before = left[index];
    if (before) {
      drawer.dataset.place = before.dataset.place;
      for (const state of ["listing", "unread"]) if (state in before.dataset) drawer.dataset[state] = ""; else delete drawer.dataset[state];
    }
    const listing = "listing" in drawer.dataset;
    const query = manualDrawerField(before ?? drawer).value;
    manualDrawerOpen(drawer, drawer.dataset.place);
    delete drawer.dataset.fresh;
    if (listing) drawer.dataset.listing = "";
    manualDrawerField(drawer).value = query;
    drawer.querySelector(".manual-clear").hidden = !query;
    manualDrawerDraw(drawer);
    drawer.querySelector(".manual-drawer-scroll").scrollTop = before?.scrolled ?? 0;
  });
}).observe(document.getElementById("sheet"), { childList: true });

// The search takes the keyboard: the whole list again.
document.addEventListener("focusin", event => {
  const drawer = event.target.closest?.(".manual-search") && event.target.closest(".manual-drawer");
  if (!drawer || "listing" in drawer.dataset) return;
  drawer.dataset.listing = "";
  manualDrawerDraw(drawer);
});

document.addEventListener("click", event => {
  const drawer = event.target.closest?.(".manual-drawer");
  const link = event.target.closest?.("a[data-place]");
  if (!drawer || !link || link.classList.contains("manual-result")) return;
  // Chosen, a section shows no menu until the pointer goes to another one, or leaves the list.
  link.closest(".manual-index")?.classList.add("has-chosen");
  link.closest(".manual-index")?.classList.remove("is-swept");
  const { shows, unread } = drawer.dataset;
  // In the whole list, the section being read: its text as it was left.
  if (shows === "list" && unread === undefined && link.dataset.place === manualDrawerSection(drawer)) manualDrawerResume(drawer);
  else manualDrawerOpen(drawer, link.dataset.place);
});
document.addEventListener("pointerover", event => {
  for (const index of document.querySelectorAll(".manual-index.has-chosen")) if (!index.contains(event.target)) {
    // The menu gone, the pointer is over the text without a move: no row is pointed at any more.
    manualPointAt(null);
    index.classList.remove("has-chosen");
  }
});

// In the whole list, ↑ and ↓ go from a section to the next, Enter opens; Escape goes back to the text, if there
// is one. Before the keys of the search (block-manual.js), which has nothing typed here.
document.addEventListener("keydown", event => {
  const drawer = event.target.closest?.(".manual-search") && event.target.closest('.manual-drawer[data-shows="list"]');
  if (!drawer) return;
  if (event.key === "Escape" && !("unread" in drawer.dataset)) { manualDrawerResume(drawer); return; }
  const links = [...drawer.querySelectorAll(".index-link")];
  const at = links.findIndex(link => link.classList.contains("is-chosen"));
  const step = { ArrowDown: 1, ArrowUp: at < 0 ? 0 : -1 }[event.key];
  if (event.key === "Enter" && at >= 0) manualDrawerOpen(drawer, links[at].dataset.place);
  if (step === undefined && event.key !== "Enter") return;
  event.preventDefault();
  links[at]?.classList.remove("is-chosen");
  if (step === undefined) return;
  const next = links.at((at + step) % links.length);
  next.classList.add("is-chosen");
  next.scrollIntoView({ block: "nearest" });
}, true);

document.addEventListener("scroll", event => {
  const drawer = event.target.closest?.(".manual-drawer");
  if (!drawer || !event.target.classList.contains("manual-drawer-scroll")) return;
  drawer.scrolled = event.target.scrollTop;
  manualDrawerFollow(drawer);
}, true);
for (const type of ["pointerdown", "wheel", "keydown"]) window.addEventListener(type, () =>
  document.querySelectorAll(".manual-drawer[data-asked]").forEach(drawer => delete drawer.dataset.asked), { passive: true });
