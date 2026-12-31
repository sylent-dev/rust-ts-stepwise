// The contents of the manual in its drawer (step 27l, open): the list of the sections, as long as nothing is
// read or while the learner looks for something, then folded on the left of the text into a picture per
// section, which stays where it was in the list; pointed at, a picture shows the parts of its section in a menu
// (the owner, 2026-12-31, over the names alone, names under the pictures, the titles back over the text and a
// picture per part). The picture of the section read is all in amber (over a gray, an amber edge, and an amber
// line beside the text), as the one under the pointer. A column a little grayer tells the pictures from the
// text, up to the top of the drawer, behind the search (the owner, 2026-12-31, over a line, the room alone, a
// darker column under the search, a shadow and a lighter sheet for the text). Still open, a control each, all of
// them on the one drawer of the section: two ideas (`dot`, `hint`), the sizes and the gray of the column.

// `fresh` are the numbers of the sections that the level teaches, an idea: a dot on their picture (`dot`).
const manualIndex = (language, fresh = []) => `<nav class="manual-index">${manualTrees(language).map(({ number, title, parts }) => `
  <div class="index-row ${fresh.includes(number) ? "is-fresh" : ""}" data-section="${number}">
    <a class="index-link" data-place="${number}"><span class="index-picture">${MANUAL_SECTION_PICTURES[number]()}</span><span class="index-title">${title}</span></a>
    <div class="index-menu"><a class="index-name" data-place="${number}">${title}</a><div class="index-parts">${parts.map(part =>
      `<a class="index-part" data-place="${number}#${part.anchors[0]}">${part.title}</a>`).join("")}</div></div>
  </div>`).join("")}</nav>`;

// The menu of a picture starts on its row, or higher when its parts wouldn't hold under it: the name of the
// section is always its first line (the owner, 2026-12-31, over the name at the bottom of the last ones).
const manualMenuPlace = row => {
  const menu = row.querySelector(".index-menu");
  menu.style.top = `${Math.min(0, row.closest(".manual-drawer-body").clientHeight - row.offsetTop - menu.offsetHeight)}px`;
};

// The row under the pointer. A pointer that goes to the right is on its way to the menu, across the pictures
// under its own: they wait until it rests, or their menu would take the place of the one it goes to.
const MANUAL_MENU_REST = 120; // milliseconds
let manualPointed = null, manualResting, manualPointerX = 0;
const manualPointAt = row => {
  manualPointed?.classList.remove("is-pointed");
  manualPointed = row;
  if (!row) return;
  row.classList.add("is-pointed");
  manualMenuPlace(row);
};
document.addEventListener("pointermove", event => {
  const row = event.target.closest?.(".manual-index .index-row") ?? null;
  const toTheMenu = event.clientX > manualPointerX && manualPointed && row && !row.closest('[data-shows="list"]');
  manualPointerX = event.clientX;
  clearTimeout(manualResting);
  if (row === manualPointed) return;
  if (toTheMenu) manualResting = setTimeout(() => manualPointAt(row), MANUAL_MENU_REST);
  else manualPointAt(row);
});

// The slider of the corners of the menu shows the one of the section read.
document.addEventListener("pointerover", event => {
  if (event.target.closest?.("#tabs label")?.querySelector('[data-variant="menu"]')) document.querySelectorAll(".manual-index .index-row.is-here").forEach(manualMenuPlace);
});
