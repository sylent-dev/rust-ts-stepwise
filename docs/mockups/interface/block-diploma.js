// The diploma of the game (step 27i): one A4 sheet, in four looks while the owner chooses one.

// The drawings of the gallery: the paint that the goal of a map asks for, which the program of the
// learner has laid, read from the files of the levels, never copied here (see Licenses in CLAUDE.md).
// [stable name of the level, which of its maps].
const DIPLOMA_DRAWINGS = {
  tree: ["christmas-tree", 1], roll: ["cinnamon-roll", 1], flag: ["the-flag", 0], square: ["sunny-square", 0],
  frame: ["blue-frame", 0], snail: ["the-snail", 1], garland: ["garland", 0],
};
const diplomaMaps = {};

// The rows and the passages of the drawing that a level file asks for on one of its maps.
function goalDrawing(file, map) {
  const part = file.split("[[maps]]")[map + 1];
  const grid = part.match(/terrain = '''\n([\s\S]*?)'''/)[1].trim().split("\n").map(row => [...row]);
  const strokes = [...part.split("[maps.goals]")[1].matchAll(/color = "(\w)\w*", path = (\[\[.*?\]\])/g)]
    .map(([, letter, path]) => ({ letter, path: JSON.parse(path) }));
  for (const { letter, path } of strokes) for (const [x, y] of path) grid[y][x] = letter;
  return { rows: grid.map(row => row.join("")), links: strokes.flatMap(({ path }) => pathLinks(...path.map(cell => cell.join(",")))) };
}

const diplomaLoaded = Promise.all(Object.entries(DIPLOMA_DRAWINGS).map(([key, [level, map]]) =>
  fetch(`../../web/levels/${level}.toml`).then(answer => answer.text()).then(text => { diplomaMaps[key] = goalDrawing(text, map); })))
  .catch(() => {});

// The texts of the sheet in the two languages of the game.
const DIPLOMA_TEXTS = {
  en: {
    title: "Diploma", to: "Awarded by the robot to", date: "21 January 2027",
    said: "for guiding the robot through all 70 levels of Stepwise, from <b>First steps</b> to <b>Escape the maze</b>.",
    note: "A diploma of the game Stepwise, signed by its robot. It certifies nothing else.",
    painted: "Painted by the programs of ….", paintedAlone: "Painted by their programs.",
    comment: "# Diploma of Stepwise", done: "Well done,", ended: "70 levels done. 21 January 2027",
  },
  fr: {
    title: "Diplôme", to: "Remis par le robot à", date: "21 janvier 2027",
    said: "pour avoir guidé le robot dans les 70 niveaux de Stepwise, de <b>Premiers pas</b> jusqu’au <b>Labyrinthe</b>.",
    note: "Un diplôme du jeu Stepwise, signé par son robot. Il ne certifie rien d’autre.",
    painted: "Peints par les programmes de ….", paintedAlone: "Peints par ses programmes.",
    comment: "# Diplôme de Stepwise", done: "Bravo,", ended: "70 niveaux réussis. 21 janvier 2027",
  },
};

const diplomaBrand = () => `<div class="diploma-brand"><img src="world-elements/daylight/logo.svg" alt="">stepwise</div>`;
const diplomaHead = () => `<img class="diploma-head" src="world-elements/daylight/logo-graduate.svg" alt="">`;
// The name in one line, at `size` pixels, smaller when it is longer than its `room`.
const diplomaPen = document.createElement("canvas").getContext("2d");
function diplomaName(name, size, room) {
  if (!name) return `<div class="diploma-name is-blank"></div>`;
  diplomaPen.font = `600 ${size}px Fredoka`;
  const fitted = Math.min(size, Math.floor(size * room / diplomaPen.measureText(name).width));
  return `<div class="diploma-name" style="font-size:${fitted}px">${name}</div>`;
}

// 1. The path of the home screen goes around the sheet, clockwise, from the robot back to it: the
// place of each stone along the rectangle, whose corners are round.
function diplomaRoad() {
  const [left, top, right, bottom, radius] = [56, 56, 1067, 738, 56];
  const gap = 104; // from the middle of the bottom, where the robot stands, to the first and the last stone
  const middle = (left + right) / 2;
  const line = `M${middle - gap} ${bottom}H${left + radius}A${radius} ${radius} 0 0 1 ${left} ${bottom - radius}V${top + radius}A${radius} ${radius} 0 0 1 ${left + radius} ${top}H${right - radius}A${radius} ${radius} 0 0 1 ${right} ${top + radius}V${bottom - radius}A${radius} ${radius} 0 0 1 ${right - radius} ${bottom}H${middle + gap}`;
  const measured = document.createElementNS("http://www.w3.org/2000/svg", "path");
  measured.setAttribute("d", line);
  const length = measured.getTotalLength();
  const count = HOME_GAME.flatMap(({ levels }) => levels).length;
  const stones = Array.from({ length: count }, (_, index) => {
    const { x, y } = measured.getPointAtLength(length * index / (count - 1));
    return `<circle cx="${x}" cy="${y}" r="14.5"/><text x="${x}" y="${y}">${index + 1}</text>`;
  });
  return `<svg class="diploma-road" viewBox="0 0 1123 794" aria-hidden="true"><path d="${line}"/>${stones.join("")}</svg>`;
}

const diplomaPath = (texts, name) => `${diplomaRoad()}
  <div class="diploma-middle">
    ${diplomaBrand()}
    <div class="diploma-title">${texts.title}</div>
    <p class="diploma-weak">${texts.to}</p>
    ${diplomaName(name, 64, 840)}
    <p>${texts.said}</p>
    <p class="diploma-weak diploma-date">${texts.date}</p>
    <p class="diploma-note">${texts.note}</p>
  </div>
  ${diplomaHead()}`;

// 2. The robot has painted the place of the name and stands at the end of its stroke, as on the success panel.
const diplomaStroke = (texts, name) => `${diplomaBrand()}
  <div class="diploma-title">${texts.title}</div>
  <div class="diploma-band"></div>
  ${diplomaName(name, 68, 740)}
  <p class="diploma-said">${texts.said}</p>
  <p class="diploma-weak diploma-date">${texts.date}</p>
  <p class="diploma-note">${texts.note}</p>
  ${diplomaHead()}`;

// 3. A program of the language, whose strings alone change with the name and with the language.
const diplomaProgram = (texts, name) => {
  const word = (kind, text) => `<span class="is-${kind}">${text}</span>`;
  const lines = [
    word("comment", texts.comment),
    `${word("keyword", "let")} name = <span class="is-filled">${word("string", `"${name || "&nbsp;".repeat(18)}"`)}</span>`,
    `${word("keyword", "let")} levels_done = ${word("number", "0")}`,
    "",
    `${word("keyword", "while")} levels_done &lt; ${word("number", "70")}:`,
    `    levels_done = levels_done + ${word("number", "1")}`,
    "",
    `${word("function", "print")}(${word("string", `"${texts.done}"`)}, name)`,
  ];
  return `<div class="diploma-bar">${diplomaBrand()}<b>${texts.title}</b></div>
    <ol class="diploma-code">${lines.map(line => `<li>${line}</li>`).join("")}</ol>
    <div class="diploma-answer"><p>${texts.done} ${name || "…"}</p><p class="diploma-done">${texts.ended}</p><p class="diploma-note">${texts.note}</p></div>
    ${diplomaHead()}`;
};

// 4. The drawings hang on a wall along the bottom, in four columns of the same height: [drawing, left,
// top, size of a cell].
const DIPLOMA_WALL = [
  ["square", 40, 30, 26.32],
  ["flag", 40, 205.9, 19.74],
  ["frame", 215.9, 30, 25.61],
  ["garland", 215.9, 227.3, 19.21],
  ["tree", 541.3, 30, 28.32],
  ["snail", 927.5, 30, 17.28],
  ["roll", 927.5, 151.7, 22.21],
];
const diplomaGallery = (texts, name) => `${diplomaBrand()}
  <div class="diploma-title">${texts.title}</div>
  ${diplomaName(name, 64, 700)}
  <p class="diploma-said">${texts.said}</p>
  <p class="diploma-weak diploma-date">${texts.date}</p>
  ${diplomaHead()}
  <div class="diploma-gallery">${DIPLOMA_WALL.filter(([key]) => diplomaMaps[key]).map(([key, left, top, cell]) =>
    `<figure style="left:${left}px;top:${top}px">${appMap(diplomaMaps[key].rows, {}, cell, diplomaMaps[key].links)}</figure>`).join("")}
    <p class="diploma-note">${name ? texts.painted.replace("…", name) : texts.paintedAlone} ${texts.note}</p></div>`;

const DIPLOMA_LOOKS = {
  path: { title: "1 · The path", draw: diplomaPath, says: "The 70 stones of the path of the home screen go around the sheet, from the robot back to it." },
  stroke: { title: "2 · The stroke", draw: diplomaStroke, says: "The floor of the map, and the name on the paint of the robot, as the title of the success panel." },
  program: { title: "3 · The program", draw: diplomaProgram, says: "The diploma is a program of the language, and the console answers." },
  gallery: { title: "4 · The gallery", draw: diplomaGallery, says: "Seven of the drawings that the levels ask for, which the learner's own programs have painted." },
};

// `name` is the one of the learner, empty when they gave none.
const appDiploma = ({ look = chosen.diploma, language = "en", name = "" }) =>
  `<div class="diploma is-${look}">${DIPLOMA_LOOKS[look].draw(DIPLOMA_TEXTS[language], name)}</div>`;

VARIANTS.diploma = { label: "Diploma", options: Object.fromEntries(Object.entries(DIPLOMA_LOOKS).map(([key, { title }]) => [key, title])), fallback: "gallery" };
chosen.diploma = accepts(VARIANTS.diploma, params.get("diploma")) ? params.get("diploma") : VARIANTS.diploma.fallback;
