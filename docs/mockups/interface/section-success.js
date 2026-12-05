// Section: the success panel, alone, then over the level that has just ended.

const SUCCESS_SAMPLE = { number: 18, level: "Paint a square", maps: "its 3 maps passed", used: ["function", "parameters", "start_painting()", "yellow", "while", "front_is_clear()", "forward()", "turn_right()", "stop_painting()"], lines: 13, steps: 58, next: "19. Two squares" };

const SUCCESS_LAST = { ...SUCCESS_SAMPLE, number: 20, level: "Paint the town", used: [...SUCCESS_SAMPLE.used, "if"], next: undefined };
const LAST_PLACE = { chapter: "Functions", title: "Paint the town", number: 20 };

const successOver = (panel, place) => passedWindow({ header: { place }, maps: { shown: 3, passed: [1, 2, 3] }, state: "Ended · level done", message: "Map 3 passed. Level done!", overlay: `<div class="app-veil">${panel}</div>` });

SECTIONS.push(["Success panel", () => `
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
