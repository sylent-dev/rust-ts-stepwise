// Section: the title screen (step 21h1) and its scene (step 21h4).

SECTIONS.push(["Title screen", () => `
  <p class="motion-intro">The first screen, at <code>/</code>, before the home screen. <b>Play</b> as long as no level has been opened, then <b>Continue</b>; both lead to the home screen. The gear opens the settings, and <b>EN · FR</b> beside it chooses the language (step 31a): the code chosen in the color of the text and in bold, the other in gray, each saying its language in its own language in its tip and to a screen reader (<i>English</i>, <i>Français</i>); a click reloads the page in the language chosen. At the bottom, the wordmark of Sylent signs the screen (step 27d); it opens the panel <i>About Stepwise</i>, which has its own section. The version stands in the bottom right corner (step 27j1), a text that opens nothing. The sandbox and the manual are on the home screen, whose logo, in its header, leads back here, and nothing else. Hover <b>Play</b>: the robot crosses it, as <b>Play</b> of the home screen.</p>
  <h3>The scene, as the screen opens</h3>
  <p class="motion-intro">From the sketch of the owner: the robot comes in from the left and crosses the name, its ink running behind it and going piece by piece, the letters showing under it one by one; it loops back below and comes up to the place of the head, slowly at first, then faster and faster, easing off only at the end, and there it takes the shapes of the head. Once the head is there, <b>Play</b> fades in, coming down a little, and the signature and the version with it, in their places. The grid of the ground appears slowly the whole time, and stays. About three seconds; a click on the screen, or a key, ends it at once.</p>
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
