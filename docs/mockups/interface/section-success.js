// Section: the success panel, alone, then over the level that has just ended.

const SUCCESS_SAMPLE = { number: 18, level: "Paint a square", maps: 3, used: ["function", "parameters", "start_painting()", "yellow", "while", "front_is_clear()", "forward()", "turn_right()", "stop_painting()"], lines: 13, steps: 58, next: "19. Two squares" };

const SUCCESS_LAST = { ...SUCCESS_SAMPLE, number: 20, level: "Paint the town", used: [...SUCCESS_SAMPLE.used, "if"], next: undefined };
const LAST_PLACE = { chapter: "Functions", title: "Paint the town", number: 20 };

const successOver = (panel, place) => passedWindow({ header: { place }, maps: { shown: 3, passed: [1, 2, 3] }, state: "Ended · level done", message: "Map 3 passed. Level done!", overlay: `<div class="app-veil">${panel}</div>` });

const SUCCESS_ONE_MAP = { number: 9, level: "Red carpet", maps: 1, used: ["start_painting()", "red", "repeat", "forward()", "stop_painting()"], lines: 6, steps: 14, next: "10. Sunny square" };

SECTIONS.push(["Success panel", () => `
  <h3>Open: the corners of the panel (the slider Success panel corners)</h3>
  <p class="motion-intro">A light radius on the four corners of the panel, which the slider <b>Success panel corners</b> at the top of the page tunes on every panel of this section at once; the stroke of the robot and the two buttons along the bottom follow the corners. The other panels of the interface (the settings, the shortcuts, a confirmation) keep their square corners.</p>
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
    <div class="page-slot"><span>A level of one map: its title alone, its steps without on the last map</span><div class="app-window success-board">${appSuccess(SUCCESS_ONE_MAP)}</div></div>
  </div>`]);
