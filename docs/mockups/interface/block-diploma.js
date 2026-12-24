// The diploma of the game (step 27i): a licence to drive the robot, a card on an A4 sheet in landscape,
// 1123 × 794 pixels at 96 per inch (decided on 2026-12-24, over twenty looks). Its photo is drawn by
// block-diploma-photo.js, and its 70 by block-diploma-seventy.js.

const SHEET = { width: 1123, height: 794 };

const DIPLOMA_TEXTS = {
  en: {
    title: "Robot driving licence", name: "Name", since: "Passed on", date: "21 January 2027", until: "Valid until", next: "the next level",
    vehicle: "Vehicle", robot: "1 robot", number: "Number", drives: "Drives with", small: "Valid on every map. Not valid on the road.",
    levels: "Levels", allOfThem: "70 out of 70", completed: "70 levels completed",
  },
  fr: {
    title: "Permis de conduire un robot", name: "Nom", since: "Obtenu le", date: "21 janvier 2027", until: "Valable jusqu’au", next: "prochain niveau",
    vehicle: "Véhicule", robot: "1 robot", number: "Numéro", drives: "Conduit avec", small: "Valable sur toutes les cartes. Pas sur la route.",
    levels: "Niveaux", allOfThem: "70 sur 70", completed: "70 niveaux réussis",
  },
};

const safeText = text => text.replace(/[&<>"]/g, sign => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[sign]);

// The size of a line in Fredoka, smaller when it is longer than its `room`.
const diplomaPen = document.createElement("canvas").getContext("2d");
function fittedSize(text, weight, size, room) {
  diplomaPen.font = `${weight} ${size}px Fredoka`;
  return Math.min(size, size * room / Math.max(1, diplomaPen.measureText(text).width));
}

let sheetsDrawn = 0;
// The floor of the map, its cells `cell` pixels wide, one of them starting at `x`, each cut in 16 small
// tiles as tiles/draw-floor.js draws them. The lines stay thin whatever the size of the cells.
function sheetFloor(cell, x) {
  const id = `diploma-floor-${sheetsDrawn += 1}`;
  const path = steps => steps.map(step => `M${step} 0v${2 * cell}M0 ${step}h${2 * cell}`).join("");
  return `<pattern id="${id}" width="${2 * cell}" height="${2 * cell}" patternUnits="userSpaceOnUse" patternTransform="translate(${x} 0)">
    <rect width="${2 * cell}" height="${2 * cell}" fill="${FLOORS.white.base}"/>
    <path d="M0 0h${cell}v${cell}h${-cell}zM${cell} ${cell}h${cell}v${cell}h${-cell}z" fill="${INK}" opacity=".035"/>
    <path d="${path([1, 2, 3, 5, 6, 7].map(step => step * cell / 4))}" stroke="${INK}" opacity=".09"/>
    <path d="${path([0, cell])}" stroke="${INK}" stroke-width="2" opacity=".2"/></pattern>
    <rect width="100%" height="100%" fill="url(#${id})"/>`;
}

// The number of the licence: the levels, the initials and the day.
const numberOf = name => `70-${name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().split(/[^A-Z]+/).filter(Boolean).map(word => word[0]).slice(0, 3).join("") || "SW"}-210127`;
// The two lines that a machine would read, but for one that only reads programs.
function machineLines(name) {
  const plain = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]+/g, "<").replace(/^</, "").slice(0, 29);
  return [`R<STEPWISE<<${plain}`, "70<LEVELS<<11<CHAPTERS<<2027<01<21"].map(row => `<p>${safeText(row.padEnd(41, "<"))}</p>`).join("");
}
const wordChips = () => ["repeat", "if", "while", "let", "function"].map((word, index) => `<i><u>${"ABCDE"[index]}</u>${word}</i>`).join("");

// The card, 960 × 605 pixels, in the proportions of a card of a wallet. Without a name, a dotted line
// takes its place, to write on once printed.
function licenceCard({ language = "en", name, photo = chosen.photo, seventy = chosen.seventy, style = "" }) {
  const texts = DIPLOMA_TEXTS[language];
  const { card, head, field: more } = SEVENTY[seventy];
  const field = (label, value) => `<div class="lic-field"><small>${label}</small><b>${value}</b></div>`;
  return `<div class="lic-card" style="${style}">
    <div class="lic-head"><span style="font-size:${fittedSize(texts.title, 600, 54, head ? 630 : 760)}px">${texts.title}</span>${head?.(texts.completed) ?? ""}<img src="world-elements/daylight/logo.svg" alt=""></div>
    ${licencePhoto(photo)}
    <div class="lic-machine">${machineLines(name)}</div>
    ${card?.(texts.completed) ?? ""}
    <div class="lic-fields${more ? " has-levels" : ""}">
      <div class="lic-field is-name"><small>${texts.name}</small>${name ? `<b style="font-size:${fittedSize(name, 600, 62, 584)}px">${safeText(name)}</b>` : "<b class=\"is-empty\"></b>"}</div>
      ${field(texts.since, texts.date)}${field(texts.until, texts.next)}${more ? field(texts.levels, texts.allOfThem) : ""}
      ${field(texts.vehicle, texts.robot)}${field(texts.number, numberOf(name))}
      <div class="lic-field is-wide"><small>${texts.drives}</small><p class="lic-chips">${wordChips()}</p></div>
    </div>
  </div>`;
}

const appDiploma = options => `<div class="diploma">
  <svg class="diploma-drawing" viewBox="0 0 ${SHEET.width} ${SHEET.height}">${sheetFloor(SHEET.height / 6, 32)}<path d="M-70 350H1200" stroke="${PAINTS.yellow}" stroke-width="112"/></svg>
  ${licenceCard({ ...options, style: "left:81.5px;top:62px" })}
  <p class="diploma-small-print">${DIPLOMA_TEXTS[options.language ?? "en"].small}</p>
</div>`;
