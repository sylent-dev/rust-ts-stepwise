// The page of the levels: its open decisions in tabs, the overview of the chapters in the order of
// the game, then one section per chapter, the newest first, and in each section its levels the
// newest first; a level still open (`open`) comes before them, and its section before the others,
// so that the level being designed is always at the top of the page (asked on 2026-11-28). The address keeps the choices (?name=value).

// The chapters in the order of the game, from the plan of Levels and progression in specs.md:
// their stable name, their title and their idea, as the bands of the home screen will say them,
// their French title once chosen (title_fr, as on a level), and the number of levels the plan
// gives them.
const CHAPTERS = [
  { name: "first-steps", title: "Hello, robot", title_fr: "Salut, robot", idea: "forward, turn_left, turn_right", planned: 3 },
  { name: "repeat", title: "Again and again", title_fr: "Encore et encore", idea: "repeat, blocks, indentation", planned: 3 },
  { name: "paint", title: "Colors", title_fr: "De toutes les couleurs", idea: "the brush, the eraser, the colors", planned: 2 },
  { name: "decide", title: "Look and decide", title_fr: "Regarde et décide", idea: "if, else if, else, the sensors", planned: 3 },
  { name: "combine", title: "And, or, not", title_fr: "Et, ou, non", idea: "not, and, or, the conditions combined", planned: 2 },
  { name: "loop-until", title: "Keep going", title_fr: "Jusqu'au bout", idea: "while, break", planned: 2 },
  { name: "carry", title: "Special delivery", title_fr: "Livraison spéciale", idea: "pick_up, drop, is_carrying", planned: 2 },
  { name: "remember", title: "Count and remember", title_fr: "Compte et retiens", idea: "let, variables, print, the comparisons", planned: 2 },
  // A chapter added at step 21d, named in the names round of 2026-11-29.
  { name: "calculate", title: "Do the math", title_fr: "Fais le calcul", idea: "*, /, %, the multiples, >", planned: 4 },
  { name: "functions", title: "Teach the robot", title_fr: "Une fois pour toutes", idea: "function, parameters, return", planned: 3 },
  // A chapter added at step 21d, named in the names round of 2026-11-29.
  { name: "challenges", title: "Challenges", title_fr: "Relève le défi", idea: "every idea mixed, rules for any map", planned: 3 },
];

// The chapters in the order they were drawn, the one in progress last: the page shows them the
// other way round. Challenges, the ideas kept for the end of the game, comes first, so that it
// stays at the bottom of the page while the chapters before it are drawn.
const DRAWN = ["challenges", "first-steps", "repeat", "paint", "decide", "combine", "loop-until", "carry", "remember", "calculate", "functions"];

// Each section script adds its levels, in their order: see block-card.js for their shape.
const LEVELS = [];

// One group of tabs per open decision; `fallback` is the choice shown by default. A decision made
// leaves the page, and the note Why of its card says what was chosen and when.
const VARIANTS = {};

const params = new URLSearchParams(location.search);
const chosen = Object.fromEntries(Object.entries(VARIANTS).map(([key, variant]) =>
  [key, params.get(key) in variant.options ? params.get(key) : variant.fallback]));

// The levels are numbered from the first to the last, across the chapters, as in the game.
const levelsOf = chapter => LEVELS.filter(level => level.chapter === chapter.name);
const numberOf = level => CHAPTERS.flatMap(levelsOf).indexOf(level) + 1;
// A chapter that holds a level still open, shown first on the page.
const hasOpen = name => LEVELS.some(level => level.chapter === name && level.open);

function renderTabs() {
  // A group with a single option is decided: it isn't shown, nor the bar without a group.
  const groups = Object.entries(VARIANTS).filter(([, variant]) => Object.keys(variant.options).length > 1);
  document.getElementById("tabs").hidden = groups.length === 0;
  document.getElementById("tabs").innerHTML = groups
    .map(([key, variant]) => `<div class="group"><span>${variant.label}</span>${Object.entries(variant.options).map(([value, label]) =>
      `<button type="button" data-variant="${key}" data-value="${value}" aria-pressed="${chosen[key] === value}">${label}</button>`).join("")}</div>`).join("");
}

// The overview: every chapter with its idea and its levels, those drawn linked to their card.
const overview = () => `<table class="levels-overview">
  <thead><tr><th>Chapter</th><th>Idea</th><th>Levels</th></tr></thead>
  <tbody>${CHAPTERS.map((chapter, index) => {
    const levels = levelsOf(chapter);
    const title = levels.length ? `<a href="#section-${index + 1}">${chapter.title}</a>` : chapter.title;
    const list = levels.length
      ? levels.map(level => `<a href="#level-${numberOf(level)}">${numberOf(level)}. ${level.title}</a>`).join("")
      : `<span class="is-planned">about ${chapter.planned}, to draw</span>`;
    return `<tr><td>${title}</td><td>${chapter.idea}</td><td class="levels-list">${list}</td></tr>`;
  }).join("")}</tbody>
</table>`;

function renderSheet() {
  document.getElementById("sheet").innerHTML = `
    <header class="page-header"><h1>Levels</h1><p>The levels of the game, one card per level: its maps at the start, its texts, its starting code, what it brings and a sketched solution. Each level is written in the shape of a level file, so that steps 23 and 24 copy it; each variant is solved by a test there.</p></header>
    <nav class="page-contents" aria-label="Chapters">${overview()}</nav>
    ${[...DRAWN].reverse().sort((a, b) => hasOpen(b) - hasOpen(a)).map(name => CHAPTERS.findIndex(chapter => chapter.name === name)).map(index =>
      `<section class="page-section" id="section-${index + 1}"><h2>${index + 1}. ${CHAPTERS[index].title}${titleFr(CHAPTERS[index])} <span class="chapter-idea">· ${CHAPTERS[index].idea}</span></h2>
        ${levelsOf(CHAPTERS[index]).reverse().sort((a, b) => Boolean(b.open) - Boolean(a.open)).map(level => levelCard(level, numberOf(level))).join("")}</section>`).join("")}`;
}

function render() {
  renderTabs();
  renderSheet();
  // The browser looks for the section or the card of the address before the script draws them.
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

document.getElementById("tabs").addEventListener("click", event => {
  const { variant, value } = event.target.dataset;
  if (!variant || value === undefined) return;
  chosen[variant] = value;
  // A section may add a level for one choice only, as the page loads: load it again.
  location.replace("?" + new URLSearchParams(chosen) + location.hash);
});
document.getElementById("file-warning").hidden = location.protocol !== "file:";
