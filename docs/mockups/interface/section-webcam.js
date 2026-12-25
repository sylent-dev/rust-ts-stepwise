// Section: the webcam of the licence (step 27i2c), still open: where the learner sees themselves.
VARIANTS.webcam = {
  label: "The webcam",
  options: { card: "1. On the licence", wide: "2. In place of the licence", side: "3. Beside the licence" },
  fallback: "wide",
};
chosen.webcam = accepts(VARIANTS.webcam, params.get("webcam")) ? params.get("webcam") : VARIANTS.webcam.fallback;

// The panel that can be tried. `drawn` puts the person drawn in place of the camera.
const webcam = { view: "closed", hasPhoto: false, wrong: "", drawn: false, stream: undefined };
const webcamVideo = Object.assign(document.createElement("video"), { muted: true, playsInline: true });
const webcamBoard = (title, options) => `<div class="page-slot"><span>${title}</span><div class="app-window webcam-board">${appWebcamForm({ place: chosen.webcam, ...options })}</div></div>`;

SECTIONS.unshift(["The webcam of the licence (open)", () => `
  <p class="motion-intro">Take a photo opens the camera of the computer. Its picture stays in this page, and the camera turns off once the photo is taken.</p>
  <h3>To try, with your camera</h3>
  <p><button type="button" class="page-replay" data-webcam="drawn">${webcam.drawn ? "Use my camera" : "Without a camera: use a drawn person"}</button></p>
  <div class="page-row"><div class="page-slot" id="webcam-window"><span>1280 × 720: click Take a photo; the tab The webcam changes where you see yourself</span>${overLastLevel(`<div id="webcam-form">${appWebcamForm({ ...webcam, place: chosen.webcam })}</div>`)}</div></div>
  <h3>The three places side by side</h3>
  <div class="page-row">
    ${webcamBoard("1. On the licence: in the frame of the card itself", { place: "card", view: "live" })}
    ${webcamBoard("2. In place of the licence: larger, the sides that will be cut are darker", { place: "wide", view: "live" })}
    ${webcamBoard("3. Beside the licence: in place of the name and of the photo", { place: "side", view: "live" })}
  </div>
  <h3>The other moments, in the place of the tab</h3>
  <div class="page-row">
    ${webcamBoard("The browser asks whether Stepwise may use the camera", { view: "asking" })}
    ${webcamBoard("Two seconds left", { view: 2 })}
    ${webcamBoard("With a photo: the two buttons stay, to take or choose another one", { hasPhoto: true })}
  </div>
  <h3>When the camera does not come</h3>
  <div class="page-row">
    ${webcamBoard("No camera on the computer", { wrong: "none" })}
    ${webcamBoard("Refused, by the learner or by the settings of the school", { wrong: "refused" })}
    ${webcamBoard("Taken by another program, such as a video call", { wrong: "busy" })}
  </div>`]);

// The one camera goes in the window that can be tried, in place of the person drawn.
function showWebcam() {
  const picture = document.querySelector("#webcam-window .webcam-picture");
  if (!picture || !webcam.stream) return;
  picture.replaceChildren(webcamVideo);
  webcamVideo.play().catch(() => {});
}
function setWebcam(change) {
  Object.assign(webcam, change);
  document.getElementById("webcam-form").innerHTML = appWebcamForm({ ...webcam, place: chosen.webcam });
  showWebcam();
}
function stopWebcam() {
  webcam.stream?.getTracks().forEach(track => track.stop());
  webcam.stream = undefined;
  webcamVideo.srcObject = null;
}
async function openWebcam() {
  setWebcam({ view: "asking", wrong: "" });
  if (webcam.drawn) return setWebcam({ view: "live" });
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", height: { ideal: 1080 } } });
    // Cancelled while the browser asked: the camera turns off at once.
    if (webcam.view !== "asking") return stream.getTracks().forEach(track => track.stop());
    webcamVideo.srcObject = stream;
    setWebcam({ view: "live", stream });
  } catch (error) {
    if (webcam.view !== "asking") return;
    setWebcam({ view: "closed", wrong: { NotFoundError: "none", NotAllowedError: "refused" }[error.name] ?? "busy" });
  }
}
async function shootWebcam() {
  if (webcam.view !== "live") return;
  for (let left = WEBCAM_SECONDS; left > 0; left--) {
    setWebcam({ view: left });
    await new Promise(resolve => setTimeout(resolve, 1000));
    if (webcam.view !== left) return; // Cancelled meanwhile.
  }
  const picture = webcam.stream ? webcamVideo : await drawnPerson();
  const [width, height] = webcam.stream ? [webcamVideo.videoWidth, webcamVideo.videoHeight] : [1280, 720];
  const image = Object.assign(document.createElement("canvas"), { width, height });
  image.getContext("2d").drawImage(picture, 0, 0, width, height);
  stopWebcam();
  Object.assign(learner, { image, removed: false, zoom: 1, x: 0.5, y: 0.35 });
  drawPhoto();
  setWebcam({ view: "closed", hasPhoto: true });
}
// The person drawn, as a camera would see them.
async function drawnPerson() {
  const person = Object.assign(new Image(), { src: "interface/diploma-portrait.svg" });
  await person.decode();
  const seen = Object.assign(document.createElement("canvas"), { width: 1280, height: 720 });
  const pen = seen.getContext("2d");
  pen.fillStyle = "#cfe3e6";
  pen.fillRect(0, 0, 1280, 720);
  pen.drawImage(person, 360, 0, 560, 720);
  return seen;
}

document.addEventListener("click", event => {
  const button = event.target.closest?.("[data-webcam]");
  const action = button?.dataset.webcam;
  if (action === "drawn") { stopWebcam(); webcam.view = "closed"; webcam.drawn = !webcam.drawn; render(); }
  if (!button?.closest("#webcam-window")) return;
  if (action === "open") openWebcam();
  if (action === "shoot") shootWebcam();
  if (action === "cancel") { stopWebcam(); setWebcam({ view: "closed" }); }
  if (action === "remove") setWebcam({ hasPhoto: false });
  if (action === "choose") { webcam.before = learner.image; document.getElementById("licence-file").click(); }
});
document.addEventListener("input", event => {
  if (event.target.dataset?.webcam === "zoom") { learner.zoom = Number(event.target.value); showRawPhoto(); }
});
document.addEventListener("change", event => {
  const field = event.target.dataset?.webcam;
  if (field === "name") learner.name = event.target.value.trim();
  if (field === "zoom") drawPhoto();
  if (field) setWebcam({});
});
// A photo chosen or moved, once drawn as a manga.
document.addEventListener("licence-drawn", () => {
  const isChosen = webcam.before && webcam.before !== learner.image;
  setWebcam({ hasPhoto: webcam.hasPhoto || isChosen, before: undefined, ...(isChosen ? { wrong: "" } : {}) });
});
// The tabs draw the page again: the camera goes back in its window.
document.getElementById("tabs").addEventListener("click", showWebcam);
