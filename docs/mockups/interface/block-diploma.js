// The diploma of the game (step 27i): a licence to drive the robot, on an A4 sheet in landscape, 1123 ×
// 794 pixels at 96 per inch. What its looks share: the texts, the fonts, the photo, the floor, the parts
// of a card. The looks are in block-diploma-cards.js, -objects.js and -worlds.js, while the owner
// chooses one.

const SHEET = { width: 1123, height: 794 };

// The texts in the two languages of the game; the chapters as web/locales/*/levels.ftl names them.
const DIPLOMA_TEXTS = {
  en: {
    title: "Robot driving licence", date: "21 January 2027", shortDate: "2027.01.21",
    said: "for guiding the robot through all 70 levels of Stepwise, from <b>First steps</b> to <b>Escape the maze</b>.",
    small: "Valid on every map. Not valid on the road.",
    name: "Name", since: "Passed on", number: "Number", vehicle: "Vehicle", robot: "1 robot, 2 tracks", until: "Valid until", next: "the next level",
    by: "Issued by", issuer: "the robot", must: "Condition", reads: "Must read the error messages", points: "Points", drives: "Drives with", driver: "Driver", signature: "Signature",
    categories: "Licence categories", bug: "In case of a bug",
    steps: ["Stop. Read the message.", "Go on one step at a time.", "Fix one thing.", "Run again."],
    pocket: ["Cut along the line.", "Fold in the middle.", "Keep it in your pocket."], pocketTitle: "The real size",
    // Everything full: whoever has the licence has done the 70 levels, and nothing here is a score.
    stats: [["Loops", 10], ["Conditions", 10], ["Functions", 10], ["Patience", 11]], bugs: "Bugs fixed", many: "a lot",
    chapters: ["Hello, robot", "Again and again", "Colors", "Look and decide", "And, or, not", "Keep going", "Special delivery", "Count and remember", "Do the math", "Teach the robot", "Challenges"],
  },
  fr: {
    title: "Permis de conduire un robot", date: "21 janvier 2027", shortDate: "2027.01.21",
    said: "pour avoir guidé le robot dans les 70 niveaux de Stepwise, de <b>Premiers pas</b> jusqu’au <b>Labyrinthe</b>.",
    small: "Valable sur toutes les cartes. Pas sur la route.",
    name: "Nom", since: "Obtenu le", number: "Numéro", vehicle: "Véhicule", robot: "1 robot, 2 chenilles", until: "Valable jusqu’au", next: "prochain niveau",
    by: "Délivré par", issuer: "le robot", must: "Condition", reads: "Doit lire les messages d’erreur", points: "Points", drives: "Conduit avec", driver: "Pilote", signature: "Signature",
    categories: "Catégories du permis", bug: "En cas de bug",
    steps: ["S’arrêter. Lire le message.", "Avancer pas à pas.", "Corriger une seule chose.", "Exécuter à nouveau."],
    pocket: ["Découper le long du trait.", "Plier au milieu.", "Garder dans sa poche."], pocketTitle: "En vraie taille",
    stats: [["Boucles", 10], ["Conditions", 10], ["Fonctions", 10], ["Patience", 11]], bugs: "Bugs corrigés", many: "plein",
    chapters: ["Salut, robot", "Encore et encore", "De toutes les couleurs", "Regarde et décide", "Et, ou, non", "Jusqu’au bout", "Livraison spéciale", "Compte et retiens", "Fais le calcul", "Une fois pour toutes", "Relève le défi"],
  },
};
// What a chapter teaches, as the program writes it: the same in every language.
const DIPLOMA_WORDS = ["forward()", "repeat", "red", "if", "and", "while", "pick_up()", "let", "%", "function", "70"];

// The fonts to try, the calm ones first, loaded from Google Fonts while the owner chooses, but the three
// of the game.
const DIPLOMA_FONTS = {
  fredoka: ["Fredoka", 600], manrope: ["Manrope", 800], code: ["Source Code Pro", 700], bricolage: ["Bricolage Grotesque", 800],
  baloo: ["Baloo 2", 800], sniglet: ["Sniglet", 800], grandstander: ["Grandstander", 800], unbounded: ["Unbounded", 800],
  lilita: ["Lilita One", 400], titan: ["Titan One", 400], bagel: ["Bagel Fat One", 400], dela: ["Dela Gothic One", 400], bungee: ["Bungee", 400],
  shantell: ["Shantell Sans", 800], gluten: ["Gluten", 700], caveat: ["Caveat Brush", 400], marker: ["Permanent Marker", 400], knewave: ["Knewave", 400], pacifico: ["Pacifico", 400],
  wet: ["Rubik Wet Paint", 400], climate: ["Climate Crisis", 400], kablammo: ["Kablammo", 400], maze: ["Rubik Maze", 400],
  pixelify: ["Pixelify Sans", 700], handjet: ["Handjet", 800], press: ["Press Start 2P", 400],
};
const fontChoices = () => ({ drawn: "As drawn", ...Object.fromEntries(Object.entries(DIPLOMA_FONTS).map(([key, [family]]) => [key, family])) });

// Each look: { title, says, fonts: { title, name }, draw(texts, name, font) }, by its key.
const DIPLOMA_LOOKS = {};

const safeText = text => text.replace(/[&<>"]/g, sign => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[sign]);

const diplomaPen = document.createElement("canvas").getContext("2d");
const fontOf = key => DIPLOMA_FONTS[key];
function fittedSize(text, key, size, room) {
  const [family, weight] = fontOf(key);
  diplomaPen.font = `${weight} ${size}px "${family}"`;
  return Math.min(size, size * room / diplomaPen.measureText(text).width);
}
// The style of a line in the font `key`, smaller when it is longer than its `room`.
const lineStyle = (text, key, size, room) => `font:${fontOf(key)[1]} ${fittedSize(text, key, size, room)}px/1.12 '${fontOf(key)[0]}'`;

// ---- The photo of the learner, on their computer alone: as it is, in two inks, or in the tiles of the
// floor; or the robot, for a learner who gives none.
const PHOTO = { width: 567, height: 729, tile: 27 };
const diplomaPhotos = {};

const inkRamp = (stops, part) => {
  const at = Math.min(0.9999, Math.max(0, part)) * (stops.length - 1);
  return mix(stops[Math.floor(at)], stops[Math.floor(at) + 1], at % 1);
};
// The darkest and the lightest of a photo, but for a few points, spread over the whole ramp: a dark photo
// and a light one, whatever the skin, keep the same strength.
function lightOf(pixels) {
  const light = Array.from({ length: pixels.length / 4 }, (_, index) => 0.299 * pixels[4 * index] + 0.587 * pixels[4 * index + 1] + 0.114 * pixels[4 * index + 2]);
  const sorted = [...light].sort((a, b) => a - b);
  const [dark, bright] = [sorted[Math.floor(sorted.length * 0.02)], sorted[Math.floor(sorted.length * 0.98)]];
  return light.map(value => Math.min(1, Math.max(0, (value - dark) / Math.max(1, bright - dark))));
}
function drawPhotos(image) {
  const canvasOf = (width, height) => Object.assign(document.createElement("canvas"), { width, height });
  // The middle of the photo, a little above it when it is too tall.
  const draw = (width, height) => {
    const canvas = canvasOf(width, height);
    const scale = Math.max(width / image.width, height / image.height);
    const [wide, tall] = [image.width * scale, image.height * scale];
    const pen = canvas.getContext("2d");
    pen.imageSmoothingQuality = "high";
    pen.drawImage(image, (width - wide) / 2, (height - tall) * 0.35, wide, tall);
    return canvas;
  };
  const whole = draw(PHOTO.width, PHOTO.height);
  diplomaPhotos.photo = whole.toDataURL("image/jpeg", 0.92);

  const inks = draw(PHOTO.width, PHOTO.height);
  const pen = inks.getContext("2d");
  const data = pen.getImageData(0, 0, inks.width, inks.height);
  const table = Array.from({ length: 256 }, (_, index) => channels(inkRamp([INK, "#8a5a00", PAINTS.yellow, "#fff3d6"], index / 255)));
  lightOf(data.data).forEach((light, index) => data.data.set(table[Math.round(light * 255)], index * 4));
  pen.putImageData(data, 0, 0);
  diplomaPhotos.inks = inks.toDataURL("image/jpeg", 0.92);

  const [columns, rows] = [PHOTO.width / PHOTO.tile, PHOTO.height / PHOTO.tile];
  const small = draw(columns, rows).getContext("2d").getImageData(0, 0, columns, rows).data;
  const tiles = canvasOf(PHOTO.width, PHOTO.height);
  const paint = tiles.getContext("2d");
  const shades = [INK, "#4d5a70", PAINTS.blue, "#3fc3ff", PAINTS.yellow, "#ffe3a1"];
  lightOf(small).forEach((light, index) => {
    const [x, y] = [index % columns, Math.floor(index / columns)];
    paint.fillStyle = shades[Math.min(shades.length - 1, Math.floor(light * shades.length))];
    paint.fillRect(x * PHOTO.tile, y * PHOTO.tile, PHOTO.tile, PHOTO.tile);
    paint.fillStyle = "#22293526";
    paint.fillRect(x * PHOTO.tile, y * PHOTO.tile, PHOTO.tile, 1.5);
    paint.fillRect(x * PHOTO.tile, y * PHOTO.tile, 1.5, PHOTO.tile);
  });
  diplomaPhotos.tiles = tiles.toDataURL();
}
const loadPhoto = address => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => { drawPhotos(image); resolve(); };
  image.onerror = reject;
  image.src = address;
});

const diplomaLoaded = Promise.all([
  loadPhoto("interface/diploma-portrait.svg").catch(() => {}),
  ...Object.values(DIPLOMA_FONTS).map(([family, weight]) => document.fonts.load(`${weight} 40px "${family}"`, "Aéô").catch(() => {})),
]);

// The photo in a frame `width` pixels wide, as wide for its height as the one of an identity card.
const photoOf = (width, style = "") => {
  const robot = chosen.photo === "robot";
  return `<div class="lic-photo${robot ? " is-robot" : ""}" style="width:${width}px;height:${width * 9 / 7}px;${style}"><img src="${robot ? "world-elements/daylight/logo-graduate.svg" : diplomaPhotos[chosen.photo]}" alt=""></div>`;
};

// ---- The parts of a sheet.
let sheetsDrawn = 0;
// The floor of the map, its cells `cell` pixels wide, one of them starting at `x`, `y`, each cut in 16
// small tiles as tiles/draw-floor.js draws them. The lines stay thin whatever the size of the cells.
function floorOf({ cell = 132, x = 0, y = 0, base = FLOORS.white.base, ink = INK, strength = 1 } = {}) {
  const id = `diploma-floor-${sheetsDrawn += 1}`;
  const path = steps => steps.map(step => `M${step} 0v${2 * cell}M0 ${step}h${2 * cell}`).join("");
  return `<pattern id="${id}" width="${2 * cell}" height="${2 * cell}" patternUnits="userSpaceOnUse" patternTransform="translate(${x} ${y})">
    <rect width="${2 * cell}" height="${2 * cell}" fill="${base}"/>
    <path d="M0 0h${cell}v${cell}h${-cell}zM${cell} ${cell}h${cell}v${cell}h${-cell}z" fill="${ink}" opacity="${0.035 * strength}"/>
    <path d="${path([1, 2, 3, 5, 6, 7].map(step => step * cell / 4))}" stroke="${ink}" opacity="${0.09 * strength}"/>
    <path d="${path([0, cell])}" stroke="${ink}" stroke-width="2" opacity="${0.2 * strength}"/></pattern>
    <rect width="100%" height="100%" fill="url(#${id})"/>`;
}
const drawing = (content, view = `0 0 ${SHEET.width} ${SHEET.height}`) => `<svg class="diploma-drawing" viewBox="${view}" preserveAspectRatio="xMidYMid slice">${content}</svg>`;
const paintStroke = (path, width, color = PAINTS.yellow) =>
  `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const picture = (name, x, y, size, turn = 0) =>
  `<image href="world-elements/daylight/${name}.svg" x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}"${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ""}/>`;
const words = (left, top, width, text, style = "") => `<div class="diploma-words" style="left:${left}px;top:${top}px;width:${width}px;${style}">${text}</div>`;
const logoOf = height => `<img src="world-elements/daylight/logo.svg" alt="" style="height:${height}px">`;
const brand = (style = "") => `<div class="diploma-brand" style="${style}">${logoOf(36)}stepwise</div>`;

const field = (label, value, style = "") => `<div class="lic-field"${style ? ` style="${style}"` : ""}><small>${label}</small><b>${value}</b></div>`;
const nameField = (texts, name, key, size, room) => `<div class="lic-field is-name"><small>${texts.name}</small><b style="${lineStyle(name, key, size, room)}">${safeText(name)}</b></div>`;
// The number of the licence, from the levels, the initials and the day.
const numberOf = name => `70-${[...name.normalize("NFD").toUpperCase()].filter((letter, index, all) => /[A-Z]/.test(letter) && !/[A-Z\u0300-\u036f]/.test(all[index - 1] ?? " ")).slice(0, 3).join("") || "SW"}-210127`;
// The two lines that a machine would read, but for one that only reads programs.
function machineLines(name) {
  const plain = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]+/g, "<").slice(0, 29);
  return [`R<STEPWISE<<${plain}`.padEnd(41, "<"), "70<LEVELS<<11<CHAPTERS<<2027<01<21".padEnd(41, "<")].map(row => `<p>${safeText(row)}</p>`).join("");
}
const wordChips = () => ["repeat", "if", "while", "let", "function"].map((word, index) => `<i><u>${"ABCDE"[index]}</u>${word}</i>`).join("");
const seal = size => `<div class="lic-seal" style="width:${size}px;height:${size}px"><img src="world-elements/daylight/item.svg" alt=""><span style="font-size:${size * 0.25}px">70</span></div>`;

// A small drawing for each chapter, as those of the vehicles on the back of a licence.
const PICTOGRAMS = [
  `<path d="M7 20H46M35 9l12 11-12 11"/>`,
  `<path d="M41 13A15 15 0 1 0 43 24M43 4v11H32"/>`,
  `<path d="M12 27H36V13" stroke="${PAINTS.red}" stroke-width="10"/>`,
  `<path d="M28 37V25L13 9M28 25L43 9M12 19V8h11M33 8h11v11"/>`,
  `<circle cx="21" cy="20" r="13"/><circle cx="35" cy="20" r="13"/>`,
  `<path d="M5 20h5M16 20h5M27 20h10M31 13l7 7-7 7"/><path d="M48 5V35" stroke-width="8" stroke-linecap="butt"/>`,
  `<path d="M28 5L42 13V27L28 35L14 27V13z" fill="#5fd0b0"/>`,
  `<rect x="12" y="6" width="32" height="28" rx="6"/><path d="M23 13h10l-6 6c9 0 8 9 1 9-3 0-5-1-6-2"/>`,
  `<path d="M7 20H23M15 12V28M34 30L49 10"/><circle cx="35" cy="13" r="3.4"/><circle cx="48" cy="27" r="3.4"/>`,
  `<path d="M16 5C7 13 7 27 16 35M40 5C49 13 49 27 40 35"/><path d="M20 20H34M29 14l6 6-6 6"/>`,
  `<path d="M28 4L33 15L45 16L36 24L39 36L28 29.5L17 36L20 24L11 16L23 15z" fill="${PAINTS.yellow}" stroke-width="2.5"/>`,
];
const pictogram = index => `<svg class="lic-picto" viewBox="0 0 56 40" aria-hidden="true">${PICTOGRAMS[index]}</svg>`;

const appDiploma = ({ look = chosen.diploma, language = "en", name }) => {
  const { fonts, draw } = DIPLOMA_LOOKS[look];
  const pick = role => chosen[`${role}Font`] === "drawn" ? fonts[role] : chosen[`${role}Font`];
  return `<div class="diploma is-${look}">${draw(DIPLOMA_TEXTS[language], name, { title: pick("title"), name: pick("name") })}</div>`;
};
