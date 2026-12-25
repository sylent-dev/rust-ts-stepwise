// Section: the camera of the licence (step 27i2c), first of the page while the look of Remove is open.
VARIANTS.remove = {
  label: "Remove",
  options: { pointed: "1. Red under the pointer", always: "2. Always red" },
  fallback: "pointed",
};
chosen.remove = accepts(VARIANTS.remove, params.get("remove")) ? params.get("remove") : VARIANTS.remove.fallback;

SECTIONS.unshift(["Robot driving licence: the camera (open)", () => `
  <h3>To try, with your camera</h3>
  <p class="motion-intro">Its picture stays in this page, and it turns off once the photo is taken. Cancel, Escape and a click beside the panel turn it off too.</p>
  <button type="button" class="page-replay" data-licence="drawn">${live.isDrawn ? "Use my camera" : "Without a camera: use a drawn person"}</button>
  <button type="button" class="page-replay" data-licence="open">Open the panel again</button>
  <div class="page-row"><div class="page-slot is-live"><span>1280 × 720: Take a photo, then Remove; the tab Remove changes its red</span>${licenceLive()}</div></div>
  <h3>The camera, moment by moment</h3>
  <div class="page-row">
    ${licenceBoard("The browser asks whether Stepwise may use the camera", { view: "asking", hasPhoto: false })}
    ${licenceBoard("The learner sees themselves, as in a mirror", { view: "live", hasPhoto: false })}
    ${licenceBoard("Two seconds left", { view: 2, hasPhoto: false })}
    ${licenceBoard("With a photo", { hasPhoto: true })}
  </div>
  <h3>When the camera does not come</h3>
  <div class="page-row">
    ${licenceBoard("No camera on the computer", { hasPhoto: false, wrong: "none" })}
    ${licenceBoard("Refused, by the learner or by the settings of the school", { hasPhoto: false, wrong: "refused" })}
    ${licenceBoard("Taken by another program, such as a video call", { hasPhoto: false, wrong: "busy" })}
  </div>`]);

// The tabs draw the page again: the camera goes back in its window.
document.getElementById("tabs").addEventListener("click", showLiveVideo);
