// The contents of the manual in its drawer (step 27l, open): the list of the sections and of their parts, as
// long as nothing is read or while the learner looks for something, then folded on the left of the text into a
// picture per section, which stays where it was in the list (the owner, 2026-12-31, over the lines painted by
// the robot, too much for a manual: see the commit before this one). Five variants of the list once folded.

const MANUAL_FOLDS = {
  v12: { title: "12 · Icons alone", text: "The quietest: the name shows under the pointer, a click opens the section" },
  v13: { title: "13 · Icons and names", text: "Nothing to guess nor to remember: a short name under each icon, 12 pixels taken from the text" },
  v14: { title: "14 · A menu of the parts", text: "Point at an icon: the parts of the section show beside it, one click from anywhere to anywhere" },
  v15: { title: "15 · The list comes back", text: "Point at the icons: the titles come back over the text, and fold again" },
  v16: { title: "16 · The parts under their section", text: "An icon per part too, under the section read, following the scroll" },
};

// 13 · A word per section, short enough to stand under its picture.
const MANUAL_SHORT_NAMES = {
  en: ["Program", "Commands", "Indentation", "Conditions", "Loops", "Variables", "Functions", "Conventions", "Errors", "Map"],
  fr: ["Programme", "Commandes", "Indentation", "Conditions", "Boucles", "Variables", "Fonctions", "Conventions", "Erreurs", "Carte"],
};

const manualPartLinks = (section, draw) => section.parts.map(part => `<a class="index-part" data-place="${section.number}#${part.anchors[0]}">${draw(part)}</a>`).join("");

// What a row adds once the list is folded.
const MANUAL_FOLDED = {
  v12: section => `<span class="index-tip">${section.title}</span>`,
  v13: (section, language) => `<span class="index-short">${MANUAL_SHORT_NAMES[language][section.number - 1]}</span>`,
  v14: section => `<div class="index-menu ${section.number > 6 ? "is-low" : ""}"><a class="index-title" data-place="${section.number}">${section.title}</a>${manualPartLinks(section, part => part.title)}</div>`,
  v15: () => "",
  v16: section => `<span class="index-tip">${section.title}</span><div class="index-icons">${manualPartLinks(section, part => `${manualPicture(`${section.number}#${part.anchors[0]}`)}<span class="index-tip">${part.title}</span>`)}</div>`,
};

const manualIndex = (fold, language) => `<nav class="manual-index is-${fold}">${manualTrees(language).map(section => `
  <div class="index-row" data-section="${section.number}" style="--parts:${section.parts.length}">
    <a class="index-icon" data-place="${section.number}"><span>${MANUAL_SECTION_PICTURES[section.number]()}</span></a>
    <div class="index-names"><div><a class="index-title" data-place="${section.number}">${section.title}</a><div class="index-parts">${manualPartLinks(section, part => part.title)}</div></div></div>
    ${MANUAL_FOLDED[fold](section, language)}
  </div>`).join("")}</nav>`;
