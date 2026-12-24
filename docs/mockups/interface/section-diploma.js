// Section: the diploma, once every level is done (step 27i). Its controls: the look, the floor, a font
// for the title and one for the name, and a field to type a name.
Object.assign(VARIANTS, {
  diploma: { label: "Diploma", options: Object.fromEntries(Object.entries(DIPLOMA_LOOKS).map(([key, { title }]) => [key, title])), fallback: "zoom" },
  diplomaFloor: { label: "Floor", options: { tiles: "16 tiles per cell", cells: "Cells alone", plain: "Plain" }, fallback: "tiles" },
  titleFont: { label: "Font of the title", select: true, options: fontChoices(), fallback: "drawn" },
  nameFont: { label: "Font of the name", select: true, options: fontChoices(), fallback: "drawn" },
});
for (const key of ["diploma", "diplomaFloor", "titleFont", "nameFont"]) {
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
  <p class="motion-intro">One A4 sheet, to download as a PDF once the 70 levels are done. Click a small sheet to see it large. The two lists at the top of the page try a font on the title and on the name, over the one that each look comes with.</p>
  <label class="diploma-typed">Name <input type="text" id="diploma-typed" maxlength="40" value="${safeText(diplomaTyped)}"></label>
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
