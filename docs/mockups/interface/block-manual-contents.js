// The contents of the manual in its drawer (step 27l, open): the list of the sections, as long as nothing is
// read or while the learner looks for something, then folded on the left of the text into a picture per
// section, which stays where it was in the list; pointed at, a picture shows the parts of its section in a menu
// (the owner, 2026-12-31, over the names alone, names under the pictures, the titles back over the text and a
// picture per part: see the commit before this one). Still open, a control each: how the section read is marked
// (`mark`), whether the parts show at all (`parts`), and the sizes and the gray, on sliders.

const MANUAL_MARKS = {
  a: { title: "A · One gray", text: "The same gray as under the pointer, across the whole column, the picture touched with amber" },
  b: { title: "B · Amber alone", text: "The gray under the pointer alone, the picture read all in amber: the quietest" },
  c: { title: "C · Amber edge", text: "The gray, and an amber line on the left edge, against the code" },
  d: { title: "D · Amber on the line", text: "No gray: the line between the pictures and the text turns amber beside the section read" },
};

const manualIndex = language => `<nav class="manual-index">${manualTrees(language).map(({ number, title, parts }) => `
  <div class="index-row" data-section="${number}">
    <a class="index-link" data-place="${number}"><span class="index-picture">${MANUAL_SECTION_PICTURES[number]()}</span><span class="index-title">${title}</span></a>
    <div class="index-menu ${number > 7 ? "is-low" : ""}"><a class="index-name" data-place="${number}">${title}</a><div class="index-parts">${parts.map(part =>
      `<a class="index-part" data-place="${number}#${part.anchors[0]}">${part.title}</a>`).join("")}</div></div>
  </div>`).join("")}</nav>`;
