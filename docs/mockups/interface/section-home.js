// Section: the home screen. Every window is live: a click on a stone chooses its level.
// The scene and the goal of a level are those of the three samples, 18, 13 and 19.

SECTIONS.push(["Home screen", () => `
  <h3>Open: the keyboard on the path</h3>
  <p class="motion-intro">The path is one stop of <b>Tab</b>, the stone chosen: 68 stones would otherwise be 68 presses of Tab before <b>Play</b>. Click a stone of this window, or press Tab until a stone has the focus, then the arrows: each press chooses a level, the robot goes there and the panel shows it; <b>Tab</b> then leads to the panel, and <b>Home</b> and <b>End</b> to the first and the last level. The tabs <b>Arrows on the path</b>, at the top of the page, compare two ways: <b>28</b>, → and ↓ choose the next level and ← and ↑ the level before, whichever way its row goes; <b>29</b>, the robot goes where the arrow points, ← and → along its row, ↑ and ↓ to the nearest stone of the row above or below. Try them on a row that goes left, as the one of levels 16 to 18.</p>
  <div class="page-slot"><span>1280 × 720, the learner at level 15: click a stone, then the arrows</span>${homeWindow({ game: true, chosen: 15, done: 14, open: 15, partial: 15 })}</div>
  <h3>The 68 levels of the game</h3>
  <p class="motion-intro">A row holds eight stones, and the path turns at its ends only. A chapter that fits in a row never goes around a turn; a longer one, as <i>Do the math</i> (10 levels) and <i>Teach the robot</i> (13), starts a row and has rows of its own, in one tall band. A band shows the number of its chapter in Roman numerals, in the amber of the path once the chapter is done, over its name. The learner is at the second level of <i>Teach the robot</i>; the scene of the panel is still the sample of the windows below. The path opens scrolled to the level chosen.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, as the screen opens: the path scrolls</span>${homeWindow({ game: true, chosen: 49, done: 48, open: 49, partial: 49 })}</div>
    <div class="page-slot"><span>The whole path, in a window tall enough to hold it</span>${homeWindow({ game: true, chosen: 49, done: 48, open: 49, partial: 49, size: [1280, Math.max(720, homeLayout(HOME_GAME).height + 140)] })}</div>
  </div>
  <h3>The samples</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the level to play chosen, as the screen opens: click a stone</span>${homeWindow()}</div>
    <div class="page-slot"><span>1280 × 720, a level done chosen, the title of a stone hovered</span>${homeWindow({ chosen: 13, tip: 9 })}</div>
    <div class="page-slot"><span>1280 × 720, a level locked chosen: type GREEN-OWL in the field</span>${homeWindow({ chosen: 19 })}</div>
    <div class="page-slot"><span>1280 × 720, a code that opens no level</span>${homeWindow({ chosen: 19, code: "wrong" })}</div>
    <div class="page-slot"><span>1280 × 720, a right code typed: the button lights up, click it</span>${homeWindow({ chosen: 19, code: "right" })}</div>
    <div class="page-slot"><span>1280 × 720, a learner at level 3 after the code of level 17: every level up to it is open, none is marked done</span>${homeWindow({ chosen: 3, done: 2, open: 17 })}</div>
    <div class="page-slot"><span>1280 × 720, more levels than fit: the path scrolls</span>${homeWindow({ long: true })}</div>
  </div>
  <h3>Large screen</h3>
  <div class="page-slot"><span>1920 × 1080: the path and the panel keep their size, centered in the window</span>${homeWindow({ size: [1920, 1080] })}</div>`]);
