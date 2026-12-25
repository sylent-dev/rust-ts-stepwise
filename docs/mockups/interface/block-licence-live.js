// The panel of the licence as it is used, in the one window that holds `licenceLive()`: the name, a photo
// chosen, dragged and enlarged, or taken with the camera of the computer.

// `isOpen` is whether the panel shows; `isDrawn` puts the person drawn in place of the camera.
const live = { isOpen: true, view: "closed", wrong: "", isDrawn: false, stream: undefined };
const HEAVIEST_PHOTO = 25_000_000;
const liveVideo = Object.assign(document.createElement("video"), { muted: true, playsInline: true });

const licenceLive = () => `<div id="licence-live">${livePanel()}</div><input type="file" id="licence-file" accept="image/*" hidden>`;
const livePanel = () => live.isOpen ? overLastLevel(appLicenceForm(live)) : overLastLevel("").replace("app-veil", "app-veil is-gone");

function setLive(change = {}) {
  Object.assign(live, change);
  document.getElementById("licence-live").innerHTML = livePanel();
  showLiveVideo();
  document.dispatchEvent(new Event("licence-changed"));
}
// The one camera, in place of the person drawn; a page drawn again needs it again.
function showLiveVideo() {
  const picture = live.stream && document.querySelector("#licence-live .webcam-picture");
  if (!picture) return;
  picture.replaceChildren(liveVideo);
  liveVideo.play().catch(() => {});
}
function stopCamera() {
  live.stream?.getTracks().forEach(track => track.stop());
  live.stream = undefined;
  liveVideo.srcObject = null;
  live.view = "closed";
}

async function openCamera() {
  setLive({ view: "asking", wrong: "" });
  if (live.isDrawn) return setLive({ view: "live" });
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", height: { ideal: 1080 } } });
    // Cancelled while the browser asked: the camera turns off at once.
    if (live.view !== "asking") return stream.getTracks().forEach(track => track.stop());
    liveVideo.srcObject = stream;
    setLive({ view: "live", stream });
  } catch (error) {
    if (live.view === "asking") setLive({ view: "closed", wrong: { NotFoundError: "none", NotAllowedError: "refused" }[error.name] ?? "busy" });
  }
}
async function shoot() {
  if (live.view !== "live") return;
  for (let left = WEBCAM_SECONDS; left > 0; left--) {
    setLive({ view: left });
    await new Promise(resolve => setTimeout(resolve, 1000));
    if (live.view !== left) return; // Cancelled meanwhile.
  }
  // The photo as others see the learner, not as their mirror.
  const image = live.stream ? Object.assign(document.createElement("canvas"), { width: liveVideo.videoWidth, height: liveVideo.videoHeight }) : await drawnPerson();
  if (live.stream) image.getContext("2d").drawImage(liveVideo, 0, 0);
  stopCamera();
  Object.assign(learner, { image, removed: false, zoom: 1, x: 0.5, y: 0.35 });
  drawPhoto();
  setLive();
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

// Not now, Cancel, Escape and a click on the veil do the same: they turn the camera off, or else close the
// panel, which forgets the photo.
function leaveLive() {
  if (live.view === "closed") { live.isOpen = false; learner.removed = true; }
  stopCamera();
  setLive({ wrong: "" });
}

const LIVE_ACTIONS = {
  choose: () => document.getElementById("licence-file").click(),
  camera: openCamera,
  shoot,
  remove: () => { learner.removed = true; setLive({ wrong: "" }); },
  later: leaveLive,
  open: () => { if (!live.isOpen) setLive({ isOpen: true }); },
  drawn: () => { stopCamera(); live.isDrawn = !live.isDrawn; render(); },
};
document.addEventListener("click", event => {
  const button = event.target.closest?.("[data-licence]");
  // The page has the panel in other windows, at rest.
  if (button?.closest(".is-live, .page-replay")) LIVE_ACTIONS[button.dataset.licence]?.();
  if (event.target.matches?.("#licence-live .app-veil:not(.is-gone)")) leaveLive();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && (live.view !== "closed" || event.target.closest?.("#licence-live"))) leaveLive();
});
document.addEventListener("input", event => {
  const field = event.target.closest?.("#licence-live [data-licence]")?.dataset.licence;
  if (field === "zoom") { learner.zoom = Number(event.target.value); showRawPhoto(); }
  if (field !== "name") return;
  learner.name = event.target.value.trim();
  // The card alone: the field keeps its cursor.
  document.querySelector("#licence-live .lic-card").outerHTML = licenceCard({ name: learner.name, style: "position:relative;zoom:.5;box-shadow:none" });
});
document.addEventListener("change", async event => {
  if (event.target.closest?.("#licence-live")?.querySelector("[data-licence='zoom']") === event.target) { drawPhoto(); setLive(); }
  const file = event.target.id === "licence-file" && event.target.files[0];
  if (!file) return;
  if (file.size > HEAVIEST_PHOTO) { event.target.value = ""; return setLive({ wrong: "large" }); }
  const address = URL.createObjectURL(file);
  const isRead = await loadPhoto(address).then(() => true, () => false);
  URL.revokeObjectURL(address);
  event.target.value = ""; // The same file can be chosen again.
  setLive({ wrong: isRead ? "" : "file" });
});

// The photo follows the pointer as it is, and is drawn as a manga once let go.
const showRawPhoto = () => {
  const shown = document.querySelector("#licence-live .has-photo .lic-photo img");
  if (shown) shown.src = framedPhoto().toDataURL("image/jpeg", 0.8);
};
document.addEventListener("pointerdown", event => {
  const frame = event.target.closest?.("#licence-live .has-photo .lic-photo");
  if (!frame) return;
  event.preventDefault();
  const start = { ...learner, left: event.clientX, top: event.clientY };
  const perPixel = PHOTO.width / frame.getBoundingClientRect().width;
  const scale = Math.max(PHOTO.width / learner.image.width, PHOTO.height / learner.image.height) * learner.zoom;
  const moved = (from, by, room) => room > -1 ? from : Math.min(1, Math.max(0, from + by * perPixel / room));
  const move = ({ clientX, clientY }) => {
    learner.x = moved(start.x, clientX - start.left, PHOTO.width - learner.image.width * scale);
    learner.y = moved(start.y, clientY - start.top, PHOTO.height - learner.image.height * scale);
    showRawPhoto();
  };
  document.addEventListener("pointermove", move);
  document.addEventListener("pointerup", () => { document.removeEventListener("pointermove", move); drawPhoto(); setLive(); }, { once: true });
});
