// The inspection of the robot: a point at a time, then the report whole; and the film
// before it, a list of moves over one length of time.

// Two stops for a point, then the report, the thanks of the robot and its farewell.
const CLASS_REPORT = CLASS_CHECKS.length * 2;
const CLASS_STOPS = CLASS_REPORT + 3;
const classStep = step => ({ check: CLASS_CHECKS[Math.floor(step / 2)], shown: step % 2 === 1, isReport: step === CLASS_REPORT, isBye: step > CLASS_REPORT });

// One point of the inspection: the question first, for the class to guess, then the measure and the opinion.
function checkPanel(step) {
  const { check, shown } = classStep(step);
  const at = Math.floor(step / 2);
  const answer = !shown ? `<b class="is-unknown">?</b>` : check.name ? `<b class="is-name">${check.name}</b>` : `<b data-count="${check.value}">${classDigits(check.value)}</b>`;
  return `<p class="check-place">Point de contrôle ${at + 1} / ${CLASS_CHECKS.length}</p>
    <h1>${check.part}</h1>
    <p class="check-asks">${inFrench(check.asks)}</p>
    <div class="check-answer">${answer}<span>${shown ? check.label : "&nbsp;"}</span></div>
    <p class="check-like">${shown ? inFrench(check.like) : "&nbsp;"}</p>
    <div class="check-foot"><p class="check-opinion is-${check.grade} ${shown ? "" : "is-waiting"}"><i></i>${check.opinion}</p>
      <button type="button" class="app-primary" data-class="next">${!shown ? "Contrôler" : at === CLASS_CHECKS.length - 1 ? "Voir le rapport" : "Point suivant"}</button></div>`;
}

// The report whole, a sheet of the same family as the licence to drive the robot, with its stamp.
const classReport = () => `<div class="report-sheet">
  <div class="report-head"><span>Contrôle technique du robot</span><img src="world-elements/daylight/logo.svg" alt=""></div>
  <ol>${CLASS_CHECKS.map(({ part, name, value, label, opinion, grade }) =>
    `<li><small>${part}</small><b>${name ?? classDigits(value)}</b><span>${label}</span><em class="is-${grade}"><i></i>${opinion}</em></li>`).join("")}</ol>
  <div class="report-result"><p><b>${CLASS_DONE}</b> niveaux terminés</p><small>Tous ensemble, vous avez fait le jeu entier plus de 3 fois.</small></div>
  <div class="report-stamp">Favorable</div>
</div><button type="button" class="app-primary report-next" data-class="next">Fin du contrôle</button>`;

// The parts of the robot seen from above, in the frame of robot.svg (64 by 64): what lights up on it when its
// part is inspected.
const TOP_MARKS = {
  programs: `<rect x="21" y="32" width="22" height="15" rx="3.5"/>`,
  steps: `<rect x="16" y="14" width="32" height="36" rx="9"/>`,
  cells: `<rect x="10" y="14" width="10" height="36" rx="4"/><rect x="44" y="14" width="10" height="36" rx="4"/>`,
  hints: `<path class="mark-beam" d="M24 21 L10 -20 H31 L29 21Z M35 21 L33 -20 H54 L40 21Z"/><rect x="20" y="18" width="24" height="11" rx="5.5"/>`,
  manual: `<path d="M23 34.5 Q28 32.5 32 34.5 Q36 32.5 41 34.5 V45 Q36 43 32 45 Q28 43 23 45Z M32 34.5 V45"/>`,
  stopped: `<rect x="10" y="42" width="10" height="8" rx="3"/><rect x="44" y="42" width="10" height="8" rx="3"/><path class="mark-skid" d="M15 53V62M49 53V62"/>`,
  hardest: `<circle cx="32" cy="32" r="29"/><path d="M32 3 V-2 M61 32 H66 M3 32 H-2 M32 61 V66"/>`,
  star: `<path d="M32 33 L40 46.5 H24Z M32 38 V41.5 M32 44 V44.2"/>`,
  walls: `<path class="mark-front" d="M17 15 Q18 11.5 24 11.5 H40 Q46 11.5 47 15"/><path d="M32 7 V2 M22 7.5 L19 3 M42 7.5 L45 3"/>`,
};
const topMarks = () => Object.entries(TOP_MARKS).map(([key, shapes]) => `<g class="mark of-${key}">${shapes}</g>`).join("");
// The robot seen from above, its middle on the origin; it looks up at no turn.
const topRobot = () => `<g class="robot"><g transform="translate(-32 -32)"><g class="robot-body"><image href="${element("robot")}" width="64" height="64"/></g>${topMarks()}</g></g>`;
const topShadow = () => `<g class="robot-shade" opacity=".22"><image href="${element("robot-shadow")}" x="-32" y="-32" width="64" height="64"/></g>`;

// A film: every move is a list of moments over the same length, `[milliseconds, styles, easing up to the next one]`,
// on what a selector finds. The styles of the page are those of its end, so that it may be left at any time.
function playFilm(stage, { lasts, moves }) {
  const played = moves.flatMap(([selector, ...moments]) => [...stage.querySelectorAll(selector)].map(shape =>
    shape.animate(moments.map(([at, styles, easing = "linear"]) => ({ offset: at / lasts, easing, ...styles })), { duration: lasts, fill: "both" })));
  return {
    played,
    ended: Promise.all(played.map(move => move.finished)).then(() => true, () => false),
    skip: () => played.forEach(move => move.finish()),
    leave: () => played.forEach(move => move.cancel()),
  };
}
const movePop = "cubic-bezier(.3, 1.6, .5, 1)";
// What pops at a moment, and goes a little later: a sound written on the scene.
const popsAt = (selector, at, lasts, turn = -8) => [selector, [0, { transform: "scale(0)", opacity: 1 }], [at, { transform: "scale(0)", opacity: 1 }, movePop], [at + 160, { transform: `scale(1) rotate(${turn}deg)`, opacity: 1 }], [at + 430, { transform: `scale(1) rotate(${turn}deg)`, opacity: 1 }], [at + 560, { transform: `scale(1) rotate(${turn}deg)`, opacity: 0 }], [lasts, { transform: `scale(1) rotate(${turn}deg)`, opacity: 0 }]];
