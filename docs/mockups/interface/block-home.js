// The home screen: the path through the levels, laid out from their list, and the level chosen.

// [title, number of maps] of each level; the titles are samples until the levels are designed.
const HOME_CHAPTERS = [
  { name: "First steps", levels: [["Hello, robot", 1], ["Around the wall", 1], ["The long way", 1]] },
  { name: "Repeat", levels: [["Again and again", 1], ["The corridor", 2], ["Stairs", 2]] },
  { name: "Paint", levels: [["First stroke", 1], ["The eraser", 2]] },
  { name: "Decide", levels: [["Look ahead", 2], ["Left or right", 3], ["The fork", 2]] },
  { name: "Loop until", levels: [["Until the wall", 2], ["Spiral", 1]] },
  { name: "Carry", levels: [["Pick it up", 2], ["Delivery", 3]] },
  { name: "Remember", levels: [["Count the steps", 2], ["Keep the score", 2]] },
  { name: "Functions", levels: [["Paint a square", 3], ["Two squares", 3], ["Paint the town", 2]] },
];

// Four more chapters, to see the path once it no longer fits.
const HOME_MORE = [...HOME_CHAPTERS, ...["Go further", "Long roads", "Big maps", "Grand tour"].map(name => (
  { name, levels: [["First of them", 1], ["Second of them", 2], ["Third of them", 1]] }))];

const HOME_TO_PLAY = 18;
const HOME_MAPS_PASSED = 1;
// The progress of the window being drawn: the last level done, and the last level open, a code opening
// every level up to its own without marking them done.
let homeDone = HOME_TO_PLAY - 1;
let homeOpen = HOME_TO_PLAY;
// The level to play whose first maps have passed.
let homePartial = HOME_TO_PLAY;
const homeStatus = number => number <= homeDone ? "done" : number <= homeOpen ? "play" : "locked";

// The rows of the path: stones 100 apart, 24 more between two chapters, in rows from 100 to 800 pixels:
// eight stones at most. The path turns at the ends of
// the rows only: a chapter that doesn't fit in the room left on its row starts the next row, the path
// running on to the end of its row and turning there. A chapter longer than a row, as Do the math,
// Teach the robot and Challenges, starts a row and has rows of its own, in one tall band, the next chapter starting a
// row after it (decided on 2026-12-06, over a band that bends around the turn and closer stones).
const HOME_STEP = 100;
const HOME_CHAPTER_GAP = 24;
const HOME_ROW = 130;
const HOME_RANGE = [100, 800];
const HOME_FIRST_ROW = 98;
// The licence at the end of the path, in the proportions of its card, and how far it is from the last stone.
const HOME_LICENCE = { away: 90, width: 176, height: 111 };

// The end of the rows where the path turns after a stone, on the side its row goes.
const homeTurnAt = stone => stone.direction > 0 ? HOME_RANGE[1] : HOME_RANGE[0];

// The band of a chapter: its rectangle, 52 pixels past its stones and the turns it holds, its name above them,
// and 2 pixels of room under the squares of the maps, which touched its edge (the owner, 2026-12-06).
const homeBand = (stones, extra, turns) => ({
  left: Math.min(...stones.map(stone => stone.x), ...turns) - 52,
  right: Math.max(...stones.map(stone => stone.x), ...turns) + 52,
  top: Math.min(...stones.map(stone => stone.y)) - 86,
  bottom: Math.max(...stones.map(stone => stone.y)) + 32,
  ...extra,
});

function homeLayout(chapters) {
  const [left, right] = HOME_RANGE;
  const stones = [];
  const bands = [];
  let [x, y, direction, number, empty, alone] = [left, HOME_FIRST_ROW, 1, 0, true, false];
  // The room from the last stone to the end of its row, and the next row, which starts at the end where the path turns.
  const room = () => direction > 0 ? right - x : x - left;
  const turn = () => { y += HOME_ROW; direction = -direction; x = direction > 0 ? left : right; empty = true; };
  chapters.forEach((chapter, index) => {
    const span = (chapter.levels.length - 1) * HOME_STEP;
    const longer = span > right - left;
    if (!empty) {
      const gap = HOME_STEP + HOME_CHAPTER_GAP;
      if (room() >= gap + span && !alone && !longer) x += direction * gap;
      else turn();
    }
    alone = longer;
    const own = [];
    chapter.levels.forEach(([title, maps, goal], place) => {
      if (place > 0) {
        if (room() >= HOME_STEP) x += direction * HOME_STEP;
        else turn();
      }
      number += 1;
      empty = false;
      const stone = { number, title, maps, goal, x, y, chapter: index, direction };
      stones.push(stone);
      own.push(stone);
    });
    const last = Math.max(...own.map(stone => stone.y));
    bands.push(homeBand(own, { chapter: chapter.name, number: index + 1, done: own.every(stone => homeStatus(stone.number) === "done") }, own.filter(stone => stone.y !== last).map(homeTurnAt)));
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

const homeStone = (stone, chosen, tip) => `<button type="button" class="home-stone is-${homeStatus(stone.number)} ${stone.number === tip ? "is-tip" : ""} ${stone.x > 640 ? "is-tip-left" : ""}" style="left:${stone.x}px;top:${stone.y}px" data-level="${stone.number}" aria-pressed="${stone.number === chosen}" tabindex="${stone.number === chosen ? 0 : -1}"><span class="home-disc"><span class="home-number">${stone.number}</span></span>${homeSquares(stone)}<span class="home-tip">${stone.number}. ${stone.title}</span></button>`;

const homeRobotPlace = stone => `left:${stone.x}px;top:${stone.y - 22}px`;

// A map in the scene of the panel: its cells fill the scene up to 40 pixels (block-home.css), from its
// columns and its rows.
const homeSceneMap = (rows, marks, links) =>
  `<div class="home-scene-map" style="--map-columns:${rows[0].length};--map-rows:${rows.length}">${appRowsWorld(rows, marks, 0, links).replaceAll("--cell:0px", "--cell:var(--scene-cell)")}</div>`;

// The three scenes of the samples.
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
  return homeSceneMap(homeFloor(walls), marks);
}

function homeSpiral(map) {
  const cells = homeSpiralCells();
  const rows = homeFloor(HOME_MAPS[map].spiral).map((row, y) => [...row].map((char, x) => cells.includes(`${x},${y}`) ? "b" : char).join(""));
  return homeSceneMap(rows, { [cells.at(-1)]: { robot: "north" } }, pathLinks(...cells));
}

// The ring of a square of side 3 cells, from its top left corner.
const homeRing = (left, top) => [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]].map(([x, y]) => `${left + x},${top + y}`);

function homeTwoSquares() {
  const marks = { "4,5": { robot: "east" } };
  for (const cell of homeRing(1, 1)) marks[cell] = { goalPaint: "red" };
  for (const cell of homeRing(6, 2)) marks[cell] = { goalPaint: "blue" };
  return homeSceneMap(homeFloor(["5,0", "5,1", "9,6"]), marks);
}

// Eyelids over the eyes of the robot, to blink while it waits (block-home.css).
const HOME_EYELIDS = '<svg class="home-eyelids" viewBox="0 0 64 64" aria-hidden="true"><rect x="22" y="20" width="20" height="7"/></svg>';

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

// The field of a code is empty, being typed, wrong or right; the code of the samples is GREEN-OWL.
const HOME_GOOD_CODE = "GREEN-OWL";
const homeCodeNote = (state, stone) => ({
  empty: ["", "A code unlocks its level and every level before it."],
  typed: ["", "A code unlocks its level and every level before it."],
  wrong: ["home-code-error", "No level has this code. Check its two words."],
  right: ["home-code-ok", `Right code: it unlocks ${stone.number}. ${stone.title}.`],
}[state]);

// Unlock is lit as soon as something is typed, and gray once it has refused the code.
const homeCodeIsLit = state => state === "typed" || state === "right";

function homeCode(state, stone) {
  const [noteClass, note] = homeCodeNote(state, stone);
  return `<div class="home-code ${homeCodeIsLit(state) ? "is-lit" : ""} ${state === "right" ? "is-right" : ""}">
  <label for="home-code-field">Have a code?</label>
  <div class="home-code-row"><input class="${state === "wrong" ? "is-wrong" : ""}" spellcheck="false" autocomplete="off" placeholder="${HOME_GOOD_CODE}" value="${{ empty: "", typed: "GREEN", wrong: "BLUE-OWL", right: HOME_GOOD_CODE }[state]}"><button type="button" class="app-chip home-unlock"><span>Unlock</span></button></div>
  <p class="${noteClass}">${note}</p>
</div>`;
}

const homePlay = () => '<button type="button" class="goal-go home-play"><span>Play</span></button>';
const HOME_BUTTONS = {
  play: homePlay,
  done: homePlay,
  locked: () => '<button type="button" class="home-go is-locked" disabled>Locked</button>',
};

// The chapter at the top of the panel, numbered as its band, in Roman numerals (the owner, 2026-12-06, over
// its figure, "10. Teach the robot", and its name alone, as the header of a level).
function homePanel(chapters, stone, code, map = homeFirstMap(stone)) {
  const status = homeStatus(stone.number);
  const toPlay = homeLayout(chapters).stones[homeOpen - 1];
  const text = status === "locked" ? `Finish ${toPlay.number}. ${toPlay.title} to unlock this level.` : stone.goal ? homeMarks(stone.goal) : HOME_GOALS[status];
  return `<aside class="home-panel">
    <p class="home-chapter">Chapter ${homeRoman(stone.chapter + 1)} · ${chapters[stone.chapter].name}</p>
    <h3>${stone.number}. ${stone.title}</h3>
    <div class="home-scene is-${status}">${HOME_SCENES[status](map)}</div>
    <p class="home-goal">${text}</p>
    ${status === "locked" ? homeCode(code, stone) : ""}
    <div class="home-bottom">${homeMapChips(stone, map)}${HOME_BUTTONS[status]()}</div>
  </aside>`;
}

// A band, with the name of its chapter, without its idea: the learner meets the words of the language in
// its levels (decided on 2026-12-06, rather than the idea of the chapter beside it, *"repeat, the blocks"*).
const homeMarks = text => text.replace(/`([^`]+)`/g, '<code class="text-code">$1</code>');
// Its number in Roman numerals, in small capitals over its name, in the amber of the path once every level
// of the chapter is done (decided on 2026-12-06, over eleven other looks: a faint numeral, signposts,
// ribbons, milestones, badges…).
const homeBandHtml = ({ left, right, top, bottom, chapter, number, done }) =>
  `<div class="home-band ${done ? "is-done" : ""}" style="left:${left}px;top:${top}px;width:${right - left}px;height:${bottom - top}px"><small>Chapter ${homeRoman(number)}</small><b>${chapter}</b></div>`;
// A number in Roman numerals, up to 39: enough for the chapters.
const homeRoman = number => [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce(([left, text], [value, letters]) => {
  while (left >= value) { left -= value; text += letters; }
  return [left, text];
}, [number, ""])[1];

// `chosen` is the level shown on the right, `tip` a stone hovered, `long` the path with more levels
// than fit, `game` the 70 levels of the game, `partial` the level to play whose first map has passed, `code` the state of the field of a code, `size` the window in pixels, `done` the last level
// done and `open` the last level open. `banner` goes under the header, `overlay` over the screen, and
// `settings` marks the link of the settings as open. `licence` is where the licence to drive the robot is
// found again, a key of LICENCE_PLACES (step 27i, still open).
function homeWindow({ chosen: level = HOME_TO_PLAY, tip, long = false, game = false, partial = HOME_TO_PLAY, code = "empty", size = [1280, 720], done = HOME_TO_PLAY - 1, open = HOME_TO_PLAY, banner = "", overlay = "", settings = false, licence } = {}) {
  homeDone = done;
  homeOpen = open;
  homePartial = partial;
  const chapters = homeChapters({ long, game });
  const { stones, bands, height } = homeLayout(chapters);
  const shown = stones[level - 1];
  const last = stones.at(-1);
  const allDone = done === stones.length;
  return `<div class="app-window home-window" data-done="${done}" data-open="${open}" data-partial="${partial}" ${long ? "data-long" : ""} ${game ? "data-game" : ""} style="width:${size[0]}px;height:${size[1]}px">
    <header class="app-header">
      <a class="app-back" title="Title screen">${appWordmark(21)}</a>
      ${licence === "count" && allDone ? `<button type="button" class="home-count home-licence-count">All ${stones.length} levels done · My licence</button>` : `<span class="home-count">${done} of ${stones.length} levels done</span>`}
      <nav class="home-links">${[...(licence === "links" && allDone ? ["Licence"] : []), "Sandbox", "Manual", "Settings"].map(item => `<button type="button" class="app-menu ${settings && item === "Settings" ? "is-open" : ""}">${item}</button>`).join("")}</nav>
      <div class="app-progress"><i style="width:${(100 * done / stones.length).toFixed(1)}%"></i></div>
    </header>
    ${banner}
    <div class="home-stage"><div class="home-center">
      <div class="home-scroll"><div class="home-path" style="height:${height + (licence === "path" ? 34 : 0)}px">
        ${bands.map(homeBandHtml).join("")}
        <svg class="home-line" aria-hidden="true">
          <path class="is-ghost" d="${homeStretch(stones.slice(open - 1))}"/>
          <path d="${homeStretch(stones.slice(0, open))}"/>
          ${licence === "path" ? `<path class="${allDone ? "" : "is-ghost"}" d="M${last.x} ${last.y}h${HOME_LICENCE.away}"/>` : ""}
        </svg>
        ${stones.map(stone => homeStone(stone, level, tip)).join("")}
        ${licence === "path" ? `<button type="button" class="home-licence ${allDone ? "" : "is-locked"}" style="left:${last.x + HOME_LICENCE.away}px;top:${last.y - HOME_LICENCE.height / 2}px" title="${allDone ? "My licence" : "Every level leads here"}">${allDone ? smallLicence(HOME_LICENCE.width / 960) : "<span>?</span>"}</button>` : ""}
        <img class="home-robot" src="world-elements/daylight/robot.svg" alt="" style="${homeRobotPlace(shown)}">
      </div></div>
      <div class="home-side">${homePanel(chapters, shown, code)}</div>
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

// The field of a code: the button lights up as soon as something is typed, and pops once the code is right,
// whatever its case. A wrong code shows only on Unlock or Enter, so that a code still being typed is never blamed.
const homeScreenStone = screen => homeLayout(homeScreenChapters(screen)).stones[Number(screen.querySelector('.home-stone[aria-pressed="true"]').dataset.level) - 1];
const homeCodeIsRight = box => box.querySelector("input").value.trim().toUpperCase() === HOME_GOOD_CODE;

function homeShowCode(box, state) {
  const [noteClass, note] = homeCodeNote(state, homeScreenStone(box.closest(".home-window")));
  box.classList.toggle("is-lit", homeCodeIsLit(state));
  box.classList.toggle("is-right", state === "right");
  box.querySelector("input").classList.toggle("is-wrong", state === "wrong");
  box.querySelector("p").className = noteClass;
  box.querySelector("p").textContent = note;
}

// A right code redraws the window: the level is open, and in the samples the code is the one of the level chosen.
function homeTryCode(box) {
  if (box.querySelector("input").value.trim() === "") return;
  if (!homeCodeIsRight(box)) { homeShowCode(box, "wrong"); return; }
  const screen = box.closest(".home-window");
  const stone = homeScreenStone(screen);
  screen.outerHTML = homeWindow({ chosen: stone.number, done: Number(screen.dataset.done), open: Math.max(stone.number, Number(screen.dataset.open)), partial: Number(screen.dataset.partial), long: "long" in screen.dataset, game: "game" in screen.dataset, size: [parseInt(screen.style.width, 10), parseInt(screen.style.height, 10)] });
}

document.addEventListener("input", event => {
  const box = event.target.closest?.(".home-window .home-code");
  if (!box) return;
  const typed = box.querySelector("input").value.trim() === "" ? "empty" : "typed";
  homeShowCode(box, homeCodeIsRight(box) ? "right" : typed);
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
// The path is one stop of Tab: the stone chosen alone takes the keyboard.
// `jump` sends the robot there at once, for an arrow in a run of arrows.
function homeChoose(clicked, jump = false) {
  const screen = clicked.closest(".home-window");
  if (!screen) return;
  const chapters = homeScreenChapters(screen);
  const stone = homeLayout(chapters).stones[Number(clicked.dataset.level) - 1];
  screen.querySelectorAll(".home-stone").forEach(other => {
    other.setAttribute("aria-pressed", other === clicked);
    other.tabIndex = other === clicked ? 0 : -1;
  });
  const robot = screen.querySelector(".home-robot");
  robot.classList.toggle("is-jumping", jump);
  robot.style.cssText = homeRobotPlace(stone);
  screen.querySelector(".home-panel").outerHTML = homePanel(chapters, stone, "empty");
}

// A level done tosses the robot when the mouse comes over its stone chosen, or a click sends it there; the
// toss goes to its end, the mouse gone included, never started again before. Never by the keyboard.
function homeToss(screen) {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) screen.querySelector(".home-robot").classList.add("is-tossed");
}
document.addEventListener("animationend", event => {
  if (event.animationName === "home-thrown") event.target.classList.remove("is-tossed");
});
document.addEventListener("pointerover", event => {
  const stone = event.target.closest?.(".home-window .home-stone.is-done[aria-pressed='true']");
  if (stone && !stone.contains(event.relatedTarget)) homeToss(stone.closest(".home-window"));
});
document.addEventListener("click", event => {
  const clicked = event.target.closest?.(".home-stone");
  if (!clicked) return;
  homeChoose(clicked);
  // A click of the keyboard counts no press of a button.
  if (event.detail > 0 && clicked.classList.contains("is-done")) homeToss(clicked.closest(".home-window"));
});

// The arrows move the robot where they point and choose the level it reaches: ← and → along its row, ↑ and ↓
// to the nearest stone of the row above or below; Home and End, the first and the last level (the owner,
// 2026-12-06, over arrows that follow the path, → the next level whichever way its row goes).
const HOME_KEYS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
function homeKeyTarget(stones, stone, key) {
  if (key === "Home") return stones[0];
  if (key === "End") return stones.at(-1);
  const [dx, dy] = HOME_KEYS[key];
  if (dx) {
    const along = stones.filter(other => other.y === stone.y && Math.sign(other.x - stone.x) === dx);
    return along.sort((a, b) => Math.abs(a.x - stone.x) - Math.abs(b.x - stone.x))[0];
  }
  const row = stones.filter(other => other.y === stone.y + dy * HOME_ROW);
  return row.sort((a, b) => Math.abs(a.x - stone.x) - Math.abs(b.x - stone.x))[0];
}
document.addEventListener("keydown", event => {
  const pressed = event.target.closest?.(".home-window .home-stone");
  if (!pressed || !(event.key in HOME_KEYS || event.key === "Home" || event.key === "End")) return;
  event.preventDefault();
  const screen = pressed.closest(".home-window");
  const stones = homeLayout(homeScreenChapters(screen)).stones;
  const target = homeKeyTarget(stones, stones[Number(pressed.dataset.level) - 1], event.key);
  if (!target) return;
  const next = screen.querySelector(`.home-stone[data-level="${target.number}"]`);
  // An arrow less than a slide, 450 ms, after the one before sends the robot there at once.
  const now = performance.now();
  homeChoose(next, now - Number(screen.dataset.movedAt ?? -Infinity) < 450);
  screen.dataset.movedAt = now;
  next.focus();
});

// The path opens scrolled to the level chosen, in the middle of its height when it doesn't fit: the stage
// scrolls, the path standing at its top.
new MutationObserver(() => document.querySelectorAll(".home-stage:not([data-placed])").forEach(stage => {
  stage.dataset.placed = "";
  const robot = stage.querySelector(".home-robot");
  stage.scrollTop = robot.offsetTop - stage.clientHeight / 2 + 20;
})).observe(document.getElementById("sheet"), { childList: true, subtree: true });
