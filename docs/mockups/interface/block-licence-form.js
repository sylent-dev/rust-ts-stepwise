// The panel that makes the licence, once the last of the 70 levels is done: the name and the photo, both
// optional, beside the card, which follows what the learner gives. The photo is a file of the computer, or
// one taken with its camera, which the learner sees in the frame of the card itself, as in a mirror (the
// owner, 2026-12-25, over a larger view in place of the card or beside it). It is taken a few seconds
// after they ask, so that they have the time to look at the camera. That it becomes a manga is a surprise,
// which no text tells (the owner, 2026-12-25).
//
// `view` is what the camera does: "closed", "asking" (the browser asks whether Stepwise may use it),
// "live", or the seconds left before the photo. `wrong` is what went wrong, a key of LICENCE_WRONG.
const LONGEST_NAME = 25;
const WEBCAM_SECONDS = 3;
const LICENCE_NOTE = "Both are optional, and never sent. Your name is saved in this browser. Without a name, the licence has a dotted line where you can write it by hand. Your photo is forgotten when you close this panel.";
const LICENCE_PHOTO_NOTE = "On the licence, drag your photo to place it. It is never sent, and it is forgotten when you close this panel.";
const WEBCAM_ASKING = "If your browser asks whether Stepwise can use the camera, allow it.";
const WEBCAM_NOTE = `Press Take the photo, then look at the camera: the photo is taken ${WEBCAM_SECONDS} seconds later. The camera then turns off, and your photo is never sent.`;
const LICENCE_WRONG = {
  large: "This photo is too large. Choose a smaller one.",
  file: "Stepwise cannot open this file. Try a JPEG or a PNG photo.",
  none: "Stepwise cannot find a camera on this computer. Choose a photo instead.",
  refused: "The camera is blocked. Allow it beside the address of this page, or in the settings of this computer. You can also choose a photo.",
  busy: "The camera does not respond. Check that it is connected and that no other application uses it, then try again.",
};

// What the camera sees, in the frame of the card: a drawn person stands for it until it runs.
const webcamView = view => `<div class="webcam-view">
  ${view === "asking" ? "" : `<span class="webcam-picture"><img src="interface/diploma-portrait.svg" alt=""></span>`}
  ${view > 0 ? `<b class="webcam-count">${view}</b>` : ""}
</div>`;

// Takes the photo away, on its corner (the owner, 2026-12-25, over a button Remove beside Zoom, which read
// as putting the zoom back). It lies over the card, never on the sheet.
const LICENCE_REMOVE = `<button type="button" class="licence-remove" title="Remove the photo" aria-label="Remove the photo" data-licence="remove">${ICONS.close(12)}</button>`;

// The two ways to give a photo keep their place once there is one, for another one.
const licencePhotoButtons = hasPhoto => `<div class="licence-photo-row">
    <button type="button" class="app-chip" data-licence="choose">Choose a photo</button><button type="button" class="app-chip" data-licence="camera">Take a photo</button>
  </div>
  ${hasPhoto ? `<label class="licence-zoom">Zoom <input type="range" min="1" max="4" step="0.05" value="${learner.zoom}" data-licence="zoom"></label>` : ""}`;

function appLicenceForm({ view = "closed", hasPhoto = !learner.removed, wrong = "" } = {}) {
  const isOpen = view !== "closed";
  const note = view === "asking" ? WEBCAM_ASKING : isOpen ? WEBCAM_NOTE : hasPhoto ? LICENCE_PHOTO_NOTE : LICENCE_NOTE;
  const main = isOpen ? (view > 0 ? "Look at the camera!" : "Take the photo") : "Download my licence";
  return `<div class="app-popup app-licence">
  <div class="licence-title">Your robot driving licence</div>
  <div class="licence-body">
    <div class="licence-preview${hasPhoto && !isOpen ? " has-photo" : ""}">
      ${licenceCard({ name: learner.name, photo: hasPhoto, style: "position:relative;zoom:.5;box-shadow:none" })}
      ${isOpen ? webcamView(view) : hasPhoto ? LICENCE_REMOVE : ""}
    </div>
    <div class="licence-fields">
      <label>Your name</label>
      <input type="text" maxlength="${LONGEST_NAME}" placeholder="First name or nickname" autocomplete="off" value="${safeText(learner.name)}" data-licence="name">
      <p>Your photo</p>
      ${isOpen ? "" : licencePhotoButtons(hasPhoto)}
      <p class="licence-note${wrong ? " is-wrong" : ""}${isOpen ? " is-camera" : ""}">${wrong ? LICENCE_WRONG[wrong] : note}</p>
    </div>
  </div>
  <div class="licence-actions">
    <button type="button" class="licence-later" data-licence="later"><span>${isOpen ? "Cancel" : "Not now"}</span></button>
    <button type="button" class="goal-go${view === "asking" ? " is-waiting" : ""}" ${isOpen ? `data-licence="shoot"` : ""}><span>${main}</span></button>
  </div>
</div>`;
}

// The small card at the end of the path of the home screen, which opens the panel again. The photo is
// forgotten by then, so it has the name, which is kept, and the robot.
const smallLicence = () => licenceCard({ name: learner.name, photo: false, style: `position:relative;zoom:${HOME_LICENCE.width / 960}` });
