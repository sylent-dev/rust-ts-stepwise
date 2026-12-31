// Section: the numbers of the class (step 27k4), open: the garage where the robot is inspected.
SECTIONS.push(["Numbers of the class", () => `
  <p class="motion-intro">The page <code>/journal/class</code>, projected at the end of the session: the robot, a vehicle that the class has a licence for, goes through its technical inspection. The window is live: <b>Choisir les fichiers</b> gives it a made-up class of 20 and plays the film; the tabs <b>Numbers of the class</b>, at the top, change the garage. <kbd>Space</kbd> and the arrows go on, as in a slide show (<kbd>Space</kbd> leaves the film); <b>Revoir depuis le début</b> plays it again.</p>
  <div class="page-slot"><span>1280 × 720, live</span>${classLiveWindow()}</div>
  <h3>The distances, if a cell were 1 meter wide</h3>
  <p class="motion-intro">${CLASS_DISTANCES.map(([meters, place]) => `<b>${classDigits(meters)}</b> ${place}`).join(" · ")}</p>`]);
