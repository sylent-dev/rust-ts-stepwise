// The robot in volume, read from robot-solid.json (world-elements/daylight), its hood and what is under it. It is
// drawn with the strokes of a view (block-park-scene.js), from the farthest to the nearest.
let robotRead;
const robotSolid = () => robotRead ??= JSON.parse(DRAWINGS["robot-solid"]);

// Its eyes look: an iris, a pupil, a glint; wide open, the pupil shrinks. Happy, they are two curves. `lid` is how far
// they are closed, `gaze` where they look.
const PARK_EYE = { iris: "#3fc3ff", wide: 3.7, high: 4 };
function drawParkEye(view, [x, y, z], way, { mood, lid, gaze }) {
  const { iris, wide } = PARK_EYE;
  if (mood === "happy") { view.line(ovalOf([x, y - 1.2, z], 2.9, 3, 20, 160), iris, 5.5 * Math.min(1, view.zoom / 2.8)); return; }
  const high = PARK_EYE.high * (1 - lid * .92);
  const isWide = mood === "wow";
  view.face(ovalOf([x, y, z], wide, isWide ? high * 1.15 : high), iris);
  view.face(ovalOf([x - way * .5 + gaze[0], y - .2 + gaze[1], z], wide * (isWide ? .4 : .52), high * (isWide ? .5 : .68)), INK);
  view.face(ovalOf([x - wide * .3, y + high * .4, z], wide * .29, high * .3), "#fff");
}
// Under the hood, a hole with its walls: the engine only shows through its opening.
const PARK_BAY = { half: 10, front: 0, back: -14, low: 9, top: 23.1 };
function drawParkBay(view) {
  const { half, front, back, low, top } = PARK_BAY;
  const rim = [[-half, top, front], [half, top, front], [half, top, back], [-half, top, back]];
  view.within(rim, () => {
    view.face([[-half, 0, front], [half, 0, front], [half, 40, back], [-half, 40, back]], INK);
    view.face([[-half, low, back], [half, low, back], [half, top, back], [-half, top, back]], litPaint("#444c5a", .2));
    view.face([[-half, low, back], [-half, low, front], [-half, top, front], [-half, top, back]], litPaint("#3a4250", -.2));
    view.solid(boxOf([0, low, -7.4], [17.5, 9.5, 11.6], "#7d8798"));
    for (const place of [[-4.3, -10.2], [4.3, -10.2], [-4.3, -4.8], [4.3, -4.8]]) view.solid(tubeOf("y", place, 2.5, 18.5, 22.4, PAINTS.yellow));
  });
  view.line([...rim, rim[0]], INK, Math.max(1, view.border * .5));
}
// `tracks` and `body` are two views of the same scene: the body leans when it brakes, its tracks don't. `open` is the
// angle of the hood, which turns around its rear edge. The camera is always on the side of its right track.
function drawParkRobot(tracks, body, { open, ...look }) {
  const { parts, eyes } = robotSolid();
  const angle = open * Math.PI / 180;
  const lifted = ([x, y, z]) => [x, 23 + (y - 23) * Math.cos(angle) + (z + 15) * Math.sin(angle), -15 + (z + 15) * Math.cos(angle) - (y - 23) * Math.sin(angle)];
  tracks.solid(parts.trackLeft);
  for (const part of ["body", "bumper", "visor"]) body.solid(parts[part]);
  const [x, y] = eyes.middle;
  for (const way of [-1, 1]) drawParkEye(body, [way * x, y, eyes.at], way, look);
  if (open) drawParkBay(body);
  body.solid(parts.hood, lifted);
  tracks.solid(parts.trackRight);
  for (const wheel of [-10, 0, 10]) for (const part of ["wheel", "hub"]) tracks.solid(parts[part], ([x, y, z]) => [x, y, z - 10 + wheel]);
}
