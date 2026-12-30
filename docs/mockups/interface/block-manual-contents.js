// The contents of the manual in its drawer, in place of the text (step 27l, open): the names alone, then
// six variants with pictures, from the coolest to the hottest. Each draws the ten sections and all their
// parts, every one a link to its place (`5#while`); the part read last is marked, none before the first one.
//
// Set aside by the owner on 2026-12-30: the list beside the text, as on the page, which leaves the text about
// 390 pixels, and the list that opens from the place, always on one section alone.

const MANUAL_CONTENTS = {
  a: { title: "A · Names alone", text: "The ten sections in one look, without a picture" },
  v1: { title: "1 · Small cards", text: "The picture beside the name, three in a row" },
  v2: { title: "2 · Cards", text: "Your idea: rows of alternating grays, the picture above the name" },
  v3: { title: "3 · A picture per section", text: "Ten pictures rather than 51, larger, the parts by their names" },
  v4: { title: "4 · Living cards", text: "Hover a card: its picture moves; a tint per section" },
  v5: { title: "5 · Painted lines", text: "Hover a part: the robot drives there, painting its line" },
  v6: { title: "6 · Album", text: "Large tiles in color, two in a row" },
};

// What every variant asks of a part: its link, its mark when it was read last.
const manualPartLink = ({ number }, part, here, body, kind = "") => {
  const place = `${number}#${part.anchors[0]}`;
  return `<a class="${kind} ${place === here ? "is-here" : ""}" data-place="${place}">${body}</a>`;
};
const manualTitleLink = ({ number, title }) => `<a class="contents-title" data-place="${number}">${title}</a>`;
// The number of a section apart from its name.
const manualNameAlone = ({ title }) => title.replace(/^\d+\. /, "");

// The rows of the variants A to 4: the title of a section, then its parts.
const manualRows = (kind, trees, row) => `<nav class="manual-contents ${kind}">${trees.map(section => `<section class="contents-row" style="--tint:var(--tint-${section.number})">${row(section)}</section>`).join("")}</nav>`;
const manualCards = (section, here) => `<div class="contents-cards">${section.parts.map(part =>
  manualPartLink(section, part, here, `${manualPicture(`${section.number}#${part.anchors[0]}`)}<span>${part.title}</span>`, "contents-card")).join("")}</div>`;
const manualNames = (section, here) => `<div class="contents-names">${section.parts.map(part => manualPartLink(section, part, here, part.title)).join("")}</div>`;

// 5 · A strip of the floor of the map per section: the robot at its start, then a part every two cells. The
// line is pale until the robot paints it, as far as the part pointed (`--to`, set by the pointer below). A
// section of more than six parts goes on on a second strip.
const LINE_CELL = 46;
const LINE_PARTS = 6;
const LINE_PAINTS = ["red", "yellow", "blue"];
const manualLines = (trees, here) => `<nav class="manual-contents is-lines">${trees.map(section => {
  const strips = Array.from({ length: Math.ceil(section.parts.length / LINE_PARTS) }, (_, index) => section.parts.slice(index * LINE_PARTS, (index + 1) * LINE_PARTS));
  return `<section class="contents-row">${manualTitleLink(section)}${strips.map(parts => {
    const read = parts.findIndex(part => `${section.number}#${part.anchors[0]}` === here) + 1;
    return `<div class="line-strip" style="--cell-side:${LINE_CELL}px;--parts:${parts.length};--read:${read};--to:${read};--paint:var(--paint-${LINE_PAINTS[(section.number - 1) % 3]})">
      ${appMap([".".repeat(1 + 2 * parts.length)], {}, LINE_CELL)}
      <span class="line-track"></span><span class="line-paint"></span>
      ${parts.map((part, index) => manualPartLink(section, part, here, `<span class="line-stop">${manualPicture(`${section.number}#${part.anchors[0]}`)}</span><span class="line-name">${part.title.replace("Error<", "<wbr>Error<")}</span>`, "line-part").replace("<a ", `<a style="--index:${index}" data-index="${index + 1}" `)).join("")}
      <span class="line-robot"><span class="app-cell">${cellStanding({ robot: "east" })}</span></span>
    </div>`;
  }).join("")}</section>`;
}).join("")}</nav>`;

// 6 · A tile per section: its color, its picture very large, then its parts, each with its own, small.
const manualAlbum = (trees, here) => `<nav class="manual-contents is-album is-alive">${trees.map(section => `
  <section class="album-tile" style="--tint:var(--tint-${section.number})">
    <a class="album-cover" data-place="${section.number}"><b>${section.number}</b><span>${manualNameAlone(section)}</span>${manualSectionPicture(section.number)}</a>
    ${section.parts.map(part => manualPartLink(section, part, here, `${manualPicture(`${section.number}#${part.anchors[0]}`)}<span>${part.title}</span>`, "album-part")).join("")}
  </section>`).join("")}</nav>`;

const manualContents = (variant, language, here) => {
  const trees = manualTrees(language);
  if (variant === "v5") return manualLines(trees, here);
  if (variant === "v6") return manualAlbum(trees, here);
  if (variant === "v3") return manualRows("is-pictured", trees, section => `<a class="contents-picture" data-place="${section.number}" tabindex="-1">${manualSectionPicture(section.number)}</a><div>${manualTitleLink(section)}${manualNames(section, here)}</div>`);
  if (variant === "a") return manualRows("is-names", trees, section => manualTitleLink(section) + manualNames(section, here));
  return manualRows({ v1: "is-small-cards", v2: "is-cards", v4: "is-cards is-living is-alive" }[variant], trees, section => manualTitleLink(section) + manualCards(section, here));
};

// 5 · The robot drives to the part pointed, or that the keyboard reaches, and back to the one read last.
for (const [type, out] of [["pointerover", false], ["focusin", false], ["pointerout", true], ["focusout", true]]) {
  document.addEventListener(type, event => {
    const part = event.target.closest?.(".line-part");
    const strip = part?.closest(".line-strip");
    if (!strip || (out && strip.contains(event.relatedTarget))) return;
    strip.style.setProperty("--to", out ? "var(--read)" : part.dataset.index);
  });
}
