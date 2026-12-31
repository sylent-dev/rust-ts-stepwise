// The numbers of the class (step 27k4): the page /journal/class, which adds up the files of the
// session journals of a class: its empty page, the numbers to project, then the progress of the class.
// The ways to project the numbers, still open, have a script each (block-class-quiz.js…); the window
// that plays them is block-class-live.js. The texts are in French, the language of the class, until a
// way is chosen.

// A class of 20 learners after one hour and three quarters, made up.
const CLASS_SAMPLE = {
  journals: 20,
  // For each level: the journals that opened it, those that finished it, the programs for each journal,
  // the median time in seconds, the error met the most, the journals that asked for the hint.
  levels: [
    ["Premiers pas", 20, 20, 1.9, 95, "wall", 1],
    ["Au coin de la rue", 20, 20, 2.4, 170, "wall", 2],
    ["Lignes en vrac", 20, 20, 3.1, 240, "wall", 4],
    ["Un long chemin", 20, 20, 2.2, 185, "colon", 2],
    ["Pas à pas", 20, 19, 3.6, 330, "indent", 5],
    ["Chasse aux bugs", 19, 16, 6.2, 560, "wall", 11],
    ["Grosses vagues", 17, 16, 4.1, 410, "wall", 5],
    ["Petites vagues", 16, 15, 3.3, 290, "wall", 3],
    ["Tapis rouge", 15, 15, 2.7, 205, "name", 1],
    ["Le carré d’or", 15, 14, 4.4, 435, "name", 6],
    ["Oups, mauvaise rangée", 14, 12, 4.9, 480, "wall", 7],
    ["Où est le mur ?", 12, 10, 5.3, 515, "colon", 6],
    ["Toujours à gauche", 10, 8, 5.8, 590, "equals", 5],
    ["Le fil rouge", 7, 4, 5.1, 540, "equals", 3],
    ["Décapage", 4, 2, 4.5, undefined, "indent", 1],
  ],
  fewLevels: 3,
};
// The names of the errors: the titles of their entries in the manual, already translated.
const CLASS_ERRORS = {
  wall: "Un mur devant le robot", colon: "Un <code>:</code> manquant", indent: "Un mauvais nombre d’espaces",
  name: "Un nom mal écrit", equals: "<code>=</code> là où <code>==</code> compare",
};

// The no-break space of French before a double sign.
const inFrench = text => text.replace(/ ([:?!])/g, "\u00a0$1");

// The numbers in the order that the class discovers them, the walls last. For each: the emotion of the
// robot, its color, what it asks, the number (`value`, and `name` when the answer is a name), the words
// under it, and what the robot says of it.
const CLASS_NUMBERS = [
  { key: "programs", emotion: "excited", color: "yellow", value: 912, label: "programmes exécutés",
    asks: "Combien de programmes m’avez-vous fait exécuter ?", says: "J’ai fait exactement ce que vous avez écrit. C’est bien le problème." },
  { key: "steps", emotion: "tired", color: "blue", value: 41370, label: "pas exécutés",
    asks: "Et ça fait combien de pas ?", says: "Un pas à la fois. J’insiste : un. Pas. À. La. Fois." },
  { key: "cells", emotion: "whistling", color: "teal", value: 12860, label: "cases parcourues",
    asks: "Combien de cases est-ce que j’ai parcourues ?", says: "Mes chenilles demandent une pause." },
  { key: "done", emotion: "proud", color: "red", value: 231, label: "niveaux terminés",
    asks: "Combien de niveaux avez-vous terminés, tous ensemble ?", says: "Je suis fier de vous. Pourtant, ce n’est pas dans mon code." },
  { key: "hints", emotion: "winking", color: "ink", value: 64, label: "indices demandés",
    asks: "Combien d’indices m’avez-vous demandés ?", says: "Je ne dirai pas qui. D’ailleurs, je n’en sais rien." },
  { key: "manual", emotion: "reading", color: "yellow", value: 138, label: "coups d’œil au manuel",
    asks: "Combien de fois avez-vous ouvert le manuel ?", says: "Des gens qui lisent le manuel. Je suis ému." },
  { key: "stopped", emotion: "shocked", color: "red", value: 96, label: "programmes arrêtés avant la fin",
    asks: "Combien de programmes avez-vous arrêtés avant la fin ?", says: "Et moi qui avais presque fi" },
  { key: "hardest", emotion: "determined", color: "teal", value: 118, name: "Chasse aux bugs", label: "programmes pour un seul niveau",
    asks: "Quel niveau vous a demandé le plus de programmes ?", says: "118 programmes. Vous n’avez rien lâché." },
  { key: "star", emotion: "star", color: "blue", value: 87, name: "Un nom mal écrit", label: "fois la même erreur",
    asks: "Et votre erreur star est…", says: "NameError, rencontrée 87 fois. Elle signe des autographes." },
  { key: "walls", emotion: "dizzy", color: "red", value: 214, label: "murs touchés",
    asks: "Combien de fois est-ce que je me suis cogné contre un mur ?", says: "Une fois toutes les 29 secondes. Aïe." },
];
const classNumber = key => CLASS_NUMBERS.find(number => number.key === key);
const classDigits = value => value.toLocaleString("fr");

// The head of the robot with an emotion, written in the page so that its shapes move.
const classHead = emotion => `<span class="class-head is-${emotion}" aria-hidden="true">${DRAWINGS[`head-${emotion}`]}</span>`;

// Under the numbers: a row for each level that three journals at least opened, with the mood of the robot.
const CLASS_COLUMNS = [["Niveau"], ["Terminé", "journaux qui l’ont terminé, sur ceux qui l’ont ouvert"], ["Programmes", "en moyenne, pour chaque journal qui l’a ouvert"],
  ["Temps", "entre son ouverture et sa fin, la médiane"], ["Erreur star", "l’erreur la plus rencontrée"], ["Indices", "journaux qui ont demandé son indice"]];
const classMood = share => share > .9 ? "excited" : share > .7 ? "curious" : "dizzy";
function classLevels() {
  const time = seconds => seconds === undefined ? "–" : seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${String(seconds % 60).padStart(2, "0")}`;
  const head = CLASS_COLUMNS.map(([column, tip]) => `<th ${tip ? `title="${tip}"` : ""}>${column}</th>`).join("");
  const rows = CLASS_SAMPLE.levels.map(([title, opened, finished, programs, seconds, error, hints], index) => `<tr>
    <td><i>${index + 1}</i>${inFrench(title)}</td>
    <td>${classHead(classMood(finished / opened))}<span class="class-share" style="--share:${finished / opened}"></span>${finished} / ${opened}</td>
    <td>${programs.toLocaleString("fr", { minimumFractionDigits: 1 })}</td>
    <td>${time(seconds)}</td>
    <td>${CLASS_ERRORS[error]}</td>
    <td>${hints}</td></tr>`).join("");
  return `<section class="class-levels"><h2>Progression et statistiques</h2><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table><p>Et ${CLASS_SAMPLE.fewLevels} niveaux ouverts par moins de 3 journaux, sans détail.</p></section>`;
}

// The empty page: the robot waits for the files, and opens its mouth when they come.
const classEmpty = () => `<div class="class-empty">
  <div class="class-drop">${classHead("curious")}${classHead("excited")}
    <div><h1>Les chiffres de la classe</h1><p>Donne-moi les journaux de séance. Je compte tout, je ne répète rien.</p>
    <button type="button" class="app-primary" data-class="choose">Choisir les fichiers</button><small>ou dépose-les ici</small></div></div>
  <p class="class-note">${inFrench("Rien n’est envoyé : cette page lit les fichiers sur cet ordinateur, et ne garde rien une fois fermée.")}</p></div>`;

// The ways to project the numbers: each script adds its own, a function of where the class is (`at`, the
// number, and `shown`, whether its answer shows).
const CLASS_LOOKS = {};

function classWindow({ filled = false, look, at = 0, shown = false, id = "" }) {
  const content = filled
    ? `<div class="class-projected is-${look}">${CLASS_LOOKS[look].draw({ at, shown })}
        <div class="class-foot"><span>${CLASS_SAMPLE.journals} journaux</span><button type="button" class="app-chip" data-class="again">Recommencer</button><button type="button" class="app-chip" data-class="levels">Progression et statistiques</button><button type="button" class="app-chip" data-class="add">Ajouter des fichiers</button></div>
      </div>${classLevels()}`
    : classEmpty();
  return `<div class="app-window class-window" ${id ? `id="${id}"` : ""} lang="fr" tabindex="-1">
    <header class="app-header is-barless"><a class="app-back">${appWordmark(21)}</a></header>
    <div class="class-page">${content}</div>
  </div>`;
}
