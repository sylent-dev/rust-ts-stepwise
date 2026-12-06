// Section: the home screen. Every window is live: a click on a stone chooses its level.
// The scene and the goal of a level are those of the three samples, 18, 13 and 19.

SECTIONS.push(["Home screen", () => `
  <h3>Open: the names of the chapters</h3>
  <p class="motion-intro">Twelve proposals, numbered from 4, by how far they go: calm, warm, explosive, and for fun. Each in a plain English that a French-speaking learner knows, without idioms, and none says a word of the language that its chapter brings. The list <b>Chapter names</b>, at the top of the page, puts a proposal on the path and in the panel of the windows of the 68 levels, below.</p>
  <div class="page-row">${homeNamesTables()}</div>
  <h3>The 68 levels of the game</h3>
  <p class="motion-intro">A row holds eight stones, and the path turns at its ends only. A chapter that fits in a row never goes around a turn; a longer one, as <i>Do the math</i> (10 levels) and <i>Teach the robot</i> (13), starts a row and has rows of its own, in one tall band. A band shows the name of its chapter alone. The learner is at the second level of <i>Teach the robot</i>; the scene of the panel is still the sample of the windows below. The path opens scrolled to the level chosen.</p>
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
