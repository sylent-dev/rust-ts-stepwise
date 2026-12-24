// Section: the diploma, a licence to drive the robot, once every level is done (step 27i). Still open:
// how it says that the 70 levels are done, the drawing of the photo and what is behind the learner, the
// height of the floor behind them and the robot, and the panel that asks the name and the photo.
const titlesOf = table => Object.fromEntries(Object.entries(table).map(([key, { title }]) => [key, title]));
Object.assign(VARIANTS, {
  seventy: { label: "The 70 levels", options: titlesOf(SEVENTY), fallback: "side" },
  seventySize: { label: "Size of the small text", range: { min: 11, max: 26, step: 1 }, unit: "px", variable: "--seventy-size", fallback: "17" },
  photo: { label: "Photo", options: { ...titlesOf(CARTOONS), asIs: "As it is", robot: "No photo" }, fallback: "anime" },
  photoBack: { label: "Behind the learner", options: { wall: "40 · Wall of the game", own: "Their own background" }, fallback: "wall" },
  robotFloor: { label: "Height of the floor", range: { min: 40, max: 130, step: 2 }, unit: "px", variable: "--robot-floor", fallback: "74" },
});
for (const key of ["seventy", "seventySize", "photo", "photoBack", "robotFloor"]) {
  chosen[key] = accepts(VARIANTS[key], params.get(key)) ? params.get(key) : VARIANTS[key].fallback;
}

const pickButton = (variant, value, content, title) =>
  `<button type="button" data-pick="${variant}" data-pick-value="${value}" aria-pressed="${chosen[variant] === value}">${content}<span>${title}</span></button>`;
const diplomaSheets = () => `
  <h3>The 70 levels, on the card</h3>
  <div class="diploma-board">${Object.entries(SEVENTY).map(([key, { title }]) => pickButton("seventy", key, `<div class="diploma-small">${licenceCard({ name: learner.name, seventy: key })}</div>`, title)).join("")}</div>
  <h3>The photo</h3>
  ${[["own", "their own background"], ["wall", "the wall of the game"]].map(([back, behind]) => `<div class="diploma-board">${["asIs", ...Object.keys(CARTOONS)].map(key =>
    `<button type="button" data-pick="photo" data-pick-value="${key}" data-pick-back="${back}" aria-pressed="${chosen.photo === key && chosen.photoBack === back}"><div class="diploma-frame">${licencePhoto(key, back)}</div><span>${VARIANTS.photo.options[key]}<br>${behind}</span></button>`).join("")}${
    back === "wall" ? pickButton("photo", "robot", `<div class="diploma-frame">${licencePhoto("robot")}</div>`, "No photo") : ""}</div>`).join("")}
  <h3 id="diploma-large">The sheet</h3>
  <p class="motion-intro">${SEVENTY[chosen.seventy].title}. ${SEVENTY[chosen.seventy].says}</p>
  <div class="page-row diploma-slots">
    <div class="page-slot"><span>In English, with the name and the photo of the panel below</span>${appDiploma({ name: learner.name, photo: learner.removed ? "robot" : chosen.photo })}</div>
    <div class="page-slot"><span>In French, with a long name and accents</span>${appDiploma({ language: "fr", name: "Zoé-Françoise Lefèvre-Nuñez" })}</div>
  </div>`;

const LAST_OF_ALL = { number: 70, level: "Escape the maze", maps: 3, used: ["function", "while", "if", "not", "front_is_clear()", "turn_right()", "forward()"], lines: 16, steps: 84, licence: true };
const overLastLevel = panel => successOver(panel, { chapter: "Challenges", title: "Escape the maze", number: 70 });

SECTIONS.push(["Diploma", () => `
  <p class="motion-intro">A licence to drive the robot, on one A4 sheet, to download as a PDF once the 70 levels are done. Click a small card or a photo to see it on the sheet. The person of the photo is drawn: choose a photo of yours in the panel at the end of this section to try it. It stays in your browser, and goes away with a reload. The wall behind the person needs the network the first time, to download the tool that cuts them out.</p>
  <div id="diploma-sheets">${diplomaSheets()}</div>
  <h3 id="diploma-panel">The panel of the licence</h3>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the last of the 70 levels done: the main button leads to the licence</span>${overLastLevel(appSuccess(LAST_OF_ALL))}</div>
    <div class="page-slot"><span>1280 × 720, the licence: type a name, choose a photo, drag it on the card and zoom</span>${overLastLevel(appLicenceForm())}</div>
  </div>`]);

const refreshCard = () => { document.getElementById("licence-preview").innerHTML = licencePreview(); };
// Draws the photos again, shows them as soon as they are drawn, then again once they are cut out.
const redrawPhotos = () => {
  const cut = drawPhotos().catch(() => {});
  refreshDiplomas();
  return cut.then(refreshDiplomas);
};
const refreshDiplomas = () => {
  if (!document.getElementById("diploma-sheets")) return; // The page isn't drawn yet.
  document.getElementById("diploma-sheets").innerHTML = diplomaSheets();
  document.getElementById("licence-photo-row").innerHTML = licencePhotoRow();
  document.getElementById("licence-preview").classList.toggle("has-photo", !learner.removed);
  refreshCard();
};

document.addEventListener("click", event => {
  const pick = event.target.closest?.("[data-pick]");
  if (pick) {
    const choose = (variant, value) => document.querySelector(`#tabs [data-variant="${variant}"][data-value="${value}"]`).click();
    if (pick.dataset.pickBack) choose("photoBack", pick.dataset.pickBack);
    choose(pick.dataset.pick, pick.dataset.pickValue);
  }
  const action = event.target.closest?.("[data-licence]")?.dataset.licence;
  if (action === "choose") document.getElementById("licence-file").click();
  if (action === "remove") { learner.removed = true; refreshDiplomas(); }
});
document.addEventListener("input", event => {
  if (event.target.id === "licence-name") { learner.name = event.target.value.trim(); refreshCard(); }
  if (event.target.dataset?.licence === "zoom") { learner.zoom = Number(event.target.value); showRawPhoto(); }
});
document.addEventListener("change", async event => {
  if (event.target.id === "licence-name") refreshDiplomas();
  if (event.target.dataset?.licence === "zoom") redrawPhotos();
  const file = event.target.id === "licence-file" && event.target.files[0];
  if (!file) return;
  const address = URL.createObjectURL(file);
  await loadPhoto(address).then(() => { learner.removed = false; }).catch(() => {});
  URL.revokeObjectURL(address);
  redrawPhotos();
});

// The photo follows the pointer as it is, and is drawn as a cartoon once let go.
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
  document.addEventListener("pointerup", () => { document.removeEventListener("pointermove", move); redrawPhotos(); }, { once: true });
});
diplomaLoaded.then(() => document.fonts.ready).then(redrawPhotos);
