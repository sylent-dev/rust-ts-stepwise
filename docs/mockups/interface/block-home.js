// The home screen: the path through the levels, laid out from their list, and the level chosen.

// [title, number of maps] of each level; the titles are samples until the levels are designed.
const HOME_CHAPTERS = [
  { name: "First steps", idea: "forward(), turn_left(), turn_right()", levels: [["Hello, robot", 1], ["Around the wall", 1], ["The long way", 1]] },
  { name: "Repeat", idea: "repeat and its block", levels: [["Again and again", 1], ["The corridor", 2], ["Stairs", 2]] },
  { name: "Paint", idea: "the brush and the eraser", levels: [["First stroke", 1], ["The eraser", 2]] },
  { name: "Decide", idea: "if, else if, else, the sensors", levels: [["Look ahead", 2], ["Left or right", 3], ["The fork", 2]] },
  { name: "Loop until", idea: "while, not, break", levels: [["Until the wall", 2], ["Spiral", 1]] },
  { name: "Carry", idea: "pick_up(), drop()", levels: [["Pick it up", 2], ["Delivery", 3]] },
  { name: "Remember", idea: "let, print", levels: [["Count the steps", 2], ["Keep the score", 2]] },
  { name: "Functions", idea: "function, parameters, return", levels: [["Paint a square", 3], ["Two squares", 3], ["Paint the town", 2]] },
];

// Four more chapters, to see the path once it no longer fits.
const HOME_MORE = [...HOME_CHAPTERS, ...["Go further", "Long roads", "Big maps", "Grand tour"].map(name => (
  { name, idea: "a chapter added later", levels: [["First of them", 1], ["Second of them", 2], ["Third of them", 1]] }))];

// The levels of the game, as web/levels/ holds them on 2026-12-06: the title of each chapter, its idea, and
// [title, number of maps] of each level.
const HOME_GAME = [
  { name: "Hello, robot", idea: "`forward()`, `turn_left()`, `turn_right()`", levels: [["First steps", 1], ["Around the corner", 1], ["Mixed-up lines", 1]] },
  { name: "Again and again", idea: "`repeat`, the blocks, the indentation", levels: [["A long way", 1], ["Step by step", 1], ["Bug hunt", 1], ["Big waves", 1], ["Small waves", 1]] },
  { name: "Colors", idea: "the brush, the eraser, the colors", levels: [["Red carpet", 1], ["Sunny square", 1], ["Oops, wrong row", 1]] },
  { name: "Look and decide", idea: "`if`, `else if`, `else`, the sensors", levels: [["Where is the wall?", 3], ["Always left", 3], ["On the red line", 3], ["No red left", 3]] },
  { name: "And, or, not", idea: "`not`, `and`, `or`, the conditions combined", levels: [["Blue doors", 3], ["Street lights", 3], ["Two colors, one path", 3]] },
  { name: "Keep going", idea: "`while`, `break`", levels: [["Corner to corner", 3], ["Blue frame", 3], ["Wave after wave", 3], ["Stop at blue", 3], ["No red left, again", 3], ["To the top", 3]] },
  { name: "Special delivery", idea: "`pick_up()`, `drop()`, `item_here()`, `is_carrying()`", levels: [["First delivery", 3], ["Which side?", 3], ["Fetch!", 3], ["Take the red path", 3], ["Empty or full?", 3], ["Everything in its place", 3]] },
  { name: "Count and remember", idea: "`let`, the variables, `print()`, the comparisons", levels: [["As high as far", 3], ["Tell me how far", 3], ["Copy and paste", 3], ["Just as far", 3], ["Door number three", 3], ["Off by one", 3], ["Bigger and bigger", 3]] },
  { name: "Do the math", idea: "`*`, `/`, `%`, the multiples, `>`", levels: [["Halfway", 3], ["Twice as high", 3], ["Right in the middle", 3], ["Square meters", 3], ["Garland", 3], ["Blue dots", 3], ["Red and yellow dots", 3], ["Odd or even", 3], ["The vote", 3], ["Fizz buzz", 3]] },
  { name: "Teach the robot", idea: "`function`, the parameters, `return`", levels: [["Two sunny squares", 1], ["The four corners", 3, "The program is written, its lines locked: it walks around the room and calls `corner()` in each corner. Write the function above it, so that each call paints a small blue square of side two in its corner. The room is never the same size."], ["Over the hill", 1], ["Delivery day", 3], ["Parameterized upgrade", 1], ["Small, medium, large", 1], ["The flag", 1], ["Is it a door?", 3], ["Is it even?", 3], ["Measuring tape", 3], ["The lost count", 3], ["Your own flag", 3], ["Where am I?", 3]] },
  { name: "Challenges", idea: "every idea mixed, in rules for any map", levels: [["Follow the signs", 3], ["The longer side", 3], ["Cinnamon roll", 3], ["Keep the rhythm", 3], ["Dashed line", 3], ["New record!", 3], ["The snail", 3], ["Escape the maze", 3]] },
];

const HOME_TO_PLAY = 18;
const HOME_MAPS_PASSED = 1;
// The progress of the window being drawn: the last level done, and the last level open, a code opening
// every level up to its own without marking them done.
let homeDone = HOME_TO_PLAY - 1;
let homeOpen = HOME_TO_PLAY;
// The level to play whose first maps have passed.
let homePartial = HOME_TO_PLAY;
const homeStatus = number => number <= homeDone ? "done" : number <= homeOpen ? "play" : "locked";

// The rows of the path: stones 105 apart, 24 more between two chapters, in rows from 100 to 800 pixels:
// seven stones at most. The path turns at the ends of the rows only: a chapter that doesn't fit in the room
// left on its row starts the next row, the path running on to the end of its row and turning there.
const HOME_STEP = 105;
const HOME_CHAPTER_GAP = 24;
const HOME_ROW = 130;
const HOME_RANGE = [100, 800];
const HOME_FIRST_ROW = 98;

// Still open: the way to lay out a chapter longer than a row, as the chapters of 10 and 13 levels of the
// game (page.js, `homePath`). `block`: a chapter that fits in a row never goes around a turn; a longer one
// starts a row and has rows of its own, in one tall band. `ribbon`: every chapter fills the rows as they
// come, and the band of a chapter cut by a turn bends around it. `close`: the stones 58 pixels apart, so
// that the longest chapter fits in a row, and no chapter goes around a turn.
const HOME_CLOSE_STEP = 58;
const homePathLayout = () => typeof chosen === "undefined" ? "block" : chosen.homePath;

// The end of the rows where the path turns after a stone, on the side its row goes.
const homeTurnAt = stone => stone.direction > 0 ? HOME_RANGE[1] : HOME_RANGE[0];

// The band of a chapter: its rectangle, from its stones and the turns it holds, 52 pixels past its stones,
// 29 when they are closer, so that two bands keep some room between them.
const homeMargin = () => homePathLayout() === "close" ? 29 : 52;
const homeBand = (stones, extra = {}, xs = []) => ({
  left: Math.min(...stones.map(stone => stone.x), ...xs) - homeMargin(),
  right: Math.max(...stones.map(stone => stone.x), ...xs) + homeMargin(),
  top: Math.min(...stones.map(stone => stone.y)) - 82,
  bottom: Math.max(...stones.map(stone => stone.y)) + 30,
  ...extra,
});

function homeLayout(chapters) {
  const layout = homePathLayout();
  const step = layout === "close" ? HOME_CLOSE_STEP : HOME_STEP;
  const [left, right] = HOME_RANGE;
  const stones = [];
  const bands = [];
  let [x, y, direction, number, empty, alone] = [left, HOME_FIRST_ROW, 1, 0, true, false];
  // The room from the last stone to the end of its row, and the next row, which starts at the end where the path turns.
  const room = () => direction > 0 ? right - x : x - left;
  const turn = () => { y += HOME_ROW; direction = -direction; x = direction > 0 ? left : right; empty = true; };
  chapters.forEach((chapter, index) => {
    const span = (chapter.levels.length - 1) * step;
    const longer = span > right - left;
    if (!empty) {
      const gap = step + HOME_CHAPTER_GAP;
      const fits = room() >= gap && (layout === "ribbon" || room() >= gap + span);
      if (fits && !alone && !(layout === "block" && longer)) x += direction * gap;
      else turn();
    }
    alone = layout === "block" && longer;
    const own = [];
    chapter.levels.forEach(([title, maps, goal], place) => {
      if (place > 0) {
        if (room() >= step) x += direction * step;
        else turn();
      }
      number += 1;
      empty = false;
      const stone = { number, title, maps, goal, x, y, chapter: index, direction };
      stones.push(stone);
      own.push(stone);
    });
    const rows = [...new Set(own.map(stone => stone.y))];
    if (layout !== "ribbon" || rows.length === 1) {
      bands.push(homeBand(own, { chapter, number: index + 1 }, rows.length > 1 ? own.filter(stone => stone.y !== rows.at(-1)).map(homeTurnAt) : []));
      return;
    }
    // A ribbon: a piece per row, the name on the first, joined at each turn by the room between them.
    rows.forEach((row, place) => {
      const piece = own.filter(stone => stone.y === row);
      const last = piece.at(-1);
      const into = place < rows.length - 1;
      const band = homeBand(piece, { chapter, number: index + 1, piece: place, corners: [] }, into ? [homeTurnAt(last)] : []);
      const side = stone => stone.direction > 0 ? "right" : "left";
      if (place > 0) band.corners.push(`top-${side(own.findLast(stone => stone.y === rows[place - 1]))}`);
      if (into) {
        band.corners.push(`bottom-${side(last)}`);
        bands.push({ joint: true, left: homeTurnAt(last) - 52, right: homeTurnAt(last) + 52, top: band.bottom, bottom: band.bottom + HOME_ROW - 112 });
      }
      bands.push(band);
    });
  });
  return { stones, bands, height: y + 46 };
}

// The stretch of the path from a stone to the next: a line, or on to the end of the row, a half-turn, and
// back to the first stone of the next row, which stands at that end.
const homePiece = (from, to) => from.y === to.y ? `L${to.x} ${to.y}` : `L${homeTurnAt(from)} ${from.y}A${HOME_ROW / 2} ${HOME_ROW / 2} 0 0 ${from.direction > 0 ? 1 : 0} ${homeTurnAt(from)} ${to.y}L${to.x} ${to.y}`;
const homeStretch = stones => stones.length < 2 ? "" : `M${stones[0].x} ${stones[0].y}${stones.slice(1).map((stone, index) => homePiece(stones[index], stone)).join("")}`;

// One small square per map, astride the bottom of the stone.
const homeSquares = ({ number, maps }) => `<span class="home-squares">${Array.from({ length: maps }, (_, index) => {
  const status = homeStatus(number);
  const passed = status === "done" || (number === homePartial && status === "play" && index < HOME_MAPS_PASSED);
  return `<i class="${passed ? "is-passed" : status === "locked" ? "is-locked" : ""}"></i>`;
}).join("")}</span>`;

const homeStone = (stone, chosen, tip) => `<button type="button" class="home-stone is-${homeStatus(stone.number)} ${stone.number === tip ? "is-tip" : ""} ${stone.x > 640 ? "is-tip-left" : ""}" style="left:${stone.x}px;top:${stone.y}px" data-level="${stone.number}" aria-pressed="${stone.number === chosen}"><span class="home-disc"><span class="home-number">${stone.number}</span></span>${homeSquares(stone)}<span class="home-tip">${stone.number}. ${stone.title}</span></button>`;

const homeRobotPlace = stone => `left:${stone.x}px;top:${stone.y - 22}px`;

// The three scenes of the panel, the cells a little smaller than on the level screen.
const HOME_CELL = 32;
const homeFloor = (walls = []) => Array.from({ length: 7 }, (_, y) => Array.from({ length: 10 }, (_, x) => walls.includes(`${x},${y}`) ? "#" : ".").join(""));

// The spiral of the learner, from the center of the map to its border.
function homeSpiralCells() {
  const cells = ["4,3"];
  let [x, y] = [4, 3];
  for (const [dx, dy, length] of [[1, 0, 1], [0, -1, 1], [-1, 0, 2], [0, 1, 2], [1, 0, 3], [0, -1, 3], [-1, 0, 4], [0, 1, 4], [1, 0, 5], [0, -1, 5]]) {
    for (let step = 0; step < length; step += 1) { x += dx; y += dy; cells.push(`${x},${y}`); }
  }
  return cells;
}

// The ground of each map of a level, the same task on different ground: `shift` moves the square of the
// goal, `spiral` holds the walls around the drawing of a level done.
const HOME_MAPS = [
  { shift: [0, 0], walls: SAMPLE_WALLS, spiral: [] },
  { shift: [2, 1], walls: ["0,0", "1,0", "0,1", "9,0", "9,1"], spiral: ["0,2", "0,3", "1,2", "1,3"] },
  { shift: [-1, 1], walls: ["6,0", "6,1", "8,2", "8,3", "8,4", "7,6"], spiral: ["8,4", "9,4", "8,5", "9,5", "0,6", "1,6"] },
];

function homeSquareMap(map) {
  const { shift: [dx, dy], walls } = HOME_MAPS[map];
  const cells = SAMPLE_SQUARE.map(cell => cell.split(",").map(Number)).map(([x, y]) => `${x + dx},${y + dy}`);
  const marks = {};
  cells.forEach((cell, index) => { marks[cell] = { goalPaint: "red", goalAround: squareGoalSides(index) }; });
  marks[cells[0]].robot = "east";
  return appRowsWorld(homeFloor(walls), marks, HOME_CELL);
}

function homeSpiral(map) {
  const cells = homeSpiralCells();
  const rows = homeFloor(HOME_MAPS[map].spiral).map((row, y) => [...row].map((char, x) => cells.includes(`${x},${y}`) ? "b" : char).join(""));
  return appRowsWorld(rows, { [cells.at(-1)]: { robot: "north" } }, HOME_CELL, pathLinks(...cells));
}

// The ring of a square of side 3 cells, from its top left corner.
const homeRing = (left, top) => [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]].map(([x, y]) => `${left + x},${top + y}`);

function homeTwoSquares() {
  const marks = { "4,5": { robot: "east" } };
  for (const cell of homeRing(1, 1)) marks[cell] = { goalPaint: "red" };
  for (const cell of homeRing(6, 2)) marks[cell] = { goalPaint: "blue" };
  return appRowsWorld(homeFloor(["5,0", "5,1", "9,6"]), marks, HOME_CELL);
}

// Eyelids over the eyes of the robot, to blink while it waits (block-home.css).
const HOME_EYELIDS = '<svg class="home-eyelids" viewBox="0 0 64 64" aria-hidden="true"><rect x="22" y="20" width="20" height="7" fill="#222935"/></svg>';

const HOME_SCENES = {
  play: map => homeSquareMap(map).replace(/(robot\.svg" alt="">)/, `$1${HOME_EYELIDS}`),
  done: homeSpiral,
  locked: homeTwoSquares,
};

const HOME_GOALS = {
  play: "Paint a red square of side 3, starting where the robot stands. Write one side as a function, then call it four times.",
  done: "Paint a spiral from the center of the map to its border, with a while loop.",
};

// The map shown when a level is chosen: the first one of a level done, the first not passed of the level to play.
const homeFirstMap = ({ number, maps }) => number === homePartial && homeStatus(number) === "play" ? Math.min(HOME_MAPS_PASSED, maps - 1) : 0;

// A tile is a button only when there is a map to choose: more than one, in a level open.
const homeMapChips = ({ number, maps }, shown) => `<div class="home-maps">${Array.from({ length: maps }, (_, index) => {
  const status = homeStatus(number);
  const passed = status === "done" || (number === homePartial && status === "play" && index < HOME_MAPS_PASSED);
  const state = passed ? "is-passed" : status === "locked" ? "is-locked" : "";
  if (status === "locked" || maps === 1) return `<span class="home-map ${state} ${status === "locked" ? "" : "is-shown"}">Map ${index + 1}</span>`;
  return `<button type="button" class="home-map ${state} ${index === shown ? "is-shown" : ""}" data-map="${index}" aria-pressed="${index === shown}">Map ${index + 1}</button>`;
}).join("")}</div>`;

// The field of a code is empty (or being typed), wrong or right; the code of the samples is GREEN-OWL.
const HOME_GOOD_CODE = "GREEN-OWL";
const homeCodeNote = (state, stone) => ({
  empty: ["", "A code unlocks its level and every level before it."],
  wrong: ["home-code-error", "No level has this code. Check its two words."],
  right: ["home-code-ok", `Right code: it unlocks ${stone.number}. ${stone.title}.`],
}[state]);

function homeCode(state, stone) {
  const [noteClass, note] = homeCodeNote(state, stone);
  return `<div class="home-code ${state === "right" ? "is-right" : ""}">
  <label for="home-code-field">Have a code?</label>
  <div class="home-code-row"><input class="${state === "wrong" ? "is-wrong" : ""}" spellcheck="false" autocomplete="off" placeholder="${HOME_GOOD_CODE}" value="${{ empty: "", wrong: "BLUE-OWL", right: HOME_GOOD_CODE }[state]}"><button type="button" class="app-chip home-unlock"><span>Unlock</span></button></div>
  <p class="${noteClass}">${note}</p>
</div>`;
}

const homePlay = () => '<button type="button" class="goal-go home-play"><span>Play</span></button>';
const HOME_BUTTONS = {
  play: homePlay,
  done: homePlay,
  locked: () => '<button type="button" class="home-go is-locked" disabled>Locked</button>',
};

function homePanel(chapters, stone, code, map = homeFirstMap(stone)) {
  const status = homeStatus(stone.number);
  const toPlay = homeLayout(chapters).stones[homeOpen - 1];
  const text = status === "locked" ? `Finish ${toPlay.number}. ${toPlay.title} to unlock this level.` : stone.goal ? homeMarks(stone.goal) : HOME_GOALS[status];
  return `<aside class="home-panel">
    <p class="home-chapter">${stone.chapter + 1}. ${chapters[stone.chapter].name}</p>
    <h3>${stone.number}. ${stone.title}</h3>
    <div class="home-scene is-${status}">${HOME_SCENES[status](map)}</div>
    <p class="home-goal">${text}</p>
    ${status === "locked" ? homeCode(code, stone) : ""}
    <div class="home-bottom">${homeMapChips(stone, map)}${HOME_BUTTONS[status]()}</div>
  </aside>`;
}

// A band: its name and its idea on its first piece; a joint fills the room between two pieces of a ribbon.
const homeMarks = text => text.replace(/`([^`]+)`/g, '<code class="text-code">$1</code>');
const homeBandHtml = ({ left, right, top, bottom, chapter, number, piece = 0, corners = [], joint = false }) => {
  const place = `left:${left}px;top:${top}px;width:${right - left}px;height:${bottom - top}px;${corners.map(corner => `border-${corner}-radius:0;`).join("")}`;
  if (joint) return `<div class="home-band is-joint" style="${place}"></div>`;
  return `<div class="home-band" style="${place}">${piece === 0 ? `<b>${number}. ${chapter.name}</b><span>${homeMarks(chapter.idea)}</span>` : ""}</div>`;
};

// `chosen` is the level shown on the right, `tip` a stone hovered, `long` the path with more levels
// than fit, `game` the 68 levels of the game, `partial` the level to play whose first map has passed, `code` the state of the field of a code, `size` the window in pixels, `done` the last level
// done and `open` the last level open. `banner` goes under the header, `overlay` over the screen, and
// `settings` marks the link of the settings as open.
function homeWindow({ chosen: level = HOME_TO_PLAY, tip, long = false, game = false, partial = HOME_TO_PLAY, code = "empty", size = [1280, 720], done = HOME_TO_PLAY - 1, open = HOME_TO_PLAY, banner = "", overlay = "", settings = false } = {}) {
  homeDone = done;
  homeOpen = open;
  homePartial = partial;
  const chapters = homeChapters({ long, game });
  const { stones, bands, height } = homeLayout(chapters);
  const shown = stones[level - 1];
  return `<div class="app-window home-window" data-done="${done}" data-open="${open}" data-partial="${partial}" ${long ? "data-long" : ""} ${game ? "data-game" : ""} style="width:${size[0]}px;height:${size[1]}px">
    <header class="app-header">
      <a class="home-name" title="Title screen">${appWordmark(21)}</a>
      <span class="home-count">${done} of ${stones.length} levels done</span>
      <nav class="home-links">${["Sandbox", "Manual", "Settings"].map(item => `<button type="button" class="app-menu ${settings && item === "Settings" ? "is-open" : ""}">${item}</button>`).join("")}</nav>
      <div class="app-progress"><i style="width:${(100 * done / stones.length).toFixed(1)}%"></i></div>
    </header>
    ${banner}
    <div class="home-stage"><div class="home-center">
      <div class="home-scroll"><div class="home-path" style="height:${height}px">
        ${bands.map(homeBandHtml).join("")}
        <svg class="home-line" aria-hidden="true">
          <path class="is-ghost" d="${homeStretch(stones.slice(open - 1))}"/>
          <path d="${homeStretch(stones.slice(0, open))}"/>
        </svg>
        ${stones.map(stone => homeStone(stone, level, tip)).join("")}
        <img class="home-robot" src="world-elements/daylight/robot.svg" alt="" style="${homeRobotPlace(shown)}">
      </div></div>
      ${homePanel(chapters, shown, code)}
    </div></div>
    ${overlay}
  </div>`;
}

// The windows don't share their progress: a click takes back the one of its window before drawing.
const homeChapters = ({ long, game }) => long ? HOME_MORE : game ? HOME_GAME : HOME_CHAPTERS;
function homeScreenChapters(screen) {
  homeDone = Number(screen.dataset.done);
  homeOpen = Number(screen.dataset.open);
  homePartial = Number(screen.dataset.partial);
  return homeChapters({ long: "long" in screen.dataset, game: "game" in screen.dataset });
}

// The field of a code: the button lights up as soon as the code is right, whatever its case. A wrong code
// shows only on Unlock or Enter, so that a code still being typed is never blamed.
const homeScreenStone = screen => homeLayout(homeScreenChapters(screen)).stones[Number(screen.querySelector('.home-stone[aria-pressed="true"]').dataset.level) - 1];
const homeCodeIsRight = box => box.querySelector("input").value.trim().toUpperCase() === HOME_GOOD_CODE;

function homeShowCode(box, state) {
  const [noteClass, note] = homeCodeNote(state, homeScreenStone(box.closest(".home-window")));
  box.classList.toggle("is-right", state === "right");
  box.querySelector("input").classList.toggle("is-wrong", state === "wrong");
  box.querySelector("p").className = noteClass;
  box.querySelector("p").textContent = note;
}

// A right code redraws the window: the level is open, and in the samples the code is the one of the level chosen.
function homeTryCode(box) {
  if (!homeCodeIsRight(box)) { homeShowCode(box, "wrong"); return; }
  const screen = box.closest(".home-window");
  const stone = homeScreenStone(screen);
  screen.outerHTML = homeWindow({ chosen: stone.number, done: Number(screen.dataset.done), open: Math.max(stone.number, Number(screen.dataset.open)), partial: Number(screen.dataset.partial), long: "long" in screen.dataset, game: "game" in screen.dataset, size: [parseInt(screen.style.width, 10), parseInt(screen.style.height, 10)] });
}

document.addEventListener("input", event => {
  const box = event.target.closest?.(".home-window .home-code");
  if (box) homeShowCode(box, homeCodeIsRight(box) ? "right" : "empty");
});
document.addEventListener("click", event => {
  const button = event.target.closest?.(".home-window .home-unlock");
  if (button) homeTryCode(button.closest(".home-code"));
});
document.addEventListener("keydown", event => {
  if (event.key === "Enter" && event.target.closest?.(".home-window .home-code input")) homeTryCode(event.target.closest(".home-code"));
});

// A click on a map tile shows that map in the panel; Play would open the level on it.
document.addEventListener("click", event => {
  const tile = event.target.closest?.(".home-map[data-map]");
  const screen = tile?.closest(".home-window");
  if (!screen) return;
  const chapters = homeScreenChapters(screen);
  const level = screen.querySelector('.home-stone[aria-pressed="true"]').dataset.level;
  screen.querySelector(".home-panel").outerHTML = homePanel(chapters, homeLayout(chapters).stones[Number(level) - 1], "empty", Number(tile.dataset.map));
});

// A click on a stone chooses its level: the robot goes there and the panel shows it; only Play opens it.
document.addEventListener("click", event => {
  const clicked = event.target.closest?.(".home-stone");
  if (!clicked) return;
  const screen = clicked.closest(".home-window");
  if (!screen) return;
  const chapters = homeScreenChapters(screen);
  const stone = homeLayout(chapters).stones[Number(clicked.dataset.level) - 1];
  screen.querySelectorAll(".home-stone").forEach(other => other.setAttribute("aria-pressed", other === clicked));
  screen.querySelector(".home-robot").style.cssText = homeRobotPlace(stone);
  screen.querySelector(".home-panel").outerHTML = homePanel(chapters, stone, "empty");
});

// The path opens scrolled to the level chosen, in the middle of its height when it doesn't fit.
new MutationObserver(() => document.querySelectorAll(".home-scroll:not([data-placed])").forEach(scroll => {
  scroll.dataset.placed = "";
  const robot = scroll.querySelector(".home-robot");
  scroll.scrollTop = robot.offsetTop - scroll.clientHeight / 2 + 20;
})).observe(document.getElementById("sheet"), { childList: true, subtree: true });
