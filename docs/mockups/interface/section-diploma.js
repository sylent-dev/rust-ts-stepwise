// Section: the diploma, a licence to drive the robot, once every level is done (step 27i). Its controls:
// the look, how the photo is drawn, a font for the title and one for the name, a field to type a name
// and one to choose a photo.
Object.assign(VARIANTS, {
  diploma: { label: "Licence", options: Object.fromEntries(Object.entries(DIPLOMA_LOOKS).map(([key, { title }]) => [key, title])), fallback: "straight" },
  photo: { label: "Photo", options: { photo: "As it is", inks: "Two inks", tiles: "In tiles", robot: "No photo: the robot" }, fallback: "photo" },
  titleFont: { label: "Font of the title", select: true, options: fontChoices(), fallback: "drawn" },
  nameFont: { label: "Font of the name", select: true, options: fontChoices(), fallback: "drawn" },
});
for (const key of ["diploma", "photo", "titleFont", "nameFont"]) {
  chosen[key] = accepts(VARIANTS[key], params.get(key)) ? params.get(key) : VARIANTS[key].fallback;
}

let diplomaTyped = "Camille Moreau";
const diplomaSheets = () => `
  <div class="diploma-board">${Object.entries(DIPLOMA_LOOKS).map(([key, { title }]) =>
    `<button type="button" data-diploma="${key}" aria-pressed="${key === chosen.diploma}"><span class="diploma-small">${appDiploma({ look: key, name: diplomaTyped })}</span><span>${title}</span></button>`).join("")}</div>
  <h3 id="diploma-large">${DIPLOMA_LOOKS[chosen.diploma].title}</h3>
  <p class="motion-intro">${DIPLOMA_LOOKS[chosen.diploma].says}</p>
  <div class="page-row diploma-slots">
    <div class="page-slot"><span>In English, with the name typed above</span>${appDiploma({ name: diplomaTyped })}</div>
    <div class="page-slot"><span>In French, with a long name and accents</span>${appDiploma({ language: "fr", name: "Zoé-Françoise Lefèvre-Nuñez" })}</div>
  </div>`;
const refreshDiplomas = () => { document.getElementById("diploma-sheets").innerHTML = diplomaSheets(); };

SECTIONS.push(["Diploma", () => `
  <p class="motion-intro">A licence to drive the robot, on one A4 sheet, to download as a PDF once the 70 levels are done. Click a small sheet to see it large. The person of the photo is drawn: choose a photo of yours to try it, it stays on this page, in your browser, and goes away with a reload.</p>
  <div class="diploma-typed"><label>Name <input type="text" id="diploma-typed" maxlength="40" value="${safeText(diplomaTyped)}"></label>
    <label>Photo <input type="file" id="diploma-photo" accept="image/*"></label></div>
  <div id="diploma-sheets">${diplomaSheets()}</div>`]);

document.addEventListener("click", event => {
  const small = event.target.closest?.("[data-diploma]");
  if (!small) return;
  document.querySelector(`#tabs [data-variant="diploma"][data-value="${small.dataset.diploma}"]`).click();
  document.getElementById("diploma-large").scrollIntoView({ block: "center" });
});
document.addEventListener("input", event => {
  if (event.target.id === "diploma-typed") diplomaTyped = event.target.value.trim() || "Camille Moreau";
  if (event.target.id === "diploma-typed" || event.target.dataset?.variant?.endsWith("Font")) refreshDiplomas();
});
document.addEventListener("change", async event => {
  const file = event.target.id === "diploma-photo" && event.target.files[0];
  if (!file) return;
  const address = URL.createObjectURL(file);
  await loadPhoto(address).catch(() => {});
  URL.revokeObjectURL(address);
  refreshDiplomas();
});
