// Section: the title screen (step 21h1), still open: its ground is the control "Title ground" at the
// top of the page. Its scene comes at step 21h4, from the sketches of the owner.

SECTIONS.push(["Title screen", () => `
  <p class="motion-intro">The first screen, at <code>/</code>, before the home screen. <b>Play</b> as long as no level has been opened, then <b>Continue</b>; both lead to the home screen. The gear opens the settings; the sandbox and the manual are on the home screen. Choose its ground with <b>Title ground</b> at the top of the page. Hover <b>Play</b>: the robot crosses it, as <b>Play</b> of the home screen. The scene that plays when it opens comes later, from the sketches of the owner.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the first visit: Play</span>${titleWindow()}</div>
    <div class="page-slot"><span>1280 × 720, a learner who comes back: Continue</span>${titleWindow({ returning: true })}</div>
    <div class="page-slot"><span>1280 × 720, the settings opened from the title screen</span>${titleWindow({ returning: true, settings: true, overlay: appSettings() })}</div>
    <div class="page-slot"><span>1280 × 720, the browser refuses the storage: the banner at the top of the screen</span>${titleWindow({ banner: appStorageBanner() })}</div>
  </div>
  <h3>Large screen</h3>
  <div class="page-slot"><span>1920 × 1080</span>${titleWindow({ size: [1920, 1080] })}</div>`]);
