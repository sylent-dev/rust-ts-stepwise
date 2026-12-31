// The numbers of the class (step 27k4): the page /journal/class, which adds up the files of the
// session journals of a class: its empty page, the numbers to project, then where the game blocks.
// Its texts are written here in the two languages, for the owner to read them before the application.

// A class of 20 learners after one hour and three quarters, made up.
const CLASS_SAMPLE = {
  journals: 20,
  programs: 912, steps: 41370, cells: 12860, done: 231, hints: 64, manual: 138, stopped: 96,
  hardest: { level: "bug-hunt", programs: 118 },
  star: { family: "NameError", name: { en: "A misspelled name", fr: "Un nom mal écrit" }, times: 87 },
  walls: 214, every: 29,
  // For each level: the journals that opened it, those that finished it, the programs for each journal,
  // the median time in seconds, the error met the most, the journals that asked for the hint.
  levels: [
    ["first-steps", 20, 20, 1.9, 95, "wall", 1],
    ["around-the-corner", 20, 20, 2.4, 170, "wall", 2],
    ["mixed-up-lines", 20, 20, 3.1, 240, "wall", 4],
    ["a-long-way", 20, 20, 2.2, 185, "colon", 2],
    ["step-by-step", 20, 19, 3.6, 330, "indent", 5],
    ["bug-hunt", 19, 16, 6.2, 560, "wall", 11],
    ["big-waves", 17, 16, 4.1, 410, "wall", 5],
    ["small-waves", 16, 15, 3.3, 290, "wall", 3],
    ["red-carpet", 15, 15, 2.7, 205, "name", 1],
    ["sunny-square", 15, 14, 4.4, 435, "name", 6],
    ["oops-wrong-row", 14, 12, 4.9, 480, "wall", 7],
    ["where-is-the-wall", 12, 10, 5.3, 515, "colon", 6],
    ["always-left", 10, 8, 5.8, 590, "equals", 5],
    ["on-the-red-line", 7, 4, 5.1, 540, "equals", 3],
    ["no-red-left", 4, 2, 4.5, undefined, "indent", 1],
  ],
  fewLevels: 3,
};
const CLASS_LEVELS = {
  "first-steps": ["First steps", "Premiers pas"], "around-the-corner": ["Around the corner", "Au coin de la rue"],
  "mixed-up-lines": ["Mixed-up lines", "Lignes en vrac"], "a-long-way": ["A long way", "Un long chemin"],
  "step-by-step": ["Step by step", "Pas à pas"], "bug-hunt": ["Bug hunt", "Chasse aux bugs"],
  "big-waves": ["Big waves", "Grosses vagues"], "small-waves": ["Small waves", "Petites vagues"],
  "red-carpet": ["Red carpet", "Tapis rouge"], "sunny-square": ["Sunny square", "Le carré d’or"],
  "oops-wrong-row": ["Oops, wrong row", "Oups, mauvaise rangée"], "where-is-the-wall": ["Where is the wall?", "Où est le mur ?"],
  "always-left": ["Always left", "Toujours à gauche"], "on-the-red-line": ["On the red line", "Le fil rouge"],
  "no-red-left": ["No red left", "Décapage"],
};
// The names of the errors: the titles of their entries in the manual, already translated.
const CLASS_ERRORS = {
  wall: ["A wall in the way", "Un mur devant le robot"], colon: ["A missing <code>:</code>", "Un <code>:</code> manquant"],
  indent: ["An indentation of the wrong size", "Un mauvais nombre d’espaces"], name: ["A misspelled name", "Un nom mal écrit"],
  equals: ["<code>=</code> where <code>==</code> compares", "<code>=</code> là où <code>==</code> compare"],
};

const CLASS_TEXTS = {
  en: {
    title: "Numbers of the class", lead: "Drop here the files of the session journals of a class.",
    note: "Nothing is sent: this page reads the files on this computer, and keeps nothing once it is closed.",
    choose: "Choose the files", add: "Add files", drop: "Drop the files to add them",
    tooFew: "2 journals read. The numbers show from 3 journals: with fewer, they would be those of a learner, not of a class.",
    leftOut: "2 files left out: 1 is not a session journal, 1 comes from a newer version of Stepwise.",
    journals: count => `${count} journals`,
    next: "Next", show: "Show the number", all: "All the numbers", again: "One at a time",
    blocks: "Where the game blocks", few: count => `And ${count} levels opened by fewer than 3 journals, not detailed.`,
    columns: ["Level", "Finished", "Programs", "Time", "Error met the most", "Hint"],
    columnTips: ["", "journals that finished it, out of those that opened it", "for each journal that opened it", "between its opening and its end, the median", "", "journals that asked for it"],
    numbers: {
      programs: ["programs run", "How many programs did you run?"],
      steps: ["steps run", "How many steps did your programs take?"],
      cells: ["cells walked", "How many cells did the robot walk?"],
      done: ["levels done", "How many levels did you finish, all together?"],
      hints: ["hints shown", "How many hints did you ask for?"],
      manual: ["looks in the manual", "How many times did you open the manual?"],
      stopped: ["programs stopped before their end", "How many programs did you stop before their end?"],
      hardest: ["the most programs", "Which level asked you for the most programs?", count => `${count} programs`],
      star: ["your star error", "What is your star error?", count => `met ${count} times`],
      walls: ["walls bumped into", "How many times did the robot bump into a wall?", count => `once every ${count} seconds`],
    },
    story: (n, b) => [
      `Today, you had me run ${b(n.programs)} programs: ${b(n.steps)} steps, and ${b(n.cells)} cells walked.`,
      `You finished ${b(n.done)} levels, with ${b(n.hints)} hints and ${b(n.manual)} looks in the manual.`,
      `Your star error: ${b(n.star)}, ${n.starTimes} times.`,
      `And I bumped into a wall ${b(n.walls)} times. Once every ${n.every} seconds. Ouch.`,
    ],
  },
  fr: {
    title: "Les chiffres de la classe", lead: "Dépose ici les fichiers des journaux de séance d’une classe.",
    note: "Rien n’est envoyé : cette page lit les fichiers sur cet ordinateur, et ne garde rien une fois fermée.",
    choose: "Choisir les fichiers", add: "Ajouter des fichiers", drop: "Dépose les fichiers pour les ajouter",
    tooFew: "2 journaux lus. Les chiffres s’affichent à partir de 3 journaux : avec moins, ce seraient ceux d’un élève, pas d’une classe.",
    leftOut: "2 fichiers laissés de côté : 1 n’est pas un journal de séance, 1 vient d’une version plus récente de Stepwise.",
    journals: count => `${count} journaux`,
    next: "Suivant", show: "Voir le chiffre", all: "Tous les chiffres", again: "Un par un",
    blocks: "Où le jeu bloque", few: count => `Et ${count} niveaux ouverts par moins de 3 journaux, sans détail.`,
    columns: ["Niveau", "Terminé", "Programmes", "Temps", "Erreur la plus rencontrée", "Indice"],
    columnTips: ["", "journaux qui l’ont terminé, sur ceux qui l’ont ouvert", "pour chaque journal qui l’a ouvert", "entre son ouverture et sa fin, la médiane", "", "journaux qui l’ont demandé"],
    numbers: {
      programs: ["programmes exécutés", "Combien de programmes avez-vous exécutés ?"],
      steps: ["pas exécutés", "Combien de pas vos programmes ont-ils faits ?"],
      cells: ["cases parcourues", "Combien de cases le robot a-t-il parcourues ?"],
      done: ["niveaux terminés", "Combien de niveaux avez-vous terminés, tous ensemble ?"],
      hints: ["indices demandés", "Combien d’indices avez-vous demandés ?"],
      manual: ["coups d’œil au manuel", "Combien de fois avez-vous ouvert le manuel ?"],
      stopped: ["programmes arrêtés avant leur fin", "Combien de programmes avez-vous arrêtés avant leur fin ?"],
      hardest: ["le plus de programmes", "Quel niveau vous a demandé le plus de programmes ?", count => `${count} programmes`],
      star: ["votre erreur star", "Quelle est votre erreur star ?", count => `rencontrée ${count} fois`],
      walls: ["murs touchés", "Combien de fois le robot s’est-il cogné contre un mur ?", count => `une fois toutes les ${count} secondes`],
    },
    story: (n, b) => [
      `Aujourd’hui, vous m’avez fait exécuter ${b(n.programs)} programmes : ${b(n.steps)} pas, et ${b(n.cells)} cases parcourues.`,
      `Vous avez terminé ${b(n.done)} niveaux, avec ${b(n.hints)} indices et ${b(n.manual)} coups d’œil au manuel.`,
      `Votre erreur star : ${b(n.star)}, ${n.starTimes} fois.`,
      `Et je me suis cogné ${b(n.walls)} fois contre un mur. Une fois toutes les ${n.every} secondes. Aïe.`,
    ],
  },
};

// The order in which the class discovers its numbers, the walls last.
const CLASS_ORDER = ["programs", "steps", "cells", "done", "hints", "manual", "stopped", "hardest", "star", "walls"];

const classNumber = (language, value) => value.toLocaleString(language);
const classLevelTitle = (language, name) => CLASS_LEVELS[name][language === "fr" ? 1 : 0];

// What a number shows: its value, the words under it, and what is said of it besides.
function classShown(language, key) {
  const [label, question, more] = CLASS_TEXTS[language].numbers[key];
  const sample = CLASS_SAMPLE;
  if (key === "hardest") return { label, question, value: classLevelTitle(language, sample.hardest.level), isText: true, more: more(sample.hardest.programs) };
  if (key === "star") return { label, question, value: sample.star.name[language], family: sample.star.family, isText: true, more: more(sample.star.times) };
  if (key === "walls") return { label, question, value: classNumber(language, sample.walls), more: more(sample.every) };
  return { label, question, value: classNumber(language, sample[key]) };
}

// The robot in front of the wall that it has just bumped into, on its floor.
const classWall = size => `<div class="class-wall" aria-hidden="true">${appCell({ robot: "east" }, size)}${appCell({ wall: true }, size)}</div>`;

// 1. Every number at once, the walls first.
function classBoard(language) {
  const walls = classShown(language, "walls");
  const tile = key => {
    const { label, value, isText, more, family } = classShown(language, key);
    return `<div class="class-tile ${isText ? "is-text" : ""}">${isText ? `<span>${label}</span><b>${value}</b><em>${family ? `<code>${family}</code> · ` : ""}${more}</em>` : `<b>${value}</b><span>${label}</span>`}</div>`;
  };
  return `<div class="class-board">
    <div class="class-walls">${classWall(96)}<b>${walls.value}</b><span>${walls.label}</span><em>${walls.more}</em></div>
    <div class="class-tiles">${CLASS_ORDER.slice(0, -1).map(tile).join("")}</div>
  </div>`;
}

// 2. One number at a time: its question first, for the class to guess, then the number. After the last
// one, the board.
function classOne(language, at, shown) {
  const texts = CLASS_TEXTS[language];
  const key = CLASS_ORDER[at];
  const { question, value, isText, more, family } = classShown(language, key);
  return `<div class="class-one">
    <p class="class-question">${question}</p>
    <p class="class-answer ${isText ? "is-text" : ""} ${shown ? "" : "is-hidden"}"><b>${shown ? value : "?"}</b><em>${shown && more ? `${family ? `<code>${family}</code> · ` : ""}${more}` : "&nbsp;"}</em></p>
    <div class="class-steps">
      <i class="class-dots">${CLASS_ORDER.map((_, index) => `<u class="${index < at || (index === at && shown) ? "is-seen" : ""}"></u>`).join("")}</i>
      <button type="button" class="app-primary" data-class="next">${shown ? (at === CLASS_ORDER.length - 1 ? texts.all : texts.next) : texts.show}</button>
    </div>
  </div>`;
}

// 3. The robot tells the session, in its own font.
function classStory(language) {
  const sample = CLASS_SAMPLE;
  const said = Object.fromEntries(["programs", "steps", "cells", "done", "hints", "manual", "walls"].map(key => [key, classNumber(language, sample[key])]));
  const name = sample.star.name[language];
  const sentences = CLASS_TEXTS[language].story({ ...said, star: name[0].toLowerCase() + name.slice(1), starTimes: sample.star.times, every: sample.every }, value => `<b>${value}</b>`);
  return `<div class="class-story"><img src="world-elements/daylight/logo.svg" alt=""><div>${sentences.map(sentence => `<p>${sentence}</p>`).join("")}</div></div>`;
}

// Under the numbers, for the owner: a row for each level that three journals at least opened.
function classLevels(language) {
  const texts = CLASS_TEXTS[language];
  const time = seconds => seconds === undefined ? "–" : seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${String(seconds % 60).padStart(2, "0")}`;
  const head = texts.columns.map((column, index) => `<th ${texts.columnTips[index] ? `title="${texts.columnTips[index]}"` : ""}>${column}</th>`).join("");
  const rows = CLASS_SAMPLE.levels.map(([name, opened, finished, programs, seconds, error, hint], index) => `<tr>
    <td><i>${index + 1}</i>${classLevelTitle(language, name)}</td>
    <td><span class="class-share" style="--share:${finished / opened}"></span>${finished} / ${opened}</td>
    <td>${programs.toLocaleString(language, { minimumFractionDigits: 1 })}</td>
    <td>${time(seconds)}</td>
    <td>${CLASS_ERRORS[error][language === "fr" ? 1 : 0]}</td>
    <td>${hint}</td></tr>`).join("");
  return `<section class="class-levels"><h2>${texts.blocks}</h2><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table><p>${texts.few(CLASS_SAMPLE.fewLevels)}</p></section>`;
}

const CLASS_LOOKS = {
  board: language => classBoard(language),
  one: (language, { at, shown }) => at < CLASS_ORDER.length ? classOne(language, at, shown) : classBoard(language),
  story: language => classStory(language),
};

// `state` is "empty", "few" (fewer than three journals) or "numbers"; `look` the way the numbers are
// projected (CLASS_LOOKS); `leftOut` says that files were left out; `at` and `shown` where the class is, one
// number at a time.
function classWindow({ state = "empty", look = "board", language = "en", leftOut = false, at = 0, shown = false, size = [1280, 720], id = "" } = {}) {
  const texts = CLASS_TEXTS[language];
  const note = leftOut ? `<p class="class-left-out" role="status">${texts.leftOut}</p>` : "";
  const content = state === "numbers"
    ? `<div class="class-projected">${CLASS_LOOKS[look](language, { at, shown })}
        <div class="class-foot"><span>${texts.journals(CLASS_SAMPLE.journals)}</span>${note}<button type="button" class="app-chip" data-class="levels">${texts.blocks}</button><button type="button" class="app-chip" data-class="add">${texts.add}</button></div>
      </div>${classLevels(language)}`
    : `<div class="class-empty"><h1>${texts.title}</h1>
        <div class="class-drop"><p>${texts.lead}</p><button type="button" class="app-primary" data-class="choose">${texts.choose}</button></div>
        ${state === "few" ? `<p class="class-left-out" role="status">${texts.tooFew}</p>` : ""}${note}
        <p class="class-note">${texts.note}</p></div>`;
  return `<div class="app-window class-window" ${id ? `id="${id}"` : ""} lang="${language}" tabindex="-1" style="width:${size[0]}px;height:${size[1]}px">
    <header class="app-header is-barless"><a class="app-back">${appWordmark(21)}</a></header>
    <div class="class-page">${content}</div>
  </div>`;
}

// The live window: it goes on from where it was left when a tab of the page changes.
const classLive = { state: "empty", language: "fr", at: 0, shown: false };
const classLiveWindow = () => classWindow({ ...classLive, look: chosen.numbers, id: "class-live" });
function changeClassLive(change) {
  const screen = document.getElementById("class-live");
  const scrolled = screen.querySelector(".class-page").scrollTop;
  Object.assign(classLive, change);
  screen.outerHTML = classLiveWindow();
  const next = document.getElementById("class-live");
  next.querySelector(".class-page").scrollTop = scrolled;
  next.focus({ preventScroll: true });
}
const classForward = () => changeClassLive(classLive.shown ? { at: classLive.at + 1, shown: false } : { shown: true });
document.addEventListener("click", event => {
  if (!event.target.closest?.("#class-live")) return;
  const action = event.target.closest("[data-class]")?.dataset.class;
  if (action === "choose") changeClassLive({ state: "numbers", at: 0, shown: false });
  if (action === "add") changeClassLive({ leftOut: !classLive.leftOut });
  if (action === "next") classForward();
  if (action === "levels") document.querySelector("#class-live .class-levels").scrollIntoView({ block: "nearest", behavior: "smooth" });
});
// The keys of a slide show, once the window has the keyboard.
document.addEventListener("keydown", event => {
  if (document.activeElement?.id !== "class-live" || classLive.state !== "numbers" || chosen.numbers !== "one") return;
  if (["ArrowRight", " ", "PageDown"].includes(event.key) && classLive.at < CLASS_ORDER.length) { event.preventDefault(); classForward(); }
  if (["ArrowLeft", "PageUp"].includes(event.key)) { event.preventDefault(); changeClassLive(classLive.shown || classLive.at === 0 ? { shown: false } : { at: classLive.at - 1, shown: true }); }
});
