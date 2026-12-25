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
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the last of the 70 levels done: the main button leads to the licence</span>${overLastLevel(appSuccess(LAST_OF_ALL))}</div>
    ${licenceBoard("Before a photo", { hasPhoto: false })}
  </div>
  <h3>The sheet</h3>
  <div class="page-row diploma-slots" id="licence-sheets">${licenceSheets()}</div>`]);

document.addEventListener("licence-changed", () => { document.getElementById("licence-sheets").innerHTML = licenceSheets(); });
