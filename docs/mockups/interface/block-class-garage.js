// The garage of the inspection, seen from above, stripped to what the story needs: a floor, a bay, the robot. The
// bay is where the files are dropped, then where the robot parks. The ways it comes in, still open, are films of
// the same scene (`numbers` in page.js): from the empty page to the first point of the inspection.
const GARAGE_BAY = { x: 512, y: 312 };
const GARAGE_SHAPES = {
  // The bay while it waits for the files, then around the robot.
  drop: { x: "242px", y: "70px", width: "540px", height: "366px" },
  bay: { x: "412px", y: "222px", width: "200px", height: "180px" },
};
const garageScene = () => `<svg class="garage-scene" viewBox="0 0 1024 506" preserveAspectRatio="xMidYMid slice"><g class="camera">
  <rect class="bay-line" rx="12"/><path class="bay-gap" d="M430 402H594"/><path class="bay-gate" d="M430 402H594"/>
  ${topShadow()}${topRobot()}
  ${[0, 1].map(index => `<g transform="translate(${GARAGE_BAY.x + 118} ${GARAGE_BAY.y - 112 + index * 62})"><g class="bip-${index}"><text class="scene-sound">bip</text></g></g>`).join("")}
</g></svg>`;

// What every film shares: the words go, the bay tightens, the robot moves, then the camera and the point come in.
function garageFilm({ lasts, parked, closed = parked, drive, more = [] }) {
  const drives = (selector, shade) => [selector, ...drive.map(([at, [x, y, turn], easing]) =>
    [at, { transform: `translate(${x - shade}px, ${y + shade}px) rotate(${turn}deg) scale(3)` }, easing])];
  const holds = (selector, from, to, start, end, easing) => [selector, [0, from], [start, from, easing], [end, to], [lasts, to]];
  return { lasts, moves: [
    holds(".class-drop", { opacity: 1, visibility: "visible" }, { opacity: 0, visibility: "hidden" }, 0, 200),
    holds(".bay-line", GARAGE_SHAPES.drop, GARAGE_SHAPES.bay, 150, 600, "cubic-bezier(.3, 1.3, .5, 1)"),
    holds(".bay-line", { strokeDasharray: "26 14" }, { strokeDasharray: "26 0" }, closed, closed + 200, "ease-out"),
    drives(".robot", 0), drives(".robot-shade", 5),
    holds(".camera", { transform: "translate(0px, 0px) scale(1)" }, { transform: "translate(-543px, -200px) scale(1.45)" }, parked + 350, lasts, "cubic-bezier(.4, 0, .2, 1)"),
    holds(".check-panel", { transform: "translateX(110%)" }, { transform: "none" }, parked + 450, lasts, "cubic-bezier(.2, .7, .2, 1)"),
    ...more,
  ] };
}
const { x: bayX, y: bayY } = GARAGE_BAY;
const CLASS_FILMS = {
  // 13. In from the left, a turn on the spot, and back into the bay.
  back: garageFilm({ lasts: 4500, parked: 3300,
    drive: [[0, [-120, 112, 90]], [450, [-120, 112, 90], "cubic-bezier(.3, .4, .3, 1)"], [1500, [bayX, 112, 90]], [1650, [bayX, 112, 90], movePop], [2050, [bayX, 112, 0]], [2200, [bayX, 112, 0], "cubic-bezier(.45, 0, .3, 1)"], [3300, [bayX, bayY, 0]], [4500, [bayX, bayY, 0]]],
    more: [popsAt(".bip-0", 2300, 4500), popsAt(".bip-1", 2800, 4500, 6)] }),
  // 14. Straight in from below, a little too far, and back to its place.
  straight: garageFilm({ lasts: 3000, parked: 1800,
    drive: [[0, [bayX, 620, 0]], [450, [bayX, 620, 0], "cubic-bezier(.2, .6, .3, 1)"], [1450, [bayX, bayY - 12, 0], "ease-in-out"], [1800, [bayX, bayY, 0]], [3000, [bayX, bayY, 0]]] }),
  // 15. The bay is the garage itself: its gate slides, the robot comes in, the gate shuts behind it.
  gate: garageFilm({ lasts: 3900, parked: 2700, closed: 400,
    drive: [[0, [bayX, 620, 0]], [900, [bayX, 620, 0], "cubic-bezier(.3, .4, .3, 1)"], [2100, [bayX, bayY, 0]], [3900, [bayX, bayY, 0]]],
    more: [[".bay-gap", [0, { opacity: 0 }], [600, { opacity: 0 }], [620, { opacity: 1 }], [3900, { opacity: 1 }]], [".bay-gate", [0, { opacity: 0, transform: "none" }], [560, { opacity: 0, transform: "none" }], [620, { opacity: 1, transform: "none" }, "ease-in-out"], [950, { opacity: 1, transform: "translateX(-176px)" }], [2150, { opacity: 1, transform: "translateX(-176px)" }, "ease-in-out"], [2550, { opacity: 1, transform: "none" }], [3900, { opacity: 1, transform: "none" }]]] }),
};
