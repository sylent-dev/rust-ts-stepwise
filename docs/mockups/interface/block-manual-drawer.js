// The drawer of the manual with the contents of the manual (step 27l), live: type in its search, click a
// section, a part, a link of a text or a step of the place, scroll the text. Without a title: its search says
// what it is (the owner, 2026-12-30). Two decisions are open, a group of tabs each: the look of its contents
// (`contents`, block-manual-contents.js), and whether a word looked up opens at its entry alone or in its
// whole section (`looked`).
//
// A place is written as the address of the manual writes it: `5` a section, `5#while` a part or an entry.

const MANUAL_DRAWER_WORDS = {
  en: { field: "Search the manual", next: "Next section", contents: "Contents" },
  fr: { field: "Rechercher dans le manuel", next: "Section suivante", contents: "Sommaire" },
};

// The place in the manual, over the text, which scrolls under it: back to the contents, then the section, a
// link to the whole of it, and the part read, which follows the scroll.
function manualDrawerPlace(language, section, here) {
  const part = section.parts.find(({ anchors }) => anchors[0] === here);
  return `<a class="manual-drawer-back" data-contents-open>${ICONS.chevron(12)}${MANUAL_DRAWER_WORDS[language].contents}</a><a data-place="${section.number}" data-whole>${section.title}</a>${part ? `<i> › </i><span>${part.title}</span>` : ""}`;
}

// ——— The drawer ———

// `place` is what it opens at; none for F1 on no word, which shows the contents. `contents` and `looked`
// follow the tabs of the page.
function manualContentsDrawer({ place, language = "en", query = "", contents = chosen.contents, looked = chosen.looked } = {}) {
  const words = MANUAL_DRAWER_WORDS[language];
  return `<aside class="app-popup manual-drawer has-contents" data-contents="${contents}" data-looked="${looked}" data-language="${language}" data-place="${place ?? "1"}" ${place ? "" : "data-listing data-unread"} data-fresh>
    <div class="manual-drawer-search">${manualSearch(query, language).replace(MANUAL_SEARCH_WORDS[language].field, words.field)}<button type="button" class="manual-drawer-close" title="Close (Esc)">${ICONS.close(15)}</button></div>
    <div class="manual-drawer-list"></div>
    <div class="manual-drawer-read"><div class="manual-drawer-steps"></div><div class="manual-drawer-scroll"><div class="manual-laid-out"><article class="manual-text"></article></div></div></div>
  </aside>`;
}

// What the drawer shows: the results of its search, its contents, or its text and its place. The contents
// come back where they were scrolled.
function manualDrawerDraw(drawer, { picked = 0 } = {}) {
  const { contents, language, place, here } = drawer.dataset;
  const listing = "listing" in drawer.dataset;
  const query = drawer.querySelector(".manual-search input").value.trim();
  const number = Number(place.split("#")[0]);
  const list = drawer.querySelector(".manual-drawer-list");
  if (!list.hidden && list.querySelector(".manual-contents")) drawer.contentsTop = list.scrollTop;
  list.innerHTML = query ? manualResults(query, picked, language) : listing ? manualContents(contents, language, "unread" in drawer.dataset ? null : `${number}#${here}`, drawer.read ??= new Set(CONTENTS_READ)) : "";
  list.hidden = !query && !listing;
  drawer.querySelector(".manual-drawer-read").hidden = Boolean(query) || listing;
  list.scrollTop = query ? 0 : drawer.contentsTop ?? 0;
  drawer.querySelector(".manual-drawer-steps").innerHTML = manualDrawerPlace(language, manualTrees(language)[number - 1], here);
}

// The part that the text of the drawer shows: the last one whose heading has gone up past the first third
// of the block, none at the top of a section; or the one asked for, until the learner scrolls.
function manualDrawerFollow(drawer) {
  if (drawer.dataset.asked) return;
  const scroller = drawer.querySelector(".manual-drawer-scroll");
  const section = manualTrees(drawer.dataset.language)[Number(drawer.dataset.place.split("#")[0]) - 1];
  const headings = [...scroller.querySelectorAll("h2[data-anchor]")];
  const passed = headings.filter(heading => manualTop(scroller, heading) - scroller.scrollTop <= scroller.clientHeight / 3).at(-1);
  // A text that starts at an entry has no heading for its part, which its place names.
  const start = drawer.dataset.looked === "entry" ? manualFindPlace(section, drawer.dataset.place.split("#")[1]).part : null;
  const here = passed ? passed.dataset.anchor.split(" ")[0] : start?.anchors[0] ?? "";
  if (here === drawer.dataset.here) return;
  drawer.dataset.here = here;
  manualDrawerDraw(drawer);
}

// Opens `place`: from its entry or its part alone, or in its whole section, scrolled to it.
function manualDrawerOpen(drawer, place, { whole = false } = {}) {
  const { language, looked } = drawer.dataset;
  const [number, anchor] = place.split("#");
  const section = manualTrees(language)[number - 1];
  const next = manualTrees(language)[number];
  drawer.dataset.place = whole ? number : place;
  drawer.dataset.here = manualFindPlace(section, anchor).part?.anchors[0] ?? "";
  drawer.dataset.asked = "yes";
  delete drawer.dataset.listing;
  if (!("fresh" in drawer.dataset)) {
    delete drawer.dataset.unread;
    // The variant 9 of the contents paints what was opened.
    if (drawer.dataset.here) drawer.read?.add(`${number}#${drawer.dataset.here}`);
  }
  drawer.querySelector(".manual-search input").value = "";
  drawer.querySelector(".manual-clear").hidden = true;
  const article = drawer.querySelector(".manual-text");
  // The end of a section leads on to the next one.
  article.innerHTML = manualSectionText(section, looked === "entry" ? anchor : undefined)
    + (next ? `<a class="manual-next" data-place="${next.number}"><span><small>${MANUAL_DRAWER_WORDS[language].next}</small><b>${next.title}</b></span>${ICONS.chevron(16)}</a>` : "");
  manualDrawerDraw(drawer);
  const scroller = drawer.querySelector(".manual-drawer-scroll");
  const target = anchor && looked === "section" ? article.querySelector(`[data-anchor~="${CSS.escape(anchor)}"]`) : null;
  // An entry stands just under the line over it, a part a little under the top.
  const isEntry = target?.classList.contains("manual-entry");
  scroller.scrollTop = target ? manualTop(scroller, target) + (isEntry ? 1 : -12) : 0;
  if (isEntry) target.classList.add("is-flash");
}

// ——— Its life ———

// A drawer just drawn opens at its place, once it is in the page: its text is measured there.
new MutationObserver(() => {
  for (const drawer of document.querySelectorAll(".manual-drawer[data-fresh]")) {
    const listing = "listing" in drawer.dataset;
    const query = drawer.querySelector(".manual-search input").value;
    manualDrawerOpen(drawer, drawer.dataset.place);
    delete drawer.dataset.fresh;
    if (listing) drawer.dataset.listing = "";
    drawer.querySelector(".manual-search input").value = query;
    drawer.querySelector(".manual-clear").hidden = !query;
    manualDrawerDraw(drawer);
  }
}).observe(document.getElementById("sheet"), { childList: true });

document.addEventListener("click", event => {
  const drawer = event.target.closest?.(".manual-drawer[data-contents]");
  if (!drawer) return;
  if (event.target.closest("[data-contents-open]")) {
    drawer.dataset.listing = "";
    manualDrawerDraw(drawer);
    return;
  }
  const link = event.target.closest("a[data-place]");
  if (link && !link.classList.contains("manual-result")) manualDrawerOpen(drawer, link.dataset.place, { whole: "whole" in link.dataset });
});

document.addEventListener("scroll", event => {
  const drawer = event.target.closest?.(".manual-drawer[data-contents]");
  if (drawer && event.target.classList.contains("manual-drawer-scroll")) manualDrawerFollow(drawer);
}, true);
for (const type of ["pointerdown", "wheel", "keydown"]) window.addEventListener(type, () =>
  document.querySelectorAll(".manual-drawer[data-asked]").forEach(drawer => delete drawer.dataset.asked), { passive: true });
