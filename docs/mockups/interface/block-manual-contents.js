// The contents of the manual in its drawer (step 27l, open): the list of the sections, as long as nothing is
// read or while the learner looks for something, then folded on the left of the text into a picture per
// section, which stays where it was in the list; pointed at, a picture shows the parts of its section in a menu
// (the owner, 2026-12-31, over the names alone, names under the pictures, the titles back over the text and a
// picture per part). The picture of the section read is all in amber (over a gray, an amber edge, and an amber
// line beside the text). Still open, a control each: what tells the pictures from the text (`edge`), and how
// close to the amber the pointer brings a picture (`near`).

const MANUAL_EDGES = {
  none: { title: "1 · Nothing", text: "The room between them is enough: the squares already draw a column" },
  column: { title: "2 · A darker column", text: "The pictures on a darker gray, a trench between the code and the manual" },
  shadow: { title: "3 · A soft shadow", text: "The text as a sheet laid over the pictures, its edge told by its shadow alone" },
  sheet: { title: "4 · A sheet in its frame", text: "The search and the pictures make one dark frame, the text a lighter sheet with a rounded corner" },
};

// `fresh` are the numbers of the sections that the level teaches, an idea: a dot on their picture.
const manualIndex = (language, fresh = []) => `<nav class="manual-index">${manualTrees(language).map(({ number, title, parts }) => `
  <div class="index-row ${fresh.includes(number) ? "is-fresh" : ""}" data-section="${number}">
    <a class="index-link" data-place="${number}"><span class="index-picture">${MANUAL_SECTION_PICTURES[number]()}</span><span class="index-title">${title}</span></a>
    <div class="index-menu ${number > 7 ? "is-low" : ""}"><a class="index-name" data-place="${number}">${title}</a><div class="index-parts">${parts.map(part =>
      `<a class="index-part" data-place="${number}#${part.anchors[0]}">${part.title}</a>`).join("")}</div></div>
  </div>`).join("")}</nav>`;
