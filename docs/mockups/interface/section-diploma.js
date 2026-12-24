// Section: the diploma, a licence to drive the robot, once every level is done (step 27i). Still open: where
// the learner finds it again on the home screen, and the panel that asks the name and the photo.
VARIANTS.licencePlace = { label: "The licence, found again", options: Object.fromEntries(Object.entries(LICENCE_PLACES).map(([key, { title }]) => [key, title])), fallback: "path" };
chosen.licencePlace = accepts(VARIANTS.licencePlace, params.get("licencePlace")) ? params.get("licencePlace") : VARIANTS.licencePlace.fallback;

const LAST_OF_ALL = { number: 70, level: "Escape the maze", maps: 3, used: ["function", "while", "if", "not", "front_is_clear()", "turn_right()", "forward()"], lines: 16, steps: 84, licence: true };
const overLastLevel = panel => successOver(panel, { chapter: "Challenges", title: "Escape the maze", number: 70 });
const licenceSheets = () => `
  <div class="page-slot"><span>In English, with the name and the photo of the panel</span>${appDiploma({ name: learner.name })}</div>
  <div class="page-slot"><span>In French, with a long name and accents, without a photo</span>${appDiploma({ language: "fr", name: "Zoé-Françoise Lefèvre-Nuñez", photo: false })}</div>`;

SECTIONS.push(["Diploma", () => `
  <p class="motion-intro">A licence to drive the robot, on one A4 sheet, to download as a PDF once the 70 levels are done.</p>
  <h3>To find it again, on the home screen</h3>
  <p class="motion-intro">${LICENCE_PLACES[chosen.licencePlace].title}. ${LICENCE_PLACES[chosen.licencePlace].says}</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the 70 levels done</span>${homeWindow({ game: true, chosen: 70, done: 70, open: 70, partial: 70, licence: chosen.licencePlace })}</div>
    <div class="page-slot"><span>1280 × 720, level 66 to play</span>${homeWindow({ game: true, chosen: 66, done: 65, open: 66, partial: 66, licence: chosen.licencePlace })}</div>
  </div>
  <h3>The panel of the licence</h3>
  <p class="motion-intro">The person of the photo is drawn: choose a photo of yours to try it. It stays in your browser, and goes away with a reload.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the last of the 70 levels done: the main button leads to the licence</span>${overLastLevel(appSuccess(LAST_OF_ALL))}</div>
    <div class="page-slot"><span>1280 × 720, the licence: type a name, choose a photo, drag it on the card and zoom</span>${overLastLevel(appLicenceForm())}</div>
  </div>
  <h3>The sheet</h3>
  <div class="page-row diploma-slots" id="licence-sheets">${licenceSheets()}</div>`]);

const refreshCard = () => { document.getElementById("licence-preview").innerHTML = licencePreview(); };
const refreshLicence = () => {
  document.getElementById("licence-sheets").innerHTML = licenceSheets();
  document.getElementById("licence-photo-row").innerHTML = licencePhotoRow();
  document.getElementById("licence-preview").classList.toggle("has-photo", !learner.removed);
  refreshCard();
};

document.addEventListener("click", event => {
  const action = event.target.closest?.("[data-licence]")?.dataset.licence;
  if (action === "choose") document.getElementById("licence-file").click();
  if (action === "remove") { learner.removed = true; refreshLicence(); }
});
document.addEventListener("input", event => {
  if (event.target.id === "licence-name") { learner.name = event.target.value.trim(); refreshCard(); }
  if (event.target.dataset?.licence === "zoom") { learner.zoom = Number(event.target.value); showRawPhoto(); }
});
document.addEventListener("change", async event => {
  if (event.target.id === "licence-name") refreshLicence();
  if (event.target.dataset?.licence === "zoom") { drawPhoto(); refreshLicence(); }
  const file = event.target.id === "licence-file" && event.target.files[0];
  if (!file) return;
  const address = URL.createObjectURL(file);
  await loadPhoto(address).catch(() => {});
  URL.revokeObjectURL(address);
  refreshLicence();
});

// The photo follows the pointer as it is, and is drawn as a manga once let go.
const showRawPhoto = () => {
  const shown = document.querySelector("#licence-preview .lic-photo:not(.is-robot) img");
  if (shown) shown.src = framedPhoto().toDataURL("image/jpeg", 0.8);
};
document.addEventListener("pointerdown", event => {
  const frame = event.target.closest?.("#licence-preview.has-photo .lic-photo");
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
  document.addEventListener("pointerup", () => { document.removeEventListener("pointermove", move); drawPhoto(); refreshLicence(); }, { once: true });
});
