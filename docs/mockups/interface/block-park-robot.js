// The robot in volume, read from robot-solid.json (world-elements/daylight), its eyes, its hood and what is under it. It
// is drawn with the strokes of a view (block-park-scene.js), from the farthest to the nearest.
let robotRead;
const robotSolid = () => robotRead ??= JSON.parse(DRAWINGS["robot-solid"]);
const movedBy = ([a, b, c]) => ([x, y, z]) => [x + a, y + b, z + c];

// Its eyes look: an iris, a pupil, a glint; wide open, the pupil shrinks. Happy, they are two curves. `lid` is how far
// they are closed, `gaze` where they look.
function drawParkEye(view, [x, y, z], way, { mood, lid, gaze }) {
  const { iris, size, pupil, glint, happy, ...moods } = robotSolid().eyes;
  if (mood === "happy") { view.line(ovalOf([x, y + happy.up, z], ...happy.size, ...happy.arc), iris, happy.line * view.zoom); return; }
  const { stretch, pupil: part } = moods[mood];
  const [wide, high] = [size[0], size[1] * (1 - lid * .92)];
  view.face(ovalOf([x, y, z], wide, high * stretch), iris);
  view.face(ovalOf([x - way * pupil.inward + gaze[0], y + pupil.up + gaze[1], z], wide * part[0], high * part[1]), pupil.color);
  view.face(ovalOf([x + wide * glint.place[0], y + high * glint.place[1], z], wide * glint.size[0], high * glint.size[1]), glint.color);
}
// Under the hood, a hole with its walls: the engine only shows through its opening.
function drawParkBay(view) {
  const { bay: { left, right, front, back, low, top, ...paints }, block, cylinder, cylinderPlaces } = robotSolid().engine;
  const rim = [[left, top, front], [right, top, front], [right, top, back], [left, top, back]];
  view.within(rim, () => {
    view.face([[left, 0, front], [right, 0, front], [right, 40, back], [left, 40, back]], paints.ground);
    view.face([[left, low, back], [right, low, back], [right, top, back], [left, top, back]], litPaint(paints.backWall, .2));
    view.face([[left, low, back], [left, low, front], [left, top, front], [left, top, back]], litPaint(paints.sideWall, -.2));
    view.solid(block);
    for (const place of cylinderPlaces) view.solid(cylinder, movedBy(place));
  });
  view.line([...rim, rim[0]], INK, 1);
}
// `tracks` and `body` are two views of the same scene: the body leans when it brakes, its tracks don't. `open` is the
// angle of the hood, which turns around its rear edge. The camera is always on the side of its right track.
function drawParkRobot(tracks, body, { open, ...look }) {
  const { parts, eyes, hinge: [hingeUp, hingeBack], wheelPlaces } = robotSolid();
  const angle = open * Math.PI / 180;
  const lifted = ([x, y, z]) => [x, hingeUp + (y - hingeUp) * Math.cos(angle) + (z - hingeBack) * Math.sin(angle), hingeBack + (z - hingeBack) * Math.cos(angle) - (y - hingeUp) * Math.sin(angle)];
  tracks.solid(parts.trackLeft);
  for (const part of ["body", "bumper", "visor"]) body.solid(parts[part]);
  const [x, y] = eyes.middle;
  for (const way of [-1, 1]) drawParkEye(body, [way * x, y, eyes.at], way, look);
  if (open) drawParkBay(body);
  body.solid(parts.hood, lifted);
  tracks.solid(parts.trackRight);
  for (const place of wheelPlaces) for (const part of ["wheel", "hub"]) tracks.solid(parts[part], movedBy(place));
}
