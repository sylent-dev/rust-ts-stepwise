// Section: the numbers of the class (step 27k4), open: how they are projected at the end of the session.
SECTIONS.push(["Numbers of the class", () => `
  <p class="motion-intro">The page <code>/journal/class</code>, projected at the end of the session. The window is live: <b>Choisir les fichiers</b> gives it a made-up class of 20; the tabs <b>Numbers of the class</b>, at the top, change how the numbers are shown. The quiz, the painting and the comic go on with <kbd>Space</kbd> and the arrows, as a slide show; <b>Recommencer</b> plays a way again. Under the numbers, the progress of the class.</p>
  <div class="page-slot"><span>1280 × 720, live</span>${classLiveWindow()}</div>
  <h3>The emotions of the robot</h3>
  <div class="page-row class-window">${EMOTIONS.map(emotion => `<div class="page-slot"><span>${emotion}</span><div style="width:150px">${classHead(emotion)}</div></div>`).join("")}</div>`]);
