// The garage of the inspection, seen from above: the grid of the maps and the robot, nothing else. The files are
// dropped on six of its cells, then the robot parks on one. The ways it comes in, still open, are films of the
// same scene (`numbers` in page.js): from the empty page to the first point of the inspection.
const GARAGE_ZOOM = 3;
// The middle of the cell where the robot parks, and of the one above it, in the frame of the scene.
const GARAGE_CELL = { x: 512, y: 312 };
const GARAGE_ABOVE = GARAGE_CELL.y - CELL * GARAGE_ZOOM;
// The robot parks in the middle, so that the thicker lines of the grid, one every five cells, stay at the sides.
const GARAGE_GROUND = Array.from({ length: 5 }, () => ".".repeat(15));
function garageScene() {
  const corner = [GARAGE_CELL.x - 7.5 * CELL * GARAGE_ZOOM, GARAGE_CELL.y - 2.5 * CELL * GARAGE_ZOOM];
  return `<svg class="garage-scene" viewBox="0 0 1024 506" preserveAspectRatio="xMidYMin slice"><g class="camera">
    <g transform="translate(${corner.join(" ")}) scale(${GARAGE_ZOOM})">${drawFloor(groundOf(GARAGE_GROUND), KEPT)}</g>
    <rect class="drop-zone" x="224" y="24" width="576" height="384" rx="6"/>
    ${topShadow()}${topRobot()}${byeHead()}
    ${[0, 1].map(index => `<g transform="translate(${GARAGE_CELL.x + 104} ${GARAGE_CELL.y - 130 + index * 66})"><g class="bip-${index}"><text class="scene-sound">bip</text></g></g>`).join("")}
  </g></svg>`;
}

// What every film shares: the words and their zone go, the robot moves, then the camera and the point come in.
function garageFilm({ lasts, parked, drive, more = [] }) {
  const drives = (selector, shade) => [selector, ...drive.map(([at, [x, y, turn], easing]) =>
    [at, { transform: `translate(${x - shade}px, ${y + shade}px) rotate(${turn}deg) scale(${GARAGE_ZOOM})` }, easing])];
  const holds = (selector, from, to, start, end, easing) => [selector, [0, from], [start, from, easing], [end, to], [lasts, to]];
  return { lasts, moves: [
    holds(".class-drop", { opacity: 1, visibility: "visible" }, { opacity: 0, visibility: "hidden" }, 0, 250),
    holds(".drop-zone", { opacity: 1 }, { opacity: 0 }, 0, 250),
    drives(".robot", 0), drives(".robot-shade", 5),
    holds(".camera", { transform: "translate(0px, 0px) scale(1)" }, { transform: "var(--camera-point)" }, parked + 250, lasts, "cubic-bezier(.4, 0, .2, 1)"),
    holds(".check-panel", { transform: "translateX(100%)" }, { transform: "none" }, parked + 250, lasts, "cubic-bezier(.4, 0, .2, 1)"),
    ...more,
  ] };
}
const { x: cellX, y: cellY } = GARAGE_CELL;
const CLASS_FILMS = {
  // 13. In from the left, a turn on the spot, and back into its cell.
  back: garageFilm({ lasts: 4000, parked: 3000,
    drive: [[0, [-120, GARAGE_ABOVE, 90]], [200, [-120, GARAGE_ABOVE, 90], "cubic-bezier(.3, .4, .3, 1)"], [1250, [cellX, GARAGE_ABOVE, 90]], [1400, [cellX, GARAGE_ABOVE, 90], movePop], [1800, [cellX, GARAGE_ABOVE, 0]], [1950, [cellX, GARAGE_ABOVE, 0], "cubic-bezier(.45, 0, .3, 1)"], [3000, [cellX, cellY, 0]], [4000, [cellX, cellY, 0]]],
    more: [popsAt(".bip-0", 2050, 4000), popsAt(".bip-1", 2550, 4000, 6)] }),
  // 14. Straight in from below, a little too far, and back to its place.
  straight: garageFilm({ lasts: 2550, parked: 1550,
    drive: [[0, [cellX, 620, 0]], [200, [cellX, 620, 0], "cubic-bezier(.2, .6, .3, 1)"], [1200, [cellX, cellY - 14, 0], "ease-in-out"], [1550, [cellX, cellY, 0]], [2550, [cellX, cellY, 0]]] }),
};
