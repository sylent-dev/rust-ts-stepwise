// The inspection of the robot: a point at a time, then the report whole; and the film
// before it, a list of moves over one length of time.

// Two stops for a point, then the report, the thanks of the robot and its farewell.
const CLASS_REPORT = CLASS_CHECKS.length * 2;
const CLASS_STOPS = CLASS_REPORT + 3;
const classStep = step => ({ check: CLASS_CHECKS[Math.floor(step / 2)], shown: step % 2 === 1, isReport: step === CLASS_REPORT, isBye: step > CLASS_REPORT });

// The report whole, a sheet of the same family as the licence to drive the robot, with its stamp.
const classReport = () => `<div class="report-sheet">
  <div class="report-head"><span>Contrôle technique du robot</span><img src="world-elements/daylight/logo.svg" alt=""></div>
  <ol>${CLASS_CHECKS.map(({ part, name, value, label, opinion, grade }) =>
    `<li><small>${part}</small><b>${name ?? classDigits(value)}</b><span>${label}</span><em class="is-${grade}"><i></i>${opinion}</em></li>`).join("")}</ol>
  <div class="report-result"><p><b>${CLASS_DONE}</b> niveaux terminés</p><small>Tous ensemble, vous avez fait le jeu entier plus de 3 fois.</small></div>
  <div class="report-stamp">Favorable</div>
</div><button type="button" class="goal-go check-go" data-class="next"><span>Fin du contrôle</span></button>`;

// What lights up on the robot seen from above, in the frame of robot.svg (64 by 64): its headlights alone. The
// outlines and the veils over its other parts are set aside (the owner, 2026-12-31).
const topMarks = () => `<g class="mark of-hints"><path class="mark-beam" d="M24 21 L10 -20 H31 L29 21Z M35 21 L33 -20 H54 L40 21Z"/></g>`;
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
