// Section: the title screen (step 21h1) and its scene (step 21h4).

SECTIONS.push(["Title screen", () => `
  <p class="motion-intro">The first screen, at <code>/</code>, before the home screen. <b>Play</b> as long as no level has been opened, then <b>Continue</b>; both lead to the home screen. The gear opens the settings; the sandbox and the manual are on the home screen, whose logo, in its header, leads back here, and nothing else. Hover <b>Play</b>: the robot crosses it, as <b>Play</b> of the home screen.</p>
  <h3>The scene, as the screen opens</h3>
  <p class="motion-intro">From the sketch of the owner: the robot comes in from the left and crosses the name, its ink running behind it and going piece by piece, the letters showing under it one by one; it loops back below and comes up to the place of the head, speeding up all the way and braking only at the end, and there it takes the shapes of the head. Once the head is there, <b>Play</b> fades in, coming down a little. The grid of the ground appears slowly the whole time, and stays. About three seconds; a click on the screen, or a key, ends it at once.</p>
  <p class="motion-intro">Being explored: the speed of the robot along a Bézier curve. Choose at the top of the page <b>Robot speed</b>: the profile tuned, or a Bézier curve set by its four values, as the CSS <code>cubic-bezier()</code>; a curve below sets them at once. The plot shows how far along its way the robot is (left) and its speed (right) over time, the curve in yellow beside the profile tuned in gray; on the right, the dashed line is its mean speed.</p>
  <div class="title-explore">
    <div class="title-speed">${titleSpeedPlot()}</div>
    <div class="title-presets">${[
      ["Late brake", [0.7, 0.15, 0.9, 1]],
      ["Ease in-out", [0.42, 0, 0.58, 1]],
      ["Strong in-out", [0.65, 0, 0.35, 1]],
      ["Almost steady", [0.3, 0.2, 0.8, 1]],
      ["Quick, then a long brake", [0.25, 0.1, 0.25, 1]],
      ["Arrives fast, no brake", [0.6, 0, 0.9, 0.9]],
    ].map(([name, points]) => `<button type="button" class="page-replay" onclick="titleSpeedPreset([${points}])">${name} · ${points.join(", ")}</button>`).join("")}</div>
  </div>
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
