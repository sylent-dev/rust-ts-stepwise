// Section: the success panel, alone, then over the level that has just ended.

const SUCCESS_SAMPLE = { number: 18, level: "Paint a square", maps: "its 3 maps passed", used: ["function", "parameters", "start_painting()", "yellow", "while", "front_is_clear()", "forward()", "turn_right()", "stop_painting()"], lines: 13, steps: 58, next: "19. Two squares" };

// Open: three levels of the game, the words that their solutions use as the core gives them, in
// the order the program first writes them. A level of one map has no maps after its title.
const USED_SAMPLES = [
  { title: "Red carpet, level 9: the brush, in a level of one map", panel: { number: 9, level: "Red carpet", used: ["start_painting()", "red", "repeat", "forward()", "stop_painting()"], lines: 6, steps: 14, next: "10. Sunny square" } },
  { title: "Garland, level 42: <code>%</code> and <code>==</code> are new", panel: { number: 42, level: "Garland", maps: "its 3 maps passed", used: ["let", "=", "while", "front_is_clear()", "forward()", "+", "if", "%", "==", "start_painting()", "blue", "else", "yellow", "stop_painting()"], lines: 9, steps: 61, next: "43. Blue dots" } },
  { title: "The longer side, level 62: the most words of the game", panel: { number: 62, level: "The longer side", maps: "its 3 maps passed", used: ["function", "let", "=", "while", "front_is_clear()", "forward()", "+", "return", "turn_left()", "parameters", "repeat", "if", ">", "else if", "==", "start_painting()", "red", "stop_painting()"], lines: 24, steps: 97, next: "63. Cinnamon roll" } },
];
const SUCCESS_LAST = { ...SUCCESS_SAMPLE, number: 20, level: "Paint the town", used: ["function", "parameters", "while", "if"], next: undefined };
const LAST_PLACE = { chapter: "Functions", title: "Paint the town", number: 20 };

const successOver = (panel, place) => passedWindow({ header: { place }, maps: { shown: 3, passed: [1, 2, 3] }, state: "Ended · level done", message: "Map 3 passed. Level done!", overlay: `<div class="app-veil">${panel}</div>` });

SECTIONS.push(["Success panel", () => `
  <h3>Open: the words under # You used (the tab You used)</h3>
  <p class="motion-intro">The core gives every word that the program uses, each once, in the order the program first writes them, in the words of the column <b>New</b>: up to 18 words, for <i>The longer side</i>. <b>Every word</b> lists them all, the robot's words too. <b>Without the robot's words</b> leaves out its built-in functions and its colors: the keywords, the signs and <code>parameters</code> stay. <b>Keywords alone</b> keeps the keywords and <code>parameters</code>, as the first drawing of this panel did (<code>function</code>, <code>parameters</code>, <code>while</code>). A program left without a word has no <i># You used</i>: the three levels of <i>Hello, robot</i>, under the last two tabs.</p>
  <div class="page-row">${USED_SAMPLES.map(({ title, panel }) =>
    `<div class="page-slot"><span>${title}</span><div class="app-window success-board">${appSuccess(panel)}</div></div>`).join("")}</div>
  <h3>The panel over the level</h3>
  <button type="button" class="page-replay" onclick="replaySuccess()">Replay the appearance</button>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the level done: Enter for the next level, Escape to stay</span>${successOver(appSuccess(SUCCESS_SAMPLE))}</div>
    <div class="page-slot"><span>1280 × 720, the last level of the game: no next level</span>${successOver(appSuccess(SUCCESS_LAST), LAST_PLACE)}</div>
  </div>
  <h3>The panel alone</h3>
  <div class="app-window success-board">${appSuccess(SUCCESS_SAMPLE)}</div>`]);
