// The robot parks (step 27k4): the board of the storyboard (52) drawn on a canvas, at any moment of the film and from
// any camera. A canvas follows sixty images a second on a modest computer, where the same shapes in SVG would not.
const PARK_GARAGE = { z: -38, half: 29, top: 35, high: 56, left: 62, deep: 4 };
// The way in, behind the garage: as wide as three cells and a half.
const PARK_WAY = { size: [58, 74], middle: [0, -88], radius: 4 };
const PARK_CELLS = Array.from({ length: 5 }, (_, index) => -124 + index * 16);

// What is in front of a plane across the way, for the half of the robot that has gone through the door.
const cutAt = (points, plane) => points.flatMap((point, index) => {
  const next = points[(index + 1) % points.length];
  const [isIn, isNextIn] = [point[2] > plane, next[2] > plane];
  const part = (plane - point[2]) / (next[2] - point[2]);
  return [...isIn ? [point] : [], ...isIn === isNextIn ? [] : [point.map((value, axis) => value + (next[axis] - value) * part)]];
});

// The same functions as the view of a still picture, for the drawings of the robot to be the same: they give the
// strokes a number each, which these drawings put in order, and `draw` paints them in that order.
function canvasView(context, camera, style, { move = point => point, plane } = {}) {
  const strokes = [];
  const keep = stroke => `${strokes.push(stroke) - 1} `;
  const cut = points => plane === undefined ? points : cutAt(points, plane);
  const trace = (points, isClosed = true) => {
    points.forEach((point, index) => { const [x, y] = camera.project(point); if (index) context.lineTo(x, y); else context.moveTo(x, y); });
    if (isClosed) context.closePath();
  };
  const paint = (shapes, color, { line = 0, ink = color, alpha = 1 } = {}) => {
    context.beginPath();
    shapes.forEach(points => trace(points));
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.fill();
    if (line) { context.strokeStyle = ink; context.lineWidth = line; context.stroke(); }
    context.globalAlpha = 1;
  };
  const face = (points, color, more = {}) => keep(() => paint([cut(points.map(move))], color, typeof more === "object" ? more : {}));
  const line = (points, color = style.ink, width = 3) => keep(() => {
    const placed = points.map(move);
    if (plane !== undefined && placed.some(([, , z]) => z < plane)) return;
    context.beginPath();
    trace(placed, false);
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  });
  const solid = (part, place = point => point, border = style.line) => keep(() => {
    const faces = facesOf(part, point => move(place(point)), camera.seen).map(found => ({ ...found, points: cut(found.points) })).filter(({ points }) => points.length > 2);
    if (border) paint(faces.map(({ points }) => points), style.ink, { line: border });
    const colors = {};
    for (const { points, normal } of faces) (colors[style.paint(part.color, dotOf(camera.look(normal), SKETCH_LIGHT)).fill] ??= []).push(points);
    for (const [color, shapes] of Object.entries(colors)) paint(shapes, color, { line: .7 });
  });
  const within = (points, content, mark = "") => `${mark}${keep(() => { context.save(); context.beginPath(); trace(points.map(move)); context.clip(); })}${content}${mark}${keep(() => context.restore())}`;
  const draw = names => { for (const name of names.split(" ")) if (name) strokes[name](); };
  return { style, face, line, solid, within, oval: ovalOf, seen: (normal, center) => camera.seen(normal, move(center)), turn: camera.turn, zoom: camera.zoom, trace, paint, draw };
}

// The wall, its door and its shutter, with the sheet that waits for the inspection.
function drawParkWall(view, { low }) {
  const { z, half, top, high, left, deep } = PARK_GARAGE;
  const { style } = view;
  const back = z - deep;
  const paintOf = (color, light) => style.paint(color, light).fill;
  const inked = { ink: style.ink, line: Number(chosen.garageline) * style.lineScale };
  const across = (from, to, down, up, at = z) => [[from, down, at], [to, down, at], [to, up, at], [from, up, at]];
  const side = (x, down, up, way) => view.seen([way, 0, 0], [x, up / 2, z]) ? view.face([[x, down, z], [x, up, z], [x, up, back], [x, down, back]], paintOf(style.wall, -.4), inked) : "";
  const isAbove = view.seen([0, 1, 0], [0, high, z]);
  const inside = side(-half, 0, top, 1) + side(half, 0, top, -1);
  const slats = slatsFrom(low, top).map((y, index) => view.face(across(-half, half, y, Math.min(top, y + SHUTTER.slat), z - 2), paintOf(style.door ?? "#d5dbe3", index % 2 ? .6 : .3), { ink: style.ink, line: Math.min(1.5, Number(chosen.garageline)) * style.lineScale })).join("");
  const front = view.face([[-left, 0, z], [-half, 0, z], [-half, top, z], [half, top, z], [half, 0, z], [left, 0, z], [left, high, z], [-left, high, z]], paintOf(style.wall, .3), inked);
  const edges = side(left, 0, high, 1) + side(-left, 0, high, -1) + (isAbove ? view.face([[-left, high, z], [left, high, z], [left, high, back], [-left, high, back]], paintOf(style.wall, .7), inked) : "");
  const [x, y] = [half + 10, 22];
  const thin = width => ({ ink: style.ink, line: Math.min(width * view.zoom, .9 + Number(chosen.garageline) * .6) });
  const sheet = view.face(across(x - 5.5, x + 5.5, y - 7, y + 7, z + .5), "#fffdf6", thin(1)) + view.face(across(x - 2.2, x + 2.2, y + 5.8, y + 8.4, z + .6), PAINTS.yellow, thin(.8))
    + Array.from({ length: 9 }, (_, index) => { const [a, b] = [x - 4 + index % 3 * 3, y + 1.6 - Math.floor(index / 3) * 3.4]; return view.face(across(a, a + 2, b, b + 2, z + .6), "#fffdf6", thin(.55)); }).join("");
  view.draw(inside + slats + edges + front + sheet);
}

// One image. `size` is the picture, 400 units wide; `shot` what parkAt (block-park-film.js) says of the moment.
function drawPark(context, size, { camera: shot, low, robot }) {
  const camera = cameraOf({ ...shot, middle: [size[0] / 2 + shot.side, size[1] / 2] });
  // From afar the ink is thinner, or it would fill the robot.
  const lineScale = Math.min(1, .34 + shot.zoom * .22);
  const base = SKETCH_STYLES.boardwhite;
  const style = { ...base, line: Number(chosen.robotline) * lineScale, ridgeLine: 2.4 * lineScale, lineScale, eye: lookingEye({ iris: "#3fc3ff", pupil: INK, high: 4 * (1 - robot.lid * .92), gaze: robot.gaze }) };
  const view = canvasView(context, camera, style);
  const { board } = style;
  context.clearRect(0, 0, ...size);
  context.lineJoin = "round";
  context.lineCap = "round";

  // The table: the shadow of the board, a tight one and a wide one. A canvas only fades the shadow of what it draws:
  // the board is drawn far out of the picture, and its shadow alone falls in it.
  const thick = Number(chosen.boardthick);
  const unit = context.getTransform().a;
  const away = 4 * size[0];
  const under = (grow, [x, z]) => [BOARD, PARK_WAY].map(outline => roundedOutline({ ...outline, size: outline.size.map(value => value + grow) }).map(([a, b]) => [a + x, -thick, b + z]));
  const softly = Number(chosen.boardsoft) * shot.zoom * .5 * unit;
  context.save();
  context.translate(-away, 0);
  context.shadowOffsetX = away * unit;
  for (const [grow, aside, blur, dark] of [[0, [2, 3], .45, .22], [6, [7, 9], 1.6, .3]]) {
    context.shadowBlur = softly * blur;
    context.shadowColor = `rgb(58 85 112 / ${dark})`;
    view.paint(under(grow, aside), "#000");
  }
  context.restore();
  const border = Number(chosen.boardline) * lineScale;
  const way = { axis: "y", from: -.2 - thick, to: -.2, outline: PARK_WAY, color: "#f4f6f8" };
  view.draw(view.solid(way, undefined, border) + view.solid(boardSlab(), undefined, border));

  // The floor, in the sun, then what the sun leaves dark.
  const flat = outline => roundedOutline(outline).map(([x, z]) => [x, 0, z]);
  const { parts } = robotSolid();
  const placed = ([x, y, z]) => [x, y + robot.up, z + robot.z];
  context.save();
  context.beginPath();
  view.trace(flat(BOARD));
  view.trace(flat(PARK_WAY));
  context.clip();
  view.paint([flat(BOARD), flat(PARK_WAY)], board.sun);
  view.draw(BOARD_CELLS.map(at => view.line([[-68, 0, at + 4], [68, 0, at + 4]], board.lines, (at % 64 ? 1 : 2) * lineScale) + view.line([[at, 0, Math.abs(at) < 29 ? -125 : -54], [at, 0, 62]], board.lines, (at % 64 ? 1 : 2) * lineScale)).join("")
    + PARK_CELLS.map(at => view.line([[-29, 0, at], [29, 0, at]], board.lines, lineScale)).join(""));
  const { rays, whole, fill } = board.shade;
  for (const shapes of sunShades({ solids: ROBOT_SHADES.map(name => pointsOf(parts[name]).map(placed)), garage: { ...PARK_GARAGE, low }, rays })) view.paint(shapes, fill, { alpha: rayShare(whole, rays) });
  // Where its tracks touch the ground.
  for (let sheet = 0; sheet < 8; sheet += 1) view.paint([roundedOutline({ size: [38 + sheet * 1.8, 32 + sheet * 1.8], middle: [1.5, 1], radius: 6 + sheet }).map(([x, z]) => [x, 0, z + robot.z])], INK, { alpha: .035 });
  context.restore();

  // The robot, whole behind the wall, then again its front once it is through the door.
  const lean = robot.lean * Math.PI / 180;
  const leaning = ([x, y, z]) => placed([x, 6 + (y - 6) * Math.cos(lean) - z * Math.sin(lean), z * Math.cos(lean) + (y - 6) * Math.sin(lean)]);
  const drawRobot = plane => {
    const [tracks, body] = [placed, leaning].map(move => canvasView(context, camera, style, { move, plane }));
    // Both write in the same order: the strokes of the body are told apart by a letter.
    const both = { ...body, ...Object.fromEntries(["solid", "face", "line"].map(name => [name, (...all) => `b${body[name](...all)}`])), within: (points, content) => body.within(points, content, "b") };
    const order = sketchRobot(tracks, { ...robot, body: both, up: 0, inside: robot.open ? sketchEngine(both) : "" });
    for (const name of order.split(" ")) if (name) (name[0] === "b" ? body.draw(name.slice(1)) : tracks.draw(name));
  };
  const { z, half } = PARK_GARAGE;
  const isThrough = robot.z - 21 > z;
  if (!isThrough) drawRobot();
  drawParkWall(view, { low });
  if (isThrough) { drawRobot(); return; }
  context.save();
  context.beginPath();
  context.rect(-50, -50, size[0] + 100, size[1] + 100);
  view.trace([[-half + 1, 0, z], [half - 1, 0, z], [half - 1, low, z], [-half + 1, low, z]]);
  context.clip("evenodd");
  drawRobot(z);
  context.restore();
}
