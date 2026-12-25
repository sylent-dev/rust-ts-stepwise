// The webcam in the panel of the licence (step 27i2c): Take a photo, beside Choose a photo, opens the
// camera of the computer; the learner sees themselves as in a mirror, and the photo is taken 3 seconds
// after they ask, so that they have the time to look at the camera. `place` is where they see themselves,
// `view` what shows: "closed", "asking" (the browser asks whether it may), "live", or the seconds left.
const WEBCAM_SECONDS = 3;
const WEBCAM_ASKING = "Your browser asks if Stepwise can use the camera: allow it.";
const WEBCAM_WRONG = {
  none: "Stepwise cannot find a camera on this computer. Choose a photo instead.",
  refused: "Your browser blocks the camera. Allow it beside the address of this page, or choose a photo.",
  busy: "The camera does not start. Close the other programs that use it, then try again.",
};

// What the camera sees: its picture goes in `.webcam-picture` once it runs, a drawn person stands for it.
const webcamView = (place, view) => `<div class="webcam-view is-${place}">
  ${view === "asking" ? (place === "wide" ? `<p class="webcam-wait">${WEBCAM_ASKING}</p>` : "") : `<span class="webcam-picture"><img src="interface/diploma-portrait.svg" alt=""></span>
  ${place === "wide" ? `<span class="webcam-frame"></span>` : ""}`}
  ${view > 0 ? `<b class="webcam-count">${view}</b>` : ""}
</div>`;

const webcamWords = (place, view) => `<div class="webcam-words ${place === "side" ? "is-under" : ""}">
  ${place === "wide" ? `<p class="webcam-words-title">Your photo</p>
  <p>Put your face in the light part, then press the button: the photo is taken ${WEBCAM_SECONDS} seconds later, so look at the camera.</p>
  <p>The camera turns off right after. Your photo is never sent: it is drawn as a manga on this computer, and forgotten when you close this panel.</p>`
  : `<p>${view === "asking" ? WEBCAM_ASKING : `The photo is taken ${WEBCAM_SECONDS} seconds after you press the button.`}</p>`}
</div>`;

const webcamPhotoButtons = hasPhoto => `<div class="licence-photo-row">
    <button type="button" class="app-chip" data-webcam="choose">Choose a photo</button><button type="button" class="app-chip" data-webcam="open">Take a photo</button>
  </div>
  ${hasPhoto ? `<div class="licence-zoom-row"><label class="licence-zoom">Zoom <input type="range" min="1" max="4" step="0.05" value="${learner.zoom}" data-webcam="zoom"></label><button type="button" class="app-chip" data-webcam="remove">Remove</button></div>` : ""}`;

function webcamFields({ place, view, hasPhoto, wrong }) {
  const open = view !== "closed";
  const note = open ? (view === "asking" ? WEBCAM_ASKING : `The photo is taken ${WEBCAM_SECONDS} seconds after you press the button. The camera turns off right after.`)
    : hasPhoto ? LICENCE_PHOTO_NOTE : LICENCE_NOTE;
  return `<div class="licence-fields">
    <label>Your name</label>
    <input type="text" maxlength="40" placeholder="First name or nickname" autocomplete="off" value="${safeText(learner.name)}" data-webcam="name">
    <p>Your photo</p>
    ${open ? `<div class="licence-photo-row"><button type="button" class="app-chip" data-webcam="shoot">Take the photo</button><button type="button" class="app-chip" data-webcam="cancel">Cancel</button></div>` : webcamPhotoButtons(hasPhoto)}
    <p class="licence-note ${wrong ? "is-wrong" : ""}">${wrong ? WEBCAM_WRONG[wrong] : note}</p>
  </div>`;
}

function appWebcamForm({ place, view = "closed", hasPhoto = false, wrong = "" }) {
  const open = view !== "closed";
  const card = `<div class="webcam-card"><div class="licence-preview${hasPhoto && !open ? " has-photo" : ""}">${licenceCard({ name: learner.name, photo: hasPhoto, style: "position:relative;zoom:.5;box-shadow:none" })}</div>${open && place === "card" ? webcamView(place, view) : ""}</div>`;
  const takes = open && place !== "card";
  return `<div class="app-popup app-licence">
    <div class="licence-title">Your robot driving licence</div>
    <div class="licence-body">
      ${takes && place === "wide" ? webcamView(place, view) : card}
      ${takes ? (place === "side" ? `<div>${webcamView(place, view)}${webcamWords(place, view)}</div>` : webcamWords(place, view)) : webcamFields({ place, view, hasPhoto, wrong })}
    </div>
    <button type="button" class="goal-go${takes && view === "asking" ? " is-waiting" : ""}" ${takes ? `data-webcam="shoot"` : ""}><span>${takes ? (view > 0 ? "Look at the camera!" : "Take the photo") : "Download my licence"}</span></button>
    <div class="success-others"><button type="button" ${takes ? `data-webcam="cancel"` : ""}><span>${takes ? "Cancel" : "Not now"}</span></button></div>
  </div>`;
}
