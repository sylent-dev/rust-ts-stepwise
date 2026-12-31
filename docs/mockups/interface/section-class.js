// Section: the numbers of the class (step 27k4), open: the garage where the robot is inspected.
SECTIONS.push(["Numbers of the class", () => `
  <p class="motion-intro">The page <code>/journal/class</code>, projected at the end of the session: the robot, a vehicle that the class has a licence for, goes through its technical inspection. The window is live: <b>Choisir les fichiers</b> gives it a made-up class of 20 and plays the film; the controls above it change what is still open, and the address keeps them. <kbd>Space</kbd> and the arrows go on, as in a slide show (<kbd>Space</kbd> leaves the film); <b>Revoir depuis le début</b> plays it again.</p>
  <div class="page-tabs near-controls">${controls("class")}</div>
  <div class="page-slot"><span>1280 × 720, live</span>${classLiveWindow()}</div>
  <h3>The fonts of the titles</h3>
  <div class="title-fonts" lang="fr">${Object.entries(VARIANTS.classfont.options).map(([font, label]) => `<p style="font-family: '${font}'"><small>${label}</small>Boîte de vitesses</p>`).join("")}</div>
  <h3>What the robot says at the end</h3>
  <p class="motion-intro">First <b>${inFrench(CLASS_THANKS)}</b>, then the first of these; a click on its head says the next one: ${CLASS_BYES.map(text => `<b>${inFrench(text)}</b>`).join(" · ")}</p>
  <h3>The distances, if a cell were 1 meter wide</h3>
  <p class="motion-intro">${CLASS_DISTANCES.map(([meters, place]) => `<b>${classDigits(meters)}</b> ${place}`).join(" · ")}</p>`]);
