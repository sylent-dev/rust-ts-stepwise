// 11. The inspection line: a lane and its arches, one for each point. The robot really drives from an arch to the
// next, and the camera goes with it, so that the film never stops until the report.
const lineArch = key => `<svg class="line-arch" viewBox="0 0 300 300"><rect x="20" y="0" width="34" height="300" rx="8" fill="${INK}"/><rect x="246" y="0" width="34" height="300" rx="8" fill="${INK}"/><path d="M37 0V300M263 0V300" stroke="${PAINTS.yellow}" stroke-width="10" stroke-dasharray="18 18"/>${key === "walls" ? "" : `<rect class="line-ray" x="54" y="146" width="192" height="8" fill="#3fc3ff"/>`}</svg>`;
CLASS_LOOKS.line = {
  scene: () => `<div class="line-world">
      <section class="line-stop is-street"><div class="line-lane"></div><div class="line-gate"><i></i></div><h1>Contrôle technique</h1></section>
      ${CLASS_CHECKS.map(({ key }, index) => `<section class="line-stop of-${key}"><div class="line-lane"></div>${lineArch(key)}${key === "walls" ? `<div class="line-wall">${appCell({ wall: true })}</div>` : ""}<div class="line-board" data-step="${index * 2}"></div></section>`).join("")}
    </div>
    <svg class="line-robot" viewBox="-60 -60 120 120">${topShadow()}${topRobot()}</svg>
    <div class="line-bonk">Bonk !</div>`,
  // Each arch keeps its board: the next one is written while the robot is on its way.
  show(stage, key, step) {
    const board = stage.querySelector(`.line-stop.of-${key} .line-board`);
    if (board) board.innerHTML = checkPanel(step);
    stage.style.setProperty("--stop", Math.floor(step / 2) + 1);
  },
  film: (() => {
    const lasts = 4600;
    const goes = stop => ({ transform: `translateX(${-stop * 100}cqw)` });
    return { lasts, moves: [...doorOpens(lasts),
      [".line-robot", [0, { transform: "translateX(-40cqw)" }], [850, { transform: "translateX(-40cqw)" }, "cubic-bezier(.2, .6, .4, 1)"], [2000, { transform: "none" }], [lasts, { transform: "none" }]],
      [".line-gate i", [0, { transform: "none" }], [2150, { transform: "none" }, "ease-in-out"], [2700, { transform: "rotate(-84deg)" }], [lasts, { transform: "rotate(-84deg)" }]],
      [".line-world", [0, goes(0)], [2650, goes(0), "cubic-bezier(.5, 0, .3, 1)"], [4400, goes(1)], [lasts, goes(1)]],
    ] };
  })(),
};
