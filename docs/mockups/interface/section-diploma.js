// Section: the licence to drive the robot, once every level is done (step 27i, decided on 2026-12-24): the
// panel that asks the name and the photo, then the sheet. The home screen shows it at the end of its path.
const LAST_OF_ALL = { number: 70, level: "Escape the maze", maps: 3, used: ["function", "while", "if", "not", "front_is_clear()", "turn_right()", "forward()"], lines: 16, steps: 84, licence: true };
const overLastLevel = panel => successOver(panel, { chapter: "Challenges", title: "Escape the maze", number: 70 });
const licenceSheets = () => `
  <div class="page-slot"><span>In English, with the name and the photo of the panel</span>${appDiploma({ name: learner.name })}</div>
  <div class="page-slot"><span>In French, with a long name and accents, without a photo</span>${appDiploma({ language: "fr", name: "Maximilien Lefèvre-Nuñez", photo: false })}</div>`;

const licenceBoard = (title, options) => `<div class="page-slot"><span>${title}</span><div class="app-window licence-board">${appLicenceForm(options)}</div></div>`;

SECTIONS.push(["Robot driving licence", () => `
  <p class="motion-intro">A licence to drive the robot, on one A4 sheet, to download as a PDF once the 70 levels are done.</p>
  <h3>The panel of the licence</h3>
  <p class="motion-intro">To try: write a name, choose a photo or take one with your camera, whose picture stays in this page, then drag it on the licence. The camera turns off once the photo is taken, and with Cancel, Escape or a click beside the panel.</p>
  <button type="button" class="page-replay" data-licence="drawn">${live.isDrawn ? "Use my camera" : "Without a camera: use a drawn person"}</button>
  <button type="button" class="page-replay" data-licence="open">Open the panel again</button>
  <div class="page-row">
    <div class="page-slot is-live"><span>1280 × 720, the licence: the cross on the photo takes it away</span>${licenceLive()}</div>
    <div class="page-slot"><span>1280 × 720, the last of the 70 levels done: the main button leads to the licence</span>${overLastLevel(appSuccess(LAST_OF_ALL))}</div>
  </div>
  <h3>Moment by moment</h3>
  <div class="page-row">
    ${licenceBoard("Before a photo", { hasPhoto: false })}
    ${licenceBoard("The browser asks whether Stepwise may use the camera", { view: "asking", hasPhoto: false })}
    ${licenceBoard("The learner sees themselves, as in a mirror", { view: "live", hasPhoto: false })}
    ${licenceBoard("Two seconds left", { view: 2, hasPhoto: false })}
    ${licenceBoard("With a photo, its cross on the corner", { hasPhoto: true })}
  </div>
  <h3>When something goes wrong</h3>
  <div class="page-row">
    ${licenceBoard("A file that is not a photo", { hasPhoto: false, wrong: "file" })}
    ${licenceBoard("A file too heavy, or a picture too large", { hasPhoto: false, wrong: "large" })}
    ${licenceBoard("No camera on the computer", { hasPhoto: false, wrong: "none" })}
    ${licenceBoard("Refused, by the learner or by the settings of the school", { hasPhoto: false, wrong: "refused" })}
    ${licenceBoard("Taken by another program, such as a video call", { hasPhoto: false, wrong: "busy" })}
  </div>
  <h3>The sheet</h3>
  <div class="page-row diploma-slots" id="licence-sheets">${licenceSheets()}</div>`]);

document.addEventListener("licence-changed", () => { document.getElementById("licence-sheets").innerHTML = licenceSheets(); });
// The tabs draw the page again: the camera goes back in its window.
document.getElementById("tabs").addEventListener("click", showLiveVideo);
