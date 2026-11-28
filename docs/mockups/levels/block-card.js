// The card of a level. A level is written as in its files (the level file and its messages):
//   chapter        the stable name of its chapter (CHAPTERS in page.js)
//   name           its stable name, the name of its file in web/levels/
//   title, goal, hint   its texts (the goal and the hint may hold <code> and <b>)
//   brings         what it brings: { words, commands, elements }, the words of the language and the
//                  commands of the screen (a name and its keys) that it uses first, which its
//                  column New lists, and the elements of the map that it shows first (ELEMENTS
//                  below), which its goal names and its legend marks as new
//   starting_code  the code it starts with
//   maps           up to three maps, the same task on different ground (block-map.js)
//   solution       a sketched solution, which passes every map
//   notes          what the level is for, what the learner is expected to try and meet

// The elements of the map, by the name of their drawing in world-elements/daylight/.
const ELEMENTS = {
  robot: "The robot",
  floor: "Floor",
  wall: "Wall",
  "goal-stand": "Where to stand",
  item: "Item",
  "goal-item": "Where to put an item",
};

const escape = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The column New, as the bubble of the goal will show it: the words of the language and the
// commands of the screen that the level uses first (decided on 2026-11-28).
function levelNew({ words = [], commands = [] }) {
  const rows = [
    ...words.map(word => `<span class="new-word">${escape(word)}</span>`),
    ...commands.map(([name, keys]) => `<span class="new-command">${name}<kbd>${keys}</kbd></span>`),
  ];
  return rows.length ? `<aside class="level-new"><h4>New</h4>${rows.join("")}</aside>` : "";
}

// The elements of the map that the level shows first, under its maps: the legend marks them New.
const levelNewElements = ({ elements = [] }) => elements.length
  ? `<p class="level-new-elements"><b>New on the map</b>${elements.map(element =>
    `<span class="new-element"><img src="world-elements/daylight/${element}.svg" alt="">${ELEMENTS[element]}</span>`).join("")}</p>`
  : "";

const levelCode = (label, code) => `<figure class="level-code"><figcaption>${label}</figcaption><pre>${escape(code.trim())}</pre></figure>`;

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
          <p class="level-text">${level.goal}</p>
          ${level.hint ? `<p class="level-hint"><b>Hint</b> ${level.hint}</p>` : ""}
        </div>
        ${levelNew(level.brings)}
      </div>
      <div class="level-codes">
        ${levelCode("Starting code", level.starting_code)}
        ${levelCode("A solution", level.solution)}
      </div>
    </div>
    <p class="level-notes"><b>Why</b> ${level.notes}</p>
  </article>`;
}
