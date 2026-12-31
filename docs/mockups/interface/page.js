// The tabs of the page and its sections. The address keeps the choices (?theme=…).

// One control per open decision; `fallback` is the choice shown by default. Tabs by default; `select`
// is a list and `range` a slider, both setting the CSS `variable` at once, without redrawing the page.
const VARIANTS = {
  theme: { label: "Style", options: Object.fromEntries(Object.entries(INTERFACE_STYLES).map(([key, style]) => [key, style.title])), fallback: Object.keys(INTERFACE_STYLES)[0] },
  // Step 27l, in the section The contents in the drawer of the manual.
  menuAmber: { label: "Section in its menu: amber", range: { min: 0, max: 100, step: 5 }, unit: "%", variable: "--menu-amber", fallback: "100" },
  menuGray: { label: "Menu: darker or lighter", range: { min: -12, max: 12, step: 1 }, variable: "--menu-gray", fallback: "0" },
  menuPart: { label: "Part pointed at: darker or lighter", range: { min: -15, max: 15, step: 1 }, variable: "--menu-part", fallback: "-9" },
  menuPartAmber: { label: "Part pointed at: amber", range: { min: 0, max: 100, step: 5 }, unit: "%", variable: "--menu-part-amber", fallback: "0" },
  dot: { label: "Dot on what the level teaches", options: { off: "Without", on: "With" }, fallback: "off" },
  hint: { label: "F1 in the status bar", options: { off: "Without", on: "With" }, fallback: "off" },
  rail: { label: "Width of the column", range: { min: 44, max: 68, step: 1 }, unit: "px", variable: "--list-rail", fallback: "58" },
  gray: { label: "Gray of the column", range: { min: 0, max: 20, step: 0.5 }, unit: "%", variable: "--list-gray", fallback: "2" },
  row: { label: "Height of a row", range: { min: 44, max: 61, step: 1 }, unit: "px", variable: "--list-row", fallback: "61" },
  picture: { label: "Squares", range: { min: 18, max: 40, step: 1 }, unit: "px", variable: "--list-picture", fallback: "34" },
  corner: { label: "Their corners", range: { min: 0, max: 14, step: 1 }, unit: "px", variable: "--picture-corner", fallback: "4" },
  outline: { label: "Their outline", range: { min: 1, max: 5, step: 0.25 }, unit: "px", variable: "--picture-outline", fallback: "3.25" },
  drawing: { label: "Drawings in the squares, in %", range: { min: 50, max: 150, step: 5 }, variable: "--picture-drawing", fallback: "70" },
  menu: { label: "Corners of the menu", range: { min: 0, max: 20, step: 1 }, unit: "px", variable: "--menu-corner", fallback: "2" },
};

const SLIDERS = Object.keys(VARIANTS).filter(key => VARIANTS[key].range);

const params = new URLSearchParams(location.search);
const accepts = (variant, value) => variant.range
  ? value !== null && Number(value) >= variant.range.min && Number(value) <= variant.range.max
  : value in variant.options;
const chosen = Object.fromEntries(Object.entries(VARIANTS).map(([key, variant]) =>
  [key, accepts(variant, params.get(key)) ? params.get(key) : variant.fallback]));

// The address keeps the choices, and the log of the server (serve.py, on this computer) gets them once they
// settle, so that Claude Code reads there what the owner has left on the page.
let settling;
const keepInAddress = () => {
  history.replaceState(null, "", "?" + new URLSearchParams(chosen) + location.hash);
  clearTimeout(settling);
  settling = setTimeout(() => fetch(location.href, { method: "HEAD" }).catch(() => {}), 600);
};
const applyVariables = () => {
  for (const [key, variant] of Object.entries(VARIANTS)) {
    if (variant.variable) document.documentElement.style.setProperty(variant.variable, chosen[key] + (variant.unit ?? ""));
  }
};

// Each section script adds itself: [title, function returning its HTML], in the order of the page.
const SECTIONS = [];

function render() {
  for (const key of Object.keys(VARIANTS)) document.documentElement.dataset[key] = chosen[key];
  applyVariables();
  document.getElementById("tabs").innerHTML = Object.entries(VARIANTS).map(([key, variant]) => variant.range
    ? `<label class="group"><span>${variant.label}</span><input type="range" data-variant="${key}" min="${variant.range.min}" max="${variant.range.max}" step="${variant.range.step}" value="${chosen[key]}"><output>${chosen[key]}${variant.unit ?? ""}</output></label>`
    : variant.select
    ? `<label class="group"><span>${variant.label}</span><select data-variant="${key}">${Object.entries(variant.options).map(([value, label]) =>
      `<option value="${value}" ${chosen[key] === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>`
    : `<div class="group"><span>${variant.label}</span>${Object.entries(variant.options).map(([value, label]) =>
      `<button type="button" data-variant="${key}" data-value="${value}" aria-pressed="${chosen[key] === value}">${label}</button>`).join("")}</div>`).join("")
    + (SLIDERS.length ? `<div class="group"><button type="button" data-reset>Reset the sliders</button></div>` : "");
  const style = INTERFACE_STYLES[chosen.theme];
  // A tab clicked draws the page again where it is read: the page keeps its height until the drawings
  // of the new one have theirs, so that the scroll is never brought back to the top.
  const sheet = document.getElementById("sheet");
  const scrolled = window.scrollY;
  sheet.style.minHeight = `${sheet.offsetHeight}px`;
  sheet.innerHTML = `
    <header class="page-header"><h1>Interface · ${style.title}</h1><p>${style.text}</p></header>
    ${SECTIONS.length > 10 ? `<nav class="page-contents" aria-label="Sections">${SECTIONS.map(([title], index) =>
      `<a href="#section-${index + 1}">${index + 1}. ${title}</a>`).join("")}</nav>` : ""}
    ${SECTIONS.map(([title, content], index) => `<section class="page-section" id="section-${index + 1}"><h2>${index + 1}. ${title}</h2>${content()}</section>`).join("")}`;
  window.scrollTo(0, scrolled);
  Promise.all([...sheet.querySelectorAll("img")].map(image => image.decode().catch(() => {}))).then(() => { sheet.style.minHeight = ""; });
}

document.getElementById("tabs").addEventListener("click", event => {
  const { variant, value } = event.target.dataset;
  if (!variant || value === undefined) return;
  chosen[variant] = value;
  keepInAddress();
  render();
});
// Every slider back to its first value, without redrawing the page.
document.getElementById("tabs").addEventListener("click", event => {
  if (!("reset" in event.target.dataset)) return;
  for (const key of SLIDERS) {
    chosen[key] = VARIANTS[key].fallback;
    const slider = document.querySelector(`#tabs input[data-variant="${key}"]`);
    slider.value = chosen[key];
    slider.nextElementSibling.value = chosen[key] + (VARIANTS[key].unit ?? "");
  }
  keepInAddress();
  applyVariables();
});
// A list fires "input" too; so does a slider, at every step of its move.
document.getElementById("tabs").addEventListener("input", event => {
  const { variant } = event.target.dataset;
  if (!variant) return;
  chosen[variant] = event.target.value;
  if (VARIANTS[variant].range) event.target.nextElementSibling.value = chosen[variant] + (VARIANTS[variant].unit ?? "");
  keepInAddress();
  applyVariables();
});
document.getElementById("file-warning").hidden = location.protocol !== "file:";
