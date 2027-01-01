// The scene of the film (step 27k4): the robot parks in its garage, on a slab of the map laid on a white table (52),
// drawn on a canvas at any moment and from any camera. A canvas follows sixty images a second on a modest computer,
// where the same shapes in SVG would not. The robot is block-park-robot.js, the sun block-park-sun.js.
const PARK_WIDTH = 400;
const PARK_PAINT = { wall: "#e3e8ee", slats: "#d5dbe3", slab: "#f4f6f8", lines: "#d0d8e2", sun: "#fffcf2", shade: "#1f54b8" };
const PARK_GARAGE = { z: -38, half: 29, top: 35, high: 56, left: 62, deep: 4 };
const BOARD = { size: [136, 116], middle: [0, 4], radius: 7 };
const BOARD_CELLS = Array.from({ length: 9 }, (_, index) => (index - 4) * 16);
// The way in, behind the garage: as wide as three cells and a half.
const PARK_WAY = { size: [58, 74], middle: [0, -88], radius: 4 };
const PARK_CELLS = Array.from({ length: 5 }, (_, index) => -124 + index * 16);
// Where the light comes from, for the eye of the viewer: from the left, above, a little in front; then a paint in this
// light, from -1 to 1, in three flat tones, as the drawings of the game.
const PARK_LIGHT = [-.45, .75, .48];
const litPaint = (color, light) => mix(color, INK, light > .55 ? 0 : light > .1 ? .12 : .26);

// What is in front of a plane across the way, for the half of the robot that has gone through the door.
const cutAt = (points, plane) => points.flatMap((point, index) => {
  const next = points[(index + 1) % points.length];
  const [isIn, isNextIn] = [point[2] > plane, next[2] > plane];
  const part = (plane - point[2]) / (next[2] - point[2]);
  return [...isIn ? [point] : [], ...isIn === isNextIn ? [] : [point.map((value, axis) => value + (next[axis] - value) * part)]];
});

// The strokes of the scene, painted one over the other. `border` is the ink around the solids, `move` places what is
// drawn, and only what is in front of `plane` shows.
function parkView(context, camera, { border, move = point => point, plane }) {
  const cut = points => plane === undefined ? points : cutAt(points, plane);
  const trace = (points, isClosed = true) => {
    points.forEach((point, index) => { const [x, y] = camera.project(point); if (index) context.lineTo(x, y); else context.moveTo(x, y); });
    if (isClosed) context.closePath();
  };
  const paint = (shapes, color, { line = 0, ink = INK, alpha = 1 } = {}) => {
    context.beginPath();
    shapes.forEach(points => trace(points));
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.fill();
    if (line) { context.strokeStyle = ink; context.lineWidth = line; context.stroke(); }
    context.globalAlpha = 1;
  };
  const face = (points, color, more) => paint([cut(points.map(move))], color, more);
  const line = (points, color, width) => {
    const placed = points.map(move);
    if (plane !== undefined && placed.some(([, , z]) => z < plane)) return;
    context.beginPath();
    trace(placed, false);
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  };
  const solid = (part, place = point => point) => {
    const faces = facesOf(part, point => move(place(point)), camera.seen).map(found => ({ ...found, points: cut(found.points) })).filter(({ points }) => points.length > 2);
    if (border) paint(faces.map(({ points }) => points), INK, { line: border });
    const colors = {};
    for (const { points, normal } of faces) (colors[litPaint(part.color, dotOf(camera.look(normal), PARK_LIGHT))] ??= []).push(points);
    for (const [color, shapes] of Object.entries(colors)) paint(shapes, color, { line: .7, ink: color });
  };
  // What only shows through an opening.
  const within = (points, draw) => {
    context.save();
    context.beginPath();
    trace(points.map(move));
    context.clip();
    draw();
    context.restore();
  };
  return { border, zoom: camera.zoom, trace, paint, face, line, solid, within };
}

// The wall, its door and its shutter, which stops at `low`.
function drawParkWall(view, camera, { low, border, lineScale }) {
  const { z, half, top, high, left, deep } = PARK_GARAGE;
  const { wall, slats } = PARK_PAINT;
  const back = z - deep;
  const side = (x, up, way) => { if (camera.seen([way, 0, 0], [x, up / 2, z])) view.face([[x, 0, z], [x, up, z], [x, up, back], [x, 0, back]], litPaint(wall, -.4), { line: border }); };
  side(-half, top, 1);
  side(half, top, -1);
  slatsFrom(low, top).forEach((y, index) => {
    const up = Math.min(top, y + SHUTTER.slat);
    view.face([[-half, y, z - 2], [half, y, z - 2], [half, up, z - 2], [-half, up, z - 2]], litPaint(slats, index % 2 ? .6 : .3), { line: Math.min(border, 1.5 * lineScale) });
  });
  side(left, high, 1);
  side(-left, high, -1);
  if (camera.seen([0, 1, 0], [0, high, z])) view.face([[-left, high, z], [left, high, z], [left, high, back], [-left, high, back]], litPaint(wall, .7), { line: border });
  view.face([[-left, 0, z], [-half, 0, z], [-half, top, z], [half, top, z], [half, 0, z], [left, 0, z], [left, high, z], [-left, high, z]], litPaint(wall, .3), { line: border });
}

// The table: the shadow of the board, a tight one and a wide one. A canvas only fades the shadow of what it draws:
// the board is drawn far out of the picture, and its shadow alone falls in it.
function drawParkTable(context, view, width) {
  const thick = Number(chosen.boardthick);
  const unit = context.getTransform().a;
  const away = 4 * width;
  const under = (grow, [x, z]) => [BOARD, PARK_WAY].map(outline => roundedOutline({ ...outline, size: outline.size.map(value => value + grow) }).map(([a, b]) => [a + x, -thick, b + z]));
  context.save();
  context.translate(-away, 0);
  context.shadowOffsetX = away * unit;
  for (const [grow, aside, blur, dark] of [[0, [2, 3], .45, .22], [6, [7, 9], 1.6, .3]]) {
    context.shadowBlur = Number(chosen.boardsoft) * view.zoom * .5 * unit * blur;
    context.shadowColor = `rgb(58 85 112 / ${dark})`;
    view.paint(under(grow, aside), "#000");
  }
  context.restore();
  for (const outline of [PARK_WAY, BOARD]) view.solid({ axis: "y", from: -.2 - thick, to: -.2, outline, color: PARK_PAINT.slab });
}
// The floor, in the sun, then what the sun leaves dark. `placed` puts the robot where it is.
function drawParkFloor(context, view, { low, lineScale, placed }) {
  const { lines, sun, shade } = PARK_PAINT;
  const flat = [BOARD, PARK_WAY].map(outline => roundedOutline(outline).map(([x, z]) => [x, 0, z]));
  context.save();
  context.beginPath();
  flat.forEach(points => view.trace(points));
  context.clip();
  view.paint(flat, sun);
  for (const at of BOARD_CELLS) {
    const width = (at % 64 ? 1 : 2) * lineScale;
    view.line([[-68, 0, at + 4], [68, 0, at + 4]], lines, width);
    view.line([[at, 0, Math.abs(at) < 29 ? -125 : -54], [at, 0, 62]], lines, width);
  }
  for (const at of PARK_CELLS) view.line([[-29, 0, at], [29, 0, at]], lines, lineScale);
  const { parts } = robotSolid();
  const solids = ["trackLeft", "trackRight", "body", "visor"].map(name => endsOf(parts[name]).flat().map(placed));
  for (const shapes of sunShades(solids, low)) view.paint(shapes, shade, { alpha: rayShare(.13) });
  // Where its tracks touch the ground.
  for (let sheet = 0; sheet < 8; sheet += 1) view.paint([roundedOutline({ size: [38 + sheet * 1.8, 32 + sheet * 1.8], middle: [1.5, 1], radius: 6 + sheet }).map(([x, z]) => placed([x, 0, z]).with(1, 0))], INK, { alpha: .035 });
  context.restore();
}

// One image. `size` is the picture, 400 units wide; `shot` what parkAt (block-park-film.js) says of the moment.
function drawPark(context, size, { camera: shot, low, robot }) {
  const camera = cameraOf({ ...shot, middle: [size[0] / 2 + shot.side, size[1] / 2] });
  // From afar the ink is thinner, or it would fill the robot.
  const lineScale = Math.min(1, .34 + shot.zoom * .22);
  const [boardBorder, robotBorder, garageBorder] = ["boardline", "robotline", "garageline"].map(key => Number(chosen[key]) * lineScale);
  const scene = parkView(context, camera, { border: boardBorder });
  const placed = ([x, y, z]) => [x, y + robot.up, z + robot.z];
  const lean = robot.lean * Math.PI / 180;
  const leaning = ([x, y, z]) => placed([x, 6 + (y - 6) * Math.cos(lean) - z * Math.sin(lean), z * Math.cos(lean) + (y - 6) * Math.sin(lean)]);
  const robotFrom = plane => drawParkRobot(...[placed, leaning].map(move => parkView(context, camera, { border: robotBorder, move, plane })), robot);

  context.clearRect(0, 0, ...size);
  context.lineJoin = "round";
  context.lineCap = "round";
  drawParkTable(context, scene, size[0]);
  drawParkFloor(context, scene, { low, lineScale, placed });
  // The robot, whole behind the wall, then again its front once it is through the door.
  const { z, half } = PARK_GARAGE;
  const isThrough = robot.z - 21 > z;
  if (!isThrough) robotFrom();
  drawParkWall(scene, camera, { low, border: garageBorder, lineScale });
  if (isThrough) { robotFrom(); return; }
  context.save();
  context.beginPath();
  context.rect(-50, -50, size[0] + 100, size[1] + 100);
  scene.trace([[-half + 1, 0, z], [half - 1, 0, z], [half - 1, low, z], [-half + 1, low, z]]);
  context.clip("evenodd");
  robotFrom(z);
  context.restore();
}
