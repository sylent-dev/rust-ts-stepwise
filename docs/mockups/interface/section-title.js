// Section: the title screen (step 21h1) and its scene (step 21h4), still open: the paint of the robot
// (the control "Paint trail") and the values of the sliders "Robot travel", "Braking" and "Morph twist".

SECTIONS.push(["Title screen", () => `
  <p class="motion-intro">The first screen, at <code>/</code>, before the home screen. <b>Play</b> as long as no level has been opened, then <b>Continue</b>; both lead to the home screen. The gear opens the settings; the sandbox and the manual are on the home screen. Hover <b>Play</b>: the robot crosses it, as <b>Play</b> of the home screen.</p>
  <h3>The scene, as the screen opens</h3>
  <p class="motion-intro">From the sketch of the owner: the robot comes in from the left and crosses the name, its paint going little by little behind it and the letters showing under it one by one, loops back below, and comes up to the place of the head, speeding up all the way and braking only at the very end; there it takes the shapes of the head, swinging a little. <b>Play</b> starts to fade in, coming down a little, half a second before the robot parks, and ends with the head, so that the whole screen is there at once. The grid of the ground appears slowly the whole time, and stays. Choose at the top of the page how the paint goes (<b>Paint trail</b>), and tune by eye how long the robot travels, how long it brakes and how far the head swings, then the ink: its width, how far it spreads, how viscous or runny it is, how much it drips and how long it lasts. A tab chosen, or a slider let go, plays the scene again. A click on the screen, or a key, ends it at once.</p>
  <button type="button" class="page-replay" onclick="titleSceneReplay()">Play the scene again</button>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the scene, then the screen at rest</span>${titleWindow({ scene: true })}</div>
  </div>
  <h3>At rest</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the first visit: Play</span>${titleWindow()}</div>
    <div class="page-slot"><span>1280 × 720, a learner who comes back: Continue</span>${titleWindow({ returning: true })}</div>
    <div class="page-slot"><span>1280 × 720, the settings opened from the title screen</span>${titleWindow({ returning: true, settings: true, overlay: appSettings() })}</div>
    <div class="page-slot"><span>1280 × 720, the browser refuses the storage: the banner at the top of the screen</span>${titleWindow({ banner: appStorageBanner() })}</div>
  </div>
  <h3>Large screen</h3>
  <div class="page-slot"><span>1920 × 1080</span>${titleWindow({ size: [1920, 1080] })}</div>`]);
