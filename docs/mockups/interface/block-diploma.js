// The diploma of the game (step 27i): one A4 sheet in landscape, 1123 × 794 pixels at 96 per inch.
// What the looks share: the texts, the fonts, the floor, a line of text fitted in its room. The looks
// are in block-diploma-calm.js, -high.js, -explosive.js and -fun.js, while the owner chooses one.

const SHEET = { width: 1123, height: 794 };

// The texts in the two languages of the game.
const DIPLOMA_TEXTS = {
  en: {
    title: "Diploma", to: "Awarded by the robot to", date: "21 January 2027", count: "70 levels done",
    said: "for guiding the robot through all 70 levels of Stepwise, from <b>First steps</b> to <b>Escape the maze</b>.",
    well: "Well done!",
    licence: { title: "Robot driving licence", name: "Name", vehicle: "Vehicle", robot: "1 robot, 2 tracks", since: "Since", levels: "Levels", drives: "Drives with", small: "Valid on every map. Not valid on the road." },
    arcade: { clear: "LEVEL 70 CLEAR!", player: "PLAYER 1", levels: "LEVELS", chapters: "CHAPTERS", bugs: "BUGS", fixed: "ALL FIXED" },
  },
  fr: {
    title: "Diplôme", to: "Remis par le robot à", date: "21 janvier 2027", count: "70 niveaux réussis",
    said: "pour avoir guidé le robot dans les 70 niveaux de Stepwise, de <b>Premiers pas</b> jusqu’au <b>Labyrinthe</b>.",
    well: "Bravo !",
    licence: { title: "Permis de conduire un robot", name: "Nom", vehicle: "Véhicule", robot: "1 robot, 2 chenilles", since: "Depuis le", levels: "Niveaux", drives: "Conduit avec", small: "Valable sur toutes les cartes. Pas sur la route." },
    arcade: { clear: "NIVEAU 70 RÉUSSI !", player: "JOUEUR 1", levels: "NIVEAUX", chapters: "CHAPITRES", bugs: "BUGS", fixed: "TOUS CORRIGÉS" },
  },
};

// The fonts to try, the calm ones first: all under the SIL Open Font License or, for some, the Apache
// License, loaded from Google Fonts while the owner chooses, but the three of the game.
const DIPLOMA_FONTS = {
  fredoka: ["Fredoka", 600], manrope: ["Manrope", 800], code: ["Source Code Pro", 700], bricolage: ["Bricolage Grotesque", 800],
  baloo: ["Baloo 2", 800], sniglet: ["Sniglet", 800], grandstander: ["Grandstander", 800], unbounded: ["Unbounded", 800],
  lilita: ["Lilita One", 400], titan: ["Titan One", 400], bagel: ["Bagel Fat One", 400], dela: ["Dela Gothic One", 400], bungee: ["Bungee", 400],
  shantell: ["Shantell Sans", 800], gluten: ["Gluten", 700], caveat: ["Caveat Brush", 400], marker: ["Permanent Marker", 400], knewave: ["Knewave", 400], pacifico: ["Pacifico", 400],
  wet: ["Rubik Wet Paint", 400], climate: ["Climate Crisis", 400], kablammo: ["Kablammo", 400], maze: ["Rubik Maze", 400],
  pixelify: ["Pixelify Sans", 700], handjet: ["Handjet", 800], press: ["Press Start 2P", 400],
};
const fontChoices = () => ({ drawn: "As drawn", ...Object.fromEntries(Object.entries(DIPLOMA_FONTS).map(([key, [family]]) => [key, family])) });

const diplomaLoaded = Promise.all(Object.values(DIPLOMA_FONTS).map(([family, weight]) =>
  document.fonts.load(`${weight} 40px "${family}"`, "Aéô").catch(() => {})));

// Each look: { title, says, fonts: { title, name }, draw(texts, name, font) }, by its key.
const DIPLOMA_LOOKS = {};

const safeText = text => text.replace(/[&<>"]/g, sign => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[sign]);
const picture = (name, x, y, size, turn = 0, height = size) =>
  `<image href="world-elements/daylight/${name}.svg" x="${x - size / 2}" y="${y - height / 2}" width="${size}" height="${height}"${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ""}/>`;
// The head with its cap, by the middle of its body rather than of its drawing, which the cap makes taller.
const graduate = (x, y, size, turn = 0) => picture("logo-graduate", x, y - size * 0.14, size, turn);

const diplomaPen = document.createElement("canvas").getContext("2d");
const fontOf = key => DIPLOMA_FONTS[key];
function measureLine(text, key, size) {
  const [family, weight] = fontOf(key);
  diplomaPen.font = `${weight} ${size}px "${family}"`;
  return { width: diplomaPen.measureText(text).width, capital: diplomaPen.measureText("H").actualBoundingBoxAscent };
}
const fittedSize = (text, key, size, room) => Math.min(size, size * room / measureLine(text, key, size).width);

// A line of text whose capitals are centered on `middle`, smaller when it is longer than its `room`.
function line(text, { font, size, room = Infinity, x, middle, anchor = "start", fill = "var(--diploma-ink)", more = "" }) {
  const fitted = fittedSize(text, font, size, room);
  const [family, weight] = fontOf(font);
  return `<text x="${x}" y="${middle + measureLine(text, font, fitted).capital / 2}" text-anchor="${anchor}" fill="${fill}" style="font:${weight} ${fitted}px '${family}'" ${more}>${safeText(text)}</text>`;
}

// A text on several lines, at its place, over the drawing.
const words = (left, top, width, text, style = "") =>
  `<div class="diploma-words" style="left:${left}px;top:${top}px;width:${width}px;${style}">${text}</div>`;
const brand = (left, top, style = "") =>
  `<div class="diploma-brand" style="left:${left}px;top:${top}px;${style}"><img src="world-elements/daylight/logo.svg" alt="">stepwise</div>`;

// The floor of the map under the whole sheet, its cells `cell` pixels wide, one of them starting at
// `x`, `y`: the checkerboard and the 16 small tiles of a cell, as tiles/draw-floor.js draws them, the
// cells alone, or nothing, as the tab says. The lines stay thin whatever the size of the cells.
let sheetsDrawn = 0;
function sheetFloor(cell, x = 0, y = 0, floor = chosen.diplomaFloor) {
  const { base, line: edge } = FLOORS.white;
  if (floor === "plain") return `<rect width="100%" height="100%" fill="${base}"/>`;
  const id = `diploma-floor-${sheetsDrawn += 1}`;
  const quarter = cell / 4;
  const fine = floor === "tiles"
    ? `<path d="M0 0h${cell}v${cell}h${-cell}zM${cell} ${cell}h${cell}v${cell}h${-cell}z" fill="${INK}" opacity=".035"/>
       <path d="${[1, 2, 3, 5, 6, 7].map(step => `M${step * quarter} 0v${2 * cell}M0 ${step * quarter}h${2 * cell}`).join("")}" stroke="${INK}" opacity=".09"/>` : "";
  return `<pattern id="${id}" width="${2 * cell}" height="${2 * cell}" patternUnits="userSpaceOnUse" patternTransform="translate(${x} ${y})">
    <rect width="${2 * cell}" height="${2 * cell}" fill="${base}"/>${fine}
    <path d="M0 0v${2 * cell}M${cell} 0v${2 * cell}M0 0h${2 * cell}M0 ${cell}h${2 * cell}" stroke="${mix(edge, INK, 0.12)}" stroke-width="2"/></pattern>
    <rect width="100%" height="100%" fill="url(#${id})"/>`;
}

// The paint of the robot, along a path.
const paintStroke = (path, width, color = PAINTS.yellow) =>
  `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const drawing = content => `<svg class="diploma-drawing" viewBox="0 0 ${SHEET.width} ${SHEET.height}">${content}</svg>`;

// Paint that runs: what it holds flows into one shape, as the ink of the title screen (block-title.js).
function runny(content, blur = 7) {
  const id = `diploma-goo-${sheetsDrawn += 1}`;
  return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="130%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${blur}"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 26 -12"/></filter><g filter="url(#${id})">${content}</g>`;
}

const appDiploma = ({ look = chosen.diploma, language = "en", name }) => {
  const { fonts, draw } = DIPLOMA_LOOKS[look];
  const pick = role => chosen[`${role}Font`] === "drawn" ? fonts[role] : chosen[`${role}Font`];
  return `<div class="diploma is-${look}">${draw(DIPLOMA_TEXTS[language], name, { title: pick("title"), name: pick("name") })}</div>`;
};
