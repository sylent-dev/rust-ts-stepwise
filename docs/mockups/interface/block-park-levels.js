// The levels of the class (step 27k4), for the teacher, after the session: where the game blocks. It takes the place of
// the scene in the window, from its status bar, and never shows by itself: the class doesn't need it. Two ways to choose
// from. Its style is block-park-levels.css.
const LEVELS_VIEWS = {
  table: { name: "101 · The table", text: "Every level in the order of the path, the three that took the most programs marked." },
  first: { name: "102 · What blocks first", text: "The three levels that took the most programs, and why, then the table." },
};
// For each level: the learners who opened it, those who finished it, those still on it when the session ended, the
// programs for each learner, the median time in seconds, the error met the most, the learners who asked for its hint.
// Who is in none of the two went on without finishing it. Fewer than three times: no median.
const LEVELS_SAMPLE = [
  ["Premiers pas", 20, 20, 0, 1.9, 95, "wall", 1], ["Au coin de la rue", 20, 20, 0, 2.4, 170, "wall", 2], ["Lignes en vrac", 20, 20, 0, 3.1, 240, "wall", 4],
  ["Un long chemin", 20, 20, 0, 2.2, 185, "colon", 2], ["Pas à pas", 20, 19, 1, 3.6, 330, "indent", 5], ["Chasse aux bugs", 19, 16, 2, 6.2, 560, "wall", 11],
  ["Grosses vagues", 17, 16, 1, 4.1, 410, "wall", 5], ["Petites vagues", 16, 15, 1, 3.3, 290, "wall", 3], ["Tapis rouge", 15, 15, 0, 2.7, 205, "name", 1],
  ["Le carré d’or", 15, 14, 1, 4.4, 435, "name", 6], ["Oups, mauvaise rangée", 14, 12, 1, 4.9, 480, "wall", 7], ["Où est le mur ?", 12, 10, 2, 5.3, 515, "colon", 6],
  ["Toujours à gauche", 10, 8, 2, 5.8, 590, "equals", 5], ["Le fil rouge", 7, 4, 3, 5.1, 540, "equals", 3], ["Décapage", 4, 2, 2, 4.5, undefined, "indent", 1],
].map(([title, opened, finished, still, programs, seconds, error, hints], index) => ({ number: index + 1, title, opened, finished, still, programs, seconds, error, hints }));
// An error has its name in Python, as on the card, then what caused it, since two of them have the same name.
const LEVELS_ERRORS = {
  wall: ["RobotError", "un mur devant le robot"], colon: ["SyntaxError", "un « : » manquant"], equals: ["SyntaxError", "« = » au lieu de « == »"],
  indent: ["IndentationError", "un mauvais décalage"], name: ["NameError", "un nom mal écrit"],
};
const hardestLevels = () => [...LEVELS_SAMPLE].sort((one, other) => other.programs - one.programs).slice(0, 3);
const inTenths = value => value.toLocaleString("fr", { minimumFractionDigits: 1 });
const inMinutes = seconds => seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${String(seconds % 60).padStart(2, "0")}`;
const errorOf = error => `<b>${LEVELS_ERRORS[error][0]}</b> ${inFrench(LEVELS_ERRORS[error][1])}`;

const hardestCards = () => `<h3>Là où la classe a le plus cherché</h3><ul class="levels-hardest">${hardestLevels().map(({ number, title, opened, programs, seconds, error, hints }) => `<li>
  <h4><i>${number}</i>${inFrench(title)}</h4><p class="levels-much"><b>${inTenths(programs)}</b> programmes par élève</p>
  ${seconds === undefined ? "" : `<p>${inMinutes(seconds)} pour le finir</p>`}<p>${hints} élèves sur ${opened} ont demandé l’indice</p><p class="levels-error">${errorOf(error)}</p></li>`).join("")}</ul>`;
const levelsTable = () => {
  const hardest = hardestLevels();
  const row = level => {
    const { number, title, opened, finished, still, programs, seconds, error, hints } = level;
    return `<tr class="${hardest.includes(level) ? "is-hard" : ""}"><td><i>${number}</i>${inFrench(title)}</td>
      <td><span class="levels-share" style="--finished: ${finished}; --still: ${still}; --left: ${opened - finished - still}; --opened: ${opened}"><i></i><i></i><i></i></span>${finished} / ${opened}</td>
      <td>${inTenths(programs)}</td><td>${seconds === undefined ? "–" : inMinutes(seconds)}</td><td>${hints}</td><td>${errorOf(error)}</td></tr>`;
  };
  return `<table class="levels-table"><thead><tr><th>Niveau</th><th>Terminé</th><th>Programmes<br>par élève</th><th>Temps<br>médian</th><th>Indice<br>demandé</th><th>Erreur la plus fréquente</th></tr></thead><tbody>${LEVELS_SAMPLE.map(row).join("")}</tbody></table>`;
};
const levelsLegend = () => `<p class="levels-legend"><span><i class="is-finished"></i>terminé</span><span><i class="is-still"></i>encore dessus à la fin de la séance</span><span><i class="is-left"></i>laissé pour un autre</span></p>`;
const levelsView = (kind = chosen.levelsview) => `<div class="levels-page is-${kind}"><h2>Progression et statistiques</h2>
  ${kind === "first" ? `${hardestCards()}<h3>Tous les niveaux</h3>` : ""}${levelsLegend()}${levelsTable()}
  <p class="levels-few">${CLASS_SAMPLE.fewLevels} autres niveaux, ouverts par moins de 3 élèves, ne sont pas détaillés.</p></div>`;

const levelsWindow = () => `<div class="app-window class-window levels-window" id="levels-alone" lang="fr"><header class="app-header is-barless"><a class="app-back">${appWordmark(21)}</a></header>
  <div class="class-page"><div class="class-projected"><div class="levels-scroll" tabindex="0">${levelsView()}</div>
  <div class="class-foot"><span>${CLASS_SAMPLE.journals} journaux</span><button type="button" class="app-chip" tabindex="-1">Revenir au contrôle</button></div></div></div></div>`;
// The way chosen, on the page at once.
function dressLevels() {
  document.documentElement.dataset.levelsview = chosen.levelsview;
  for (const tab of document.querySelectorAll('button[data-variant="levelsview"]')) tab.setAttribute("aria-pressed", tab.dataset.value === chosen.levelsview);
  for (const place of document.querySelectorAll(".levels-scroll")) place.innerHTML = levelsView();
}
// In the window of the film, its button opens the levels then goes back to the scene, which waits for it.
function readLevels(isReading) {
  const screen = parkScreen();
  parkLive.isReading = isReading;
  screen.classList.toggle("is-reading", isReading);
  screen.querySelector('[data-park="levels"]').dataset.says = isReading ? "back" : "levels";
  if (isReading) screen.querySelector(".levels-scroll").focus({ preventScroll: true });
  else if (!parkLive.isPlaying || parkLive.time >= PARK.ends) focusGo();
}
