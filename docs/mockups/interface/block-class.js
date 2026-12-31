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

// What a number of cells is like, if a cell were a meter wide: the farthest of these that it has gone past, in
// meters, as the crow flies between two towns. The other analogies are computed from the numbers of the class.
const CLASS_DISTANCES = [
  [100, "plus long qu’une ligne droite de stade"], [330, "plus haut que la tour Eiffel"], [1910, "plus long que les Champs-Élysées"], [4806, "plus haut que le mont Blanc"],
  [8849, "plus haut que l’Everest"], [10000, "plus loin que de Lille à Roubaix"], [17600, "plus loin que de Paris à Versailles"], [21097, "plus long qu’un semi-marathon"],
  [26300, "plus loin que de Marseille à Aix-en-Provence"], [33000, "plus large que la Manche"], [42195, "plus long qu’un marathon"], [50000, "plus loin que de Nantes à Saint-Nazaire"], [100000, "plus loin que de la Terre à l’espace"],
];
const distanceLike = cells => {
  const passed = CLASS_DISTANCES.filter(([meters]) => meters <= cells).at(-1);
  return passed ? `À 1 mètre la case : ${passed[1]}` : "À 1 mètre la case : un bon échauffement";
};

// The points of the technical inspection of the robot, in their order: the numbers of the class, each on the
// part of the vehicle that it wears out. For each: the part, what the class is asked, the number (`name`
// when the answer is a name), the words under it, what it is like, then the opinion of the garage and its grade (good, worn, bad).
const CLASS_CHECKS = [
  { key: "programs", part: "Moteur", asks: "Combien de programmes a-t-il exécutés ?", value: 912, label: "programmes exécutés", like: "Un toutes les 7 secondes, pendant toute la séance", opinion: "Tourne rond", grade: "good" },
  { key: "steps", part: "Boîte de vitesses", asks: "Combien de pas, en tout ?", value: 41370, label: "pas exécutés", like: "À la vitesse normale : 5 h 45 de route, sans une pause", opinion: "Un pas à la fois", grade: "good" },
  { key: "cells", part: "Chenilles", asks: "Combien de cases a-t-il parcourues ?", value: 12860, label: "cases parcourues", like: distanceLike(12860), opinion: "Usure normale", grade: "good" },
  { key: "hints", part: "Phares", asks: "Combien d’indices avez-vous demandés ?", value: 64, label: "indices demandés", like: "Un indice pour 4 niveaux terminés", opinion: "Éclairent le chemin", grade: "good" },
  { key: "manual", part: "Carnet d’entretien", asks: "Combien de fois avez-vous ouvert le manuel ?", value: 138, label: "coups d’œil au manuel", like: "7 fois par élève, en moyenne", opinion: "Bien tenu", grade: "good" },
  { key: "stopped", part: "Freins", asks: "Combien de programmes avez-vous arrêtés avant la fin ?", value: 96, label: "arrêts avant la fin", like: "Un programme sur 10", opinion: "Répondent vite", grade: "good" },
  { key: "hardest", part: "Banc d’essai", asks: "Quel niveau vous a demandé le plus de programmes ?", value: 118, name: "Chasse aux bugs", label: "118 programmes", like: "Un programme sur 8, pour lui tout seul", opinion: "A tenu la charge", grade: "worn" },
  { key: "star", part: "Panne la plus fréquente", asks: "Quelle est votre erreur star ?", value: 87, name: "Un nom mal écrit", label: "NameError, 87 fois", like: "Le garage en voit passer tous les jours", opinion: "À surveiller", grade: "worn" },
  { key: "walls", part: "Pare-chocs", asks: "Combien de murs a-t-il touchés ?", value: 214, label: "murs touchés", like: "Un toutes les 29 secondes", opinion: "À changer", grade: "bad" },
];
const CLASS_DONE = 231;
const classDigits = value => value.toLocaleString("fr");

// Under the numbers: a row for each level that three journals at least opened, with a light as those of the report.
const CLASS_COLUMNS = [["Niveau"], ["Terminé", "journaux qui l’ont terminé, sur ceux qui l’ont ouvert"], ["Programmes", "en moyenne, pour chaque journal qui l’a ouvert"],
  ["Temps", "entre son ouverture et sa fin, la médiane"], ["Erreur star", "l’erreur la plus rencontrée"], ["Indices", "journaux qui ont demandé son indice"]];
const classGrade = share => share > .9 ? "good" : share > .7 ? "worn" : "bad";
function classLevels() {
  const time = seconds => seconds === undefined ? "–" : seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${String(seconds % 60).padStart(2, "0")}`;
  const head = CLASS_COLUMNS.map(([column, tip]) => `<th ${tip ? `title="${tip}"` : ""}>${column}</th>`).join("");
  const rows = CLASS_SAMPLE.levels.map(([title, opened, finished, programs, seconds, error, hints], index) => `<tr>
    <td><i>${index + 1}</i>${inFrench(title)}</td>
    <td><span class="class-light is-${classGrade(finished / opened)}"></span><span class="class-share" style="--share:${finished / opened}"></span>${finished} / ${opened}</td>
    <td>${programs.toLocaleString("fr", { minimumFractionDigits: 1 })}</td>
    <td>${time(seconds)}</td>
    <td>${CLASS_ERRORS[error]}</td>
    <td>${hints}</td></tr>`).join("");
  return `<section class="class-levels"><h2>Progression et statistiques</h2><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table><p>Et ${CLASS_SAMPLE.fewLevels} niveaux ouverts par moins de 3 journaux, sans détail.</p></section>`;
}

// The door of the garage: the empty page, where the files are dropped; it rolls up once they are given.
const garageDoor = isWaiting => `<div class="garage-front ${isWaiting ? "" : "is-opening"}" ${isWaiting ? "" : "aria-hidden=\"true\""}>
  <div class="garage-sign">Contrôle technique</div>
  <div class="garage-door"><div class="garage-slats">
    <h1>Les chiffres de la classe</h1><p>Dépose ici les journaux de séance : le robot passe au contrôle.</p>
    <button type="button" class="app-primary" data-class="choose" ${isWaiting ? "" : "tabindex=\"-1\""}>Choisir les fichiers</button></div></div>
  <p class="class-note">${inFrench("Rien n’est envoyé : cette page lit les fichiers sur cet ordinateur, et ne garde rien une fois fermée.")}</p></div>`;

// The ways to play the inspection: each script adds its own. `scene` draws the garage as it is once the robot is
// parked, `film` gives the length and the moves of what comes before.
const CLASS_LOOKS = {};

function classWindow({ filled = false, look, id = "" }) {
  const content = filled
    ? `<div class="class-projected"><div class="class-stage is-${look}">${CLASS_LOOKS[look].scene()}<div class="check-panel"></div><div class="report"></div>${garageDoor(false)}</div>
        <div class="class-foot"><span>${CLASS_SAMPLE.journals} journaux</span><button type="button" class="app-chip class-skip" data-class="next">Passer la vidéo</button><button type="button" class="app-chip" data-class="again">Revoir depuis le début</button><button type="button" class="app-chip" data-class="levels">Progression et statistiques</button><button type="button" class="app-chip" data-class="add">Ajouter des fichiers</button></div>
      </div>${classLevels()}`
    : garageDoor(true);
  return `<div class="app-window class-window" ${id ? `id="${id}"` : ""} lang="fr" tabindex="-1">
    <header class="app-header is-barless"><a class="app-back">${appWordmark(21)}</a></header>
    <div class="class-page">${content}</div>
  </div>`;
}
