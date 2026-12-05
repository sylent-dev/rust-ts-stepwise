// Section: the success panel, alone, then over the level that has just ended.

const SUCCESS_SAMPLE = { number: 18, level: "Paint a square", maps: 3, used: ["function", "parameters", "start_painting()", "yellow", "while", "front_is_clear()", "forward()", "turn_right()", "stop_painting()"], lines: 13, steps: 58, next: "19. Two squares" };

const SUCCESS_LAST = { ...SUCCESS_SAMPLE, number: 20, level: "Paint the town", used: [...SUCCESS_SAMPLE.used, "if"], next: undefined };
const LAST_PLACE = { chapter: "Functions", title: "Paint the town", number: 20 };

const successOver = (panel, place) => passedWindow({ header: { place }, maps: { shown: 3, passed: [1, 2, 3] }, state: "Ended · level done", message: "Map 3 passed. Level done!", overlay: `<div class="app-veil">${panel}</div>` });

// Open: the line of a level of one map, under the title. A level of several maps says them, and
// gives its steps on the last map; a level of one map says its title alone, or 1 map passed. Removed
// once decided, the line chosen going into block-success.js.
const successMaps = maps => maps > 1 ? ` · <span>${maps} maps passed</span>`
  : chosen.oneMap === "passed" ? " · <span>1 map passed</span>" : "";
const SUCCESS_ONE_MAP = { number: 9, level: "Red carpet", maps: 1, used: ["start_painting()", "red", "repeat", "forward()", "stop_painting()"], lines: 6, steps: 14, next: "10. Sunny square" };

const successOneMapOpen = () => `
  <h3>Open: a level of one map (the tab One map)</h3>
  <p class="motion-intro">A level of several maps says them in teal under its title, and gives its steps on the last map. A level of one map has nothing to count: <b>The title alone</b> says only its title, <b>1 map passed</b> keeps the teal of the maps that have passed. Its steps are those of its map, without <i>on the last map</i>.</p>
  <div class="page-row">
    <div class="page-slot"><span>A level of one map, Red carpet</span><div class="app-window success-board">${appSuccess(SUCCESS_ONE_MAP)}</div></div>
    <div class="page-slot"><span>A level of three maps, beside it</span><div class="app-window success-board">${appSuccess(SUCCESS_SAMPLE)}</div></div>
  </div>`;

SECTIONS.push(["Success panel", () => `
  ${successOneMapOpen()}
  <h3>Open: the vertical rhythm (the three sliders)</h3>
  <p class="motion-intro">The sliders of the page move every panel at once. <b>You used, above</b> is the space over the comment, <b>You used, under</b> the space under the last chips, before the main button: the comment's line keeps about 5 pixels of its own above its letters, so 7 above and 12 under show 12 on both sides (it was 12 and 12, showing 18 above). <b>Title to numbers</b> is the space between the title of the level and its numbers, 6 so far.</p>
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
