// Section: the success panel, alone, then over the level that has just ended.

const SUCCESS_SAMPLE = { number: 18, level: "Paint a square", maps: 3, used: ["function", "parameters", "start_painting()", "yellow", "while", "front_is_clear()", "forward()", "turn_right()", "stop_painting()"], lines: 13, steps: 58, next: "19. Two squares" };

const SUCCESS_LAST = { ...SUCCESS_SAMPLE, number: 20, level: "Paint the town", used: [...SUCCESS_SAMPLE.used, "if"], next: undefined };
const LAST_PLACE = { chapter: "Functions", title: "Paint the town", number: 20 };

const successOver = (panel, place) => passedWindow({ header: { place }, maps: { shown: 3, passed: [1, 2, 3] }, state: "Ended · level done", message: "Map 3 passed. Level done!", overlay: `<div class="app-veil">${panel}</div>` });

// Open: the line of a level of one map, under the title. A level of several maps says them, and
// gives its steps on the last map; a level of one map says its title alone, or its map. Removed
// once decided, the line chosen going into block-success.js.
const successMaps = maps => maps > 1 ? ` · <span>its ${maps} maps passed</span>`
  : chosen.oneMap === "passed" ? " · <span>its map passed</span>" : "";
const SUCCESS_ONE_MAP = { number: 9, level: "Red carpet", maps: 1, used: ["start_painting()", "red", "repeat", "forward()", "stop_painting()"], lines: 6, steps: 14, next: "10. Sunny square" };

const successOneMapOpen = () => `
  <h3>Open: a level of one map (the tab One map)</h3>
  <p class="motion-intro">A level of several maps says them in teal under its title, and gives its steps on the last map. A level of one map has nothing to count: <b>The title alone</b> says only its title, <b>Its map passed</b> keeps the teal of the maps that have passed. Its steps are those of its map, without <i>on the last map</i>.</p>
  <div class="page-row">
    <div class="page-slot"><span>A level of one map, Red carpet</span><div class="app-window success-board">${appSuccess(SUCCESS_ONE_MAP)}</div></div>
    <div class="page-slot"><span>A level of three maps, beside it</span><div class="app-window success-board">${appSuccess(SUCCESS_SAMPLE)}</div></div>
  </div>`;

SECTIONS.push(["Success panel", () => `
  ${successOneMapOpen()}
  <h3>The panel over the level</h3>
  <button type="button" class="page-replay" onclick="replaySuccess()">Replay the appearance</button>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the level done: Enter for the next level, Escape to stay</span>${successOver(appSuccess(SUCCESS_SAMPLE))}</div>
    <div class="page-slot"><span>1280 × 720, the last level of the game: no next level</span>${successOver(appSuccess(SUCCESS_LAST), LAST_PLACE)}</div>
  </div>
  <h3>The panel alone</h3>
  <div class="page-row">
    <div class="page-slot"><span>At rest</span><div class="app-window success-board">${appSuccess(SUCCESS_SAMPLE)}</div></div>
    <div class="page-slot"><span>All levels under the pointer, in the soft amber, as Stay on this level</span><div class="app-window success-board">${appSuccess({ ...SUCCESS_SAMPLE, hovered: "levels" })}</div></div>
  </div>`]);
