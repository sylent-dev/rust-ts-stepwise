// The panel that makes the licence, once the last of the 70 levels is done: the name and the photo, both
// optional, beside the card, which follows what the learner gives. A file that isn't a picture leaves the
// card as it is, and says so in place of the note.
const licencePreview = () => licenceCard({ name: learner.name, style: "position:relative;zoom:.5;box-shadow:none" });
const licencePhotoRow = () => learner.removed
  ? `<button type="button" class="app-chip" data-licence="choose">Choose a photo</button>`
  : `<button type="button" class="app-chip" data-licence="choose">Change</button><button type="button" class="app-chip" data-licence="remove">Remove</button>
    <label class="licence-zoom">Zoom <input type="range" min="1" max="4" step="0.05" value="${learner.zoom}" data-licence="zoom"></label>`;

// Before a photo is chosen, then once there is one: the card is where it is moved, which nothing else says.
const LICENCE_NOTE = "Both are optional, and never sent. Your name is saved in this browser. Without a name, the licence has a dotted line where you can write it by hand. Your photo is drawn as a manga on this computer, and forgotten when you close this panel.";
const LICENCE_PHOTO_NOTE = "On the licence, drag your photo to place it. It is drawn as a manga on this computer: it is never sent, and it is forgotten when you close this panel.";
const licenceNote = () => learner.removed ? LICENCE_NOTE : LICENCE_PHOTO_NOTE;
const LICENCE_WRONG_FILE = "Stepwise cannot open this file. Try a JPEG or a PNG photo.";
const appLicenceForm = () => `<div class="app-popup app-licence">
  <div class="licence-title">Your robot driving licence</div>
  <div class="licence-body">
    <div class="licence-preview${learner.removed ? "" : " has-photo"}" id="licence-preview">${licencePreview()}</div>
    <div class="licence-fields">
      <label for="licence-name">Your name</label>
      <input type="text" id="licence-name" maxlength="40" placeholder="First name or nickname" autocomplete="off" value="${safeText(learner.name)}">
      <p>Your photo</p>
      <div class="licence-photo-row" id="licence-photo-row">${licencePhotoRow()}</div>
      <p class="licence-note" id="licence-note">${licenceNote()}</p>
      <input type="file" id="licence-file" accept="image/*" hidden>
    </div>
  </div>
  <button type="button" class="goal-go"><span>Download my licence</span></button>
  <div class="success-others"><button type="button"><span>Not now</span></button></div>
</div>`;

// The small card at the end of the path of the home screen, which opens the panel again. The photo is
// forgotten by then, so it has the name, which is kept, and the robot.
const smallLicence = () => licenceCard({ name: learner.name, photo: false, style: `position:relative;zoom:${HOME_LICENCE.width / 960}` });
