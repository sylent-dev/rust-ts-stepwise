// Section: the home screen. Every window is live: a click on a stone chooses its level.
// The scene and the goal of a level are those of the three samples, 18, 13 and 19.

// The scene of the panel on five maps of the game, from the longest to the tallest: the cells fill the
// scene, 8 pixels inside its edges for the shadow of the map, up to 40 pixels.
const HOME_SCENE_SAMPLES = [
  { number: 4, chapter: "II · Again and again", title: "A long way", maps: 1,
    rows: ["................", "................", "................"], marks: { "0,1": { robot: "east" }, "13,1": { goalStand: true } },
    goal: "Bring the robot onto the square, far ahead." },
  { number: 41, chapter: "IX · Do the math", title: "Square meters", maps: 3,
    rows: [".....", ".....", "....."], marks: { "0,0": { robot: "east" }, "4,2": { goalStand: true } },
    goal: "Go to the far corner of the room, then print its area, the number of its cells: the room is never the same size." },
  { number: 2, chapter: "I · Hello, robot", title: "Around the corner", maps: 1,
    rows: ["#######", "####..#", "####.##", "#....##", "#######"], marks: { "1,3": { robot: "east" }, "5,1": { goalStand: true } },
    goal: "Take the robot around both corners to the square." },
  { number: 39, chapter: "IX · Do the math", title: "Twice as high", maps: 3,
    rows: [...Array.from({ length: 10 }, () => "##.#######"), "...#######"], marks: { "0,10": { robot: "east" }, "2,6": { goalStand: true } },
    goal: "Walk to the wall, then climb twice as many cells as the robot walked, to the square. The wall is at a different distance on each map." },
  { number: 46, chapter: "IX · Do the math", title: "The vote", maps: 3,
    rows: ["###########.", "###########.", "..rb.r.b.r..", "###########.", "###########."], marks: { "0,2": { robot: "east" }, "11,0": { goalStand: true } },
    goal: "At the end of the hall, go up when the hall has more red cells than blue ones, down when it has more blue ones and stay there when it has as many of each: the cells change on each map." },
];

// A panel of the level to play, its first map shown.
const homeSceneSample = ({ number, chapter, title, maps, rows, marks, goal }) => `<div class="app-window home-window home-scene-sample">
  <aside class="home-panel">
    <p class="home-chapter">Chapter ${chapter}</p>
    <h3>${number}. ${title}</h3>
    <div class="home-scene">${homeSceneMap(rows, marks)}</div>
    <p class="home-goal">${homeMarks(goal)}</p>
    <div class="home-bottom"><div class="home-maps">${Array.from({ length: maps }, (_, index) => maps === 1
      ? '<span class="home-map is-shown">Map 1</span>'
      : `<button type="button" class="home-map ${index === 0 ? "is-shown" : ""}">Map ${index + 1}</button>`).join("")}</div>${homePlay()}</div>
  </aside>
</div>`;

SECTIONS.push(["Home screen", () => `
  <h3>The 70 levels of the game</h3>
  <p class="motion-intro">A row holds eight stones, and the path turns at its ends only. A chapter that fits in a row never goes around a turn; a longer one, as <i>Do the math</i> (10 levels), <i>Teach the robot</i> (13) and <i>Challenges</i> (10), starts a row and has rows of its own, in one tall band. A band shows the number of its chapter in Roman numerals, in the amber of the path once the chapter is done, over its name. The learner is at the second level of <i>Teach the robot</i>; the scene of the panel is still the sample of the windows below. The path opens scrolled to the level chosen. It is one stop of <b>Tab</b>, the stone chosen: the arrows then move the robot where they point and choose the level it reaches, ← and → along its row, ↑ and ↓ to the nearest stone of the row above or below; <b>Home</b> and <b>End</b> choose the first and the last level, and <b>Tab</b> leads to the panel.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the 70 levels done: the path ends at the licence to drive the robot</span>${homeWindow({ game: true, chosen: 70, done: 70, open: 70, partial: 70 })}</div>
    <div class="page-slot"><span>1280 × 720, as the screen opens: the path scrolls; click a stone, then the arrows</span>${homeWindow({ game: true, chosen: 49, done: 48, open: 49, partial: 49 })}</div>
    <div class="page-slot"><span>The whole path, in a window tall enough to hold it</span>${homeWindow({ game: true, chosen: 49, done: 48, open: 49, partial: 49, size: [1280, Math.max(720, homeLayout(HOME_GAME).height + 174)] })}</div>
  </div>
  <h3>The samples</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the level to play chosen, as the screen opens: click a stone</span>${homeWindow()}</div>
    <div class="page-slot"><span>1280 × 720, a level done chosen, the title of a stone hovered</span>${homeWindow({ chosen: 13, tip: 9 })}</div>
    <div class="page-slot"><span>1280 × 720, a level locked chosen: type GREEN-OWL in the field</span>${homeWindow({ chosen: 19 })}</div>
    <div class="page-slot"><span>1280 × 720, a code being typed: the button is lit</span>${homeWindow({ chosen: 19, code: "typed" })}</div>
    <div class="page-slot"><span>1280 × 720, a code that opens no level: the button is gray again</span>${homeWindow({ chosen: 19, code: "wrong" })}</div>
    <div class="page-slot"><span>1280 × 720, a right code typed: the button pops, click it</span>${homeWindow({ chosen: 19, code: "right" })}</div>
    <div class="page-slot"><span>1280 × 720, a learner at level 3 after the code of level 17: every level up to it is open, none is marked done</span>${homeWindow({ chosen: 3, done: 2, open: 17 })}</div>
    <div class="page-slot"><span>1280 × 720, more levels than fit: the path scrolls</span>${homeWindow({ long: true })}</div>
  </div>
  <h3>The scene on the maps of the game</h3>
  <p class="motion-intro">The maps of the game go from a hall of 16 × 3 cells (46 maps) to a room of 5 × 3. The scene shows the whole map, its cells filling it 8 pixels inside its edges, for the shadow of the map, up to 40 pixels (decided on 2026-12-07, over 64 as on the level screen, which made the robot of a small room three times the one of the hall, and 32, which left a small room lost in the scene). Five maps of the game: the longest, the smallest, a room of 7 × 5 as twelve maps of the game, the tallest until <i>Christmas tree</i> (15 × 12), and <i>The vote</i>, one of the longest goals of the game since they say their task alone, four lines, which leave 138 pixels above the tiles at 1280 × 720 (measured on 2026-12-19).</p>
  <div class="page-row">${HOME_SCENE_SAMPLES.map(sample => `<div class="page-slot"><span>${sample.rows[0].length} × ${sample.rows.length}: ${sample.title}</span>${homeSceneSample(sample)}</div>`).join("")}</div>
  <h3>Large screen</h3>
  <div class="page-slot"><span>1920 × 1080: the path and the panel keep their size, centered in the window</span>${homeWindow({ size: [1920, 1080] })}</div>`]);
