// The tabs of the page and its sections. The address keeps the choices (?theme=…).

// One control per open decision; `fallback` is the choice shown by default. Tabs by default; `select`
// is a list and `range` a slider, both setting the CSS `variable` at once, without redrawing the page; a choice
// that changes one block alone says how it `redraws` it.
// The fonts tried on the card of the inspection, the same numbers in its four lists.
const CARD_FONTS = { "Fredoka": "24 · Fredoka, the names of the game", "Manrope": "25 · Manrope, the texts of the game", "Overpass": "26 · Overpass, road signs", "B612": "27 · B612, cockpits", "Barlow Condensed": "28 · Barlow Condensed, plates", "Barlow": "29 · Barlow, plates", "Saira": "30 · Saira", "Chakra Petch": "31 · Chakra Petch", "Oxanium": "32 · Oxanium", "Archivo": "33 · Archivo", "Nunito": "60 · Nunito, round and soft", "Baloo 2": "61 · Baloo 2, round and plump", "Lexend": "62 · Lexend, made to be read easily", "Rubik": "63 · Rubik, square with round corners", "Quicksand": "64 · Quicksand, round and thin" };
const VARIANTS = {
  theme: { label: "Style", options: Object.fromEntries(Object.entries(INTERFACE_STYLES).map(([key, style]) => [key, style.title])), fallback: Object.keys(INTERFACE_STYLES)[0] },
  numbers: { label: "Numbers of the class", near: "class", options: { back: "13 · Backs in", straight: "14 · Straight in" }, fallback: "straight" },
  filmcamera: { label: "Camera", near: "film", redraws: () => playPark(), options: { map: "57 · From the map", facing: "58 · Facing the door" }, fallback: "facing" },
  boardline: { label: "Board, border", near: "film", variable: "--board-line", unit: "px", range: { min: 0, max: 10, step: .25 }, fallback: "2.5" },
  boardthick: { label: "Board, thickness", near: "film", redraws: () => redrawBoards(), range: { min: 2, max: 26, step: 1 }, fallback: "6" },
  boardsoft: { label: "Shadow of the board, softness", near: "film", redraws: () => redrawBoards(), range: { min: 0, max: 30, step: 1 }, fallback: "14" },
  robotline: { label: "Robot, border", near: "film", variable: "--robot-line", unit: "px", redraws: () => redrawBoards(), range: { min: 0, max: 8, step: .25 }, fallback: "0" },
  garageline: { label: "Garage, border", near: "film", variable: "--garage-line", unit: "px", range: { min: 0, max: 8, step: .25 }, fallback: "1" },
  filmpace: { label: "Film, speed", near: "film", unit: " ×", range: { min: .5, max: 1.6, step: .05 }, fallback: "1" },
  boardsun: { label: "Sun, how far it comes in", near: "film", redraws: () => redrawBoards(), range: { min: .6, max: 2.8, step: .1 }, fallback: "2.3" },
  boardhaze: { label: "Sun, softness", near: "film", redraws: () => redrawBoards(), range: { min: 0, max: 25, step: 1 }, fallback: "7" },
  cardlayout: { label: "Layout", near: "card", redraws: () => dressCards(), options: Object.fromEntries(Object.entries(CARD_LAYOUTS).map(([key, { name }]) => [key, name])), fallback: "riddle" },
  // Chosen on its board alone.
  cardtimes: { label: "Times of an error", near: "times", redraws: () => dressCards(), options: Object.fromEntries(Object.entries(CARD_TIMES).map(([key, { name }]) => [key, name])), fallback: "none" },
  cardborder: { label: "Border", near: "card", redraws: () => dressCards(), options: CARD_BORDERS, fallback: "gray" },
  classcase: { label: "Title in", near: "card", redraws: () => dressCards(), options: { written: "34 · Small letters", capitals: "35 · Capitals" }, fallback: "written" },
  ...Object.fromEntries([
    ["classfont", "--class-title-font", "Large words, font", "Barlow Condensed"], ["classcountsfont", "--class-counts-font", "Small words, font", "Barlow Condensed"],
    ["cardnumberfont", "--card-number-font", "Number, font", "Fredoka"], ["cardlikefont", "--card-like-font", "Last lines, font", "Nunito"],
  ].map(([key, variable, label, fallback]) => [key, { label, near: "card", select: true, variable, options: CARD_FONTS, fallback }])),
  cardline: { label: "Card, border", near: "card", variable: "--card-line", range: { min: 0, max: 8, step: .25 }, fallback: "2" },
  cardround: { label: "Card, corners", near: "card", variable: "--card-corners", range: { min: 0, max: 6, step: .1 }, fallback: "2.4" },
  cardwidth: { label: "Card, width", near: "card", variable: "--card-width", redraws: () => drawParkNow(), range: { min: 24, max: 38, step: .5 }, fallback: "33" },
  ...Object.fromEntries([
    ["cardtop", "Top → progress", 0, 5, .1, 2], ["cardontitle", "Progress → words", 0, 8, .1, 2.2], ["cardonwords", "Part → words", 0, 6, .1, .4], ["cardonnumber", "Words → number", 0, 8, .1, 1.2],
    ["cardonlike", "Number → last lines", 0, 8, .1, 1], ["cardongo", "Last lines → button", 0, 8, .1, 3], ["cardaside", "Left edge → text", 1, 5, .1, 2.4],
    ["cardtitleline", "Large words, between lines", .8, 1.6, .05, 1.05], ["cardlikeline", "Last lines, between them", .9, 2, .05, 1.3],
  ].map(([key, label, min, max, step, fallback]) => [key, { label, near: "cardspaces", variable: `--${key}`, range: { min, max, step }, fallback: String(fallback) }])),
  ...Object.fromEntries([
    ["cardlead", "Large words", 4, 12, .25, 7.5], ["cardsmall", "Small words", 2.5, 7, .1, 4], ["cardnumber", "Number", 10, 24, .5, 15], ["cardlike", "Last lines", 2, 5, .1, 2.9], ["cardprogress", "Progress, thickness", .4, 2.4, .1, 1],
    ["cardleadweight", "Large words, weight", 600, 800, 100, 800], ["cardsmallweight", "Small words, weight", 600, 800, 100, 600],
  ].map(([key, label, min, max, step, fallback]) => [key, { label, near: "cardsizes", variable: `--${key}`, range: { min, max, step }, fallback: String(fallback) }])),
  classband: { label: "Band", near: "class", options: { amber: "16 · Amber", quiet: "17 · Quiet", grade: "18 · Takes the color of the result" }, fallback: "quiet" },
  classplace: { label: "Place", near: "class", options: { cells: "19 · Words and nine cells", words: "20 · Words alone" }, fallback: "words" },
  classopinion: { label: "Opinion", near: "class", options: { stamp: "21 · A stamp", light: "22 · A light", none: "23 · In the report alone" }, fallback: "stamp" },
  ...Object.fromEntries([
    ["classPanel", "--class-panel", "Panel, width", 40, 65, 1, 52], ["classRobot", "--class-robot", "Robot", 1, 2, 0.05, 1.45],
    ["classBand", "--class-band", "Band, padding", 1, 8, 0.25, 3], ["classTitle", "--class-title", "Title", 5, 14, 0.25, 8], ["classTitleGap", "--class-title-gap", "Title → place", 0, 5, 0.25, 1],
    ["classCountsGap", "--class-counts-gap", "Band → counted", 1, 20, 0.5, 5], ["classCounts", "--class-counts", "What is counted", 3, 8, 0.25, 4.5], ["classNumberGap", "--class-number-gap", "Counted → number", 0, 16, 0.5, 2],
    ["classNumber", "--class-number", "Number", 14, 36, 0.5, 22], ["classLikeGap", "--class-like-gap", "Number → analogy", 0, 12, 0.5, 2], ["classOpinionGap", "--class-opinion-gap", "Analogy → opinion", 0, 12, 0.5, 3],
    ["classGo", "--class-go", "Button, height", 44, 100, 1, 64],
  ].map(([key, variable, label, min, max, step, fallback]) => [key, { label, near: "class", variable, range: { min, max, step }, fallback: String(fallback) }])),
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
// A page opened before the mock-up changed reads it again when the owner comes back to it: its address keeps the
// choices. `touch interface.html` tells it, whatever the file that changed.
const readOn = Date.parse(document.lastModified);
window.addEventListener("focus", async () => {
  const answer = await fetch(location.pathname, { method: "HEAD" }).catch(() => undefined);
  if (Date.parse(answer?.headers.get("Last-Modified")) > readOn) location.reload();
});
// The sections are drawn too late for the browser to go by itself to the one of the address, or back to where a page
// read again was: done after each of the first drawings, unless the owner has scrolled in between.
const isReadAgain = performance.getEntriesByType("navigation")[0]?.type === "reload";
window.addEventListener("pagehide", () => sessionStorage.setItem("mockup-scrolled", scrollY));
let placedAt;
function goToPlace() {
  if (placedAt !== undefined && scrollY !== placedAt) return;
  if (isReadAgain) window.scrollTo(0, Number(sessionStorage.getItem("mockup-scrolled")));
  else if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  placedAt = scrollY;
}
const applyVariables = () => {
  for (const [key, variant] of Object.entries(VARIANTS)) {
    if (variant.variable) document.documentElement.style.setProperty(variant.variable, chosen[key] + (variant.unit ?? ""));
  }
};

// Each section script adds itself: [title, function returning its HTML], in the order of the page.
const SECTIONS = [];

// The controls: those of the whole page at its top, those of one block beside it (`near`), so that what they change
// stays in sight.
function controls(near) {
  const keys = Object.keys(VARIANTS).filter(key => VARIANTS[key].near === near);
  const drawn = key => {
    const { label, range, select, options, unit = "" } = VARIANTS[key];
    if (range) return `<label class="group"><span>${label}</span><input type="range" data-variant="${key}" min="${range.min}" max="${range.max}" step="${range.step}" value="${chosen[key]}"><output>${chosen[key]}${unit}</output></label>`;
    if (select) return `<label class="group"><span>${label}</span><select data-variant="${key}">${Object.entries(options).map(([value, text]) =>
      `<option value="${value}" ${chosen[key] === value ? "selected" : ""}>${text}</option>`).join("")}</select></label>`;
    return `<div class="group"><span>${label}</span>${Object.entries(options).map(([value, text]) =>
      `<button type="button" data-variant="${key}" data-value="${value}" aria-pressed="${chosen[key] === value}">${text}</button>`).join("")}</div>`;
  };
  const sliders = keys.filter(key => VARIANTS[key].range);
  return keys.filter(key => !sliders.includes(key)).map(drawn).join("")
    + (sliders.length ? `<hr>${sliders.map(drawn).join("")}<div class="group"><button type="button" data-reset="${near}">Reset the sliders</button></div>` : "");
}

function render() {
  for (const key of Object.keys(VARIANTS)) document.documentElement.dataset[key] = chosen[key];
  applyVariables();
  document.getElementById("tabs").innerHTML = controls();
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

document.addEventListener("click", event => {
  const { variant, value } = event.target.dataset ?? {};
  if (!variant || value === undefined) return;
  chosen[variant] = value;
  keepInAddress();
  if (!VARIANTS[variant].redraws) { render(); return; }
  for (const tab of document.querySelectorAll(`button[data-variant="${variant}"]`)) tab.setAttribute("aria-pressed", tab.dataset.value === value);
  VARIANTS[variant].redraws();
});
// The sliders of a block back to their first values, without redrawing the page.
document.addEventListener("click", event => {
  const { reset } = event.target.dataset ?? {};
  if (!reset) return;
  const keys = SLIDERS.filter(key => VARIANTS[key].near === reset);
  for (const key of keys) {
    chosen[key] = VARIANTS[key].fallback;
    const slider = document.querySelector(`input[data-variant="${key}"]`);
    slider.value = chosen[key];
    slider.nextElementSibling.value = chosen[key] + (VARIANTS[key].unit ?? "");
  }
  keepInAddress();
  applyVariables();
  keys.forEach(key => VARIANTS[key].redraws?.());
});
// A list fires "input" too; so does a slider, at every step of its move.
document.addEventListener("input", event => {
  const { variant } = event.target.dataset ?? {};
  if (!variant) return;
  chosen[variant] = event.target.value;
  if (VARIANTS[variant].range) event.target.nextElementSibling.value = chosen[variant] + (VARIANTS[variant].unit ?? "");
  keepInAddress();
  applyVariables();
  VARIANTS[variant].redraws?.();
});
document.getElementById("file-warning").hidden = location.protocol !== "file:";
