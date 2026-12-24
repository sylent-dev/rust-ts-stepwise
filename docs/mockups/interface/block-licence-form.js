// The panel that makes the licence, once the last of the 70 levels is done: the name and the photo, both
// optional, beside the card, which follows what the learner gives.
const licencePreview = () => licenceCard({ name: learner.name, photo: learner.removed ? "robot" : chosen.photo, style: "position:relative;zoom:.5;box-shadow:none" });
const licencePhotoRow = () => learner.removed
  ? `<button type="button" class="app-chip" data-licence="choose">Choose a photo</button>`
  : `<button type="button" class="app-chip" data-licence="choose">Change</button><button type="button" class="app-chip" data-licence="remove">Remove</button>
    <label class="licence-zoom">Zoom <input type="range" min="1" max="4" step="0.05" value="${learner.zoom}" data-licence="zoom"></label>`;

const appLicenceForm = () => `<div class="app-popup app-licence">
  <div class="licence-title">Your robot driving licence</div>
  <div class="licence-body">
    <div class="licence-preview${learner.removed ? "" : " has-photo"}" id="licence-preview">${licencePreview()}</div>
    <div class="licence-fields">
      <label for="licence-name">Your name</label>
      <input type="text" id="licence-name" maxlength="40" placeholder="First name or nickname" autocomplete="off" value="${safeText(learner.name)}">
      <p>Your photo</p>
      <div class="licence-photo-row" id="licence-photo-row">${licencePhotoRow()}</div>
      <p class="licence-note">Both are optional. Your photo is drawn as a cartoon on this computer: it is never sent, and forgotten once the licence is made.</p>
      <input type="file" id="licence-file" accept="image/*" hidden>
    </div>
  </div>
  <button type="button" class="goal-go"><span>Download my licence</span></button>
  <div class="success-others"><button type="button"><span>Not now</span></button></div>
</div>`;
