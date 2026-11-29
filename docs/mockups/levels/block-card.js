// The card of a level. A level is written as in its files (the level file and its messages):
//   chapter        the stable name of its chapter (CHAPTERS in page.js)
//   name           its stable name, the name of its file in web/levels/
//   title, goal, hint   its texts (the goal and the hint may hold <code> and <b>)
//   brings         what it brings: { words, commands, elements }, the words of the language and the
//                  commands of the screen (a name and its keys, when it has some) that it uses first, which its
//                  column New lists, and the elements of the map that it shows first (the keys
//                  of LEGEND_ELEMENTS in interface/block-legend.js), which its goal names and
//                  its legend marks as new
//   starting_code  the code it starts with
//   locked         the lines of the starting code that the learner can neither erase nor change,
//                  numbered from 1, a padlock beside each (decided on 2026-11-29)
//   maps           up to three maps, the same task on different ground (block-map.js)
//   solution       a sketched solution, which passes every map
//   notes          what the level is for, what the learner is expected to try and meet

const escape = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The column New, as the bubble of the goal will show it: the words of the language and the
// commands of the screen that the level uses first (decided on 2026-11-28).
function levelNew({ words = [], commands = [] }) {
  const rows = [
    ...words.map(word => `<span class="new-word">${escape(word)}</span>`),
    ...commands.map(([name, keys]) => `<span class="new-command">${name}${keys ? `<kbd>${keys}</kbd>` : ""}</span>`),
  ];
  return rows.length ? `<aside class="level-new"><h4>New</h4>${rows.join("")}</aside>` : "";
}

// The elements of the map that the level shows first, under its maps, with the name and the
// drawing of the legend, which marks them New.
const levelNewElements = ({ elements = [] }) => elements.length
  ? `<div class="level-new-elements"><b>New on the map</b>${elements.map(key => {
    const [name, , cell] = LEGEND_ELEMENTS[key];
    return `<div class="new-element">${appCell(cell, 22)}${name}</div>`;
  }).join("")}</div>`
  : "";

// A code, its locked lines marked with a padlock in the margin.
const levelCode = (label, code, locked = []) => `<figure class="level-code"><figcaption>${label}</figcaption><pre>${code.trim().split("\n")
  .map((line, index) => locked.includes(index + 1) ? `<span class="is-locked" title="Locked">${escape(line)}</span>` : escape(line)).join("\n")}</pre></figure>`;

// A sign alone in a goal or a hint, three ways to show it (the tabs of the page): the font of the
// code alone, between straight quotes as in the console, or every piece of code on a chip.
const SIGN_ALONE = /<code>((?:&lt;|&gt;|&amp;|[^\w<&])+)<\/code>/g;
function markCode(html) {
  if (chosen.signs === "quotes") return html.replace(SIGN_ALONE, "<code>'$1'</code>");
  if (chosen.signs === "chip") return html.replaceAll("<code>", '<code class="is-chip">');
  return html;
}

function levelCard(level, number) {
  const maps = level.maps.map((map, index) => `<figure class="level-map">
      ${level.maps.length > 1 ? `<figcaption>Map ${index + 1}</figcaption>` : ""}
      ${levelMap(map)}
      ${levelMapNotes(map).map(note => `<p class="level-map-note">${note}</p>`).join("")}
    </figure>`).join("");
  return `<article class="level-card" id="level-${number}">
    <header class="level-head">
      <span class="level-number">${number}</span>
      <h3>${level.title}</h3>
      <code class="level-name">${level.name}</code>
    </header>
    <div class="level-body">
      <div class="level-maps">${maps}${levelNewElements(level.brings)}</div>
      <div class="level-goal">
        <div class="level-says">
          <p class="level-text">${markCode(level.goal)}</p>
          ${level.hint ? `<p class="level-hint"><b>Hint</b> ${markCode(level.hint)}</p>` : ""}
        </div>
        ${levelNew(level.brings)}
      </div>
      <div class="level-codes">
        ${levelCode("Starting code", level.starting_code, level.locked)}
        ${levelCode("A solution", level.solution)}
      </div>
    </div>
    <p class="level-notes"><b>Why</b> ${level.notes}</p>
  </article>`;
}
