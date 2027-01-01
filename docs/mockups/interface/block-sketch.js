// Still pictures in volume for a storyboard: outlines pushed along an axis, seen in perspective, without a 3D
// engine. The robot is read from robot-solid.json; what a picture adds is drawn here, to agree on the story and
// on its style before anything moves. A style (block-sketch-styles.js and its families) says how
// each face is painted, what is behind and how the eyes look.
const SKETCH = { width: 400, height: 260 };
const roundedOutline = ({ size: [width, height], middle: [x, y], radius }) =>
  [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([right, up, start]) => Array.from({ length: 7 }, (_, index) => {
    const angle = (start + index * 15) * Math.PI / 180;
    return [x + right * (width / 2 - radius) + radius * Math.cos(angle), y + up * (height / 2 - radius) + radius * Math.sin(angle)];
  }));
const gearOutline = ([x, y], radius, teeth) => Array.from({ length: teeth * 4 }, (_, index) => {
  const angle = index / (teeth * 4) * 2 * Math.PI;
  const far = index % 4 < 2 ? radius : radius * .78;
  return [x + far * Math.cos(angle), y + far * Math.sin(angle)];
});
const lessOf = (a, b) => a.map((value, index) => value - b[index]);
const dotOf = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
const centerOf = points => points.reduce((sum, point) => sum.map((value, index) => value + point[index] / points.length), [0, 0, 0]);
// Where the light comes from, for the eye of the viewer: from the left, above, a little in front.
const SKETCH_LIGHT = [-.45, .75, .48];

// A camera: where a point of the scene falls in the picture, around its `middle`, and what turns its front to it.
// `turn` is around the robot, `tilt` from the ground, in degrees; `far` is how far the eye stands.
function cameraOf({ turn, tilt, zoom, at, far, middle }) {
  const [sinTurn, cosTurn, sinTilt, cosTilt] = [turn, tilt].flatMap(angle => [Math.sin(angle * Math.PI / 180), Math.cos(angle * Math.PI / 180)]);
  const look = ([x, y, z]) => {
    const [side, depth] = [x * cosTurn + z * sinTurn, z * cosTurn - x * sinTurn];
    return [side, y * cosTilt - depth * sinTilt, y * sinTilt + depth * cosTilt];
  };
  const project = point => {
    const [side, up, depth] = look(lessOf(point, at));
    const scale = zoom * far / Math.max(far - depth, far * .08);
    return [middle[0] + side * scale, middle[1] - up * scale];
  };
  const seen = (normal, center) => dotOf(look(normal), lessOf([0, 0, far], look(lessOf(center, at)))) > 0;
  return { look, project, seen, turn, zoom, sinTurn, cosTurn };
}
// The faces that a camera sees of an outline pushed along an axis; `move` places its points.
function facesOf({ axis, from, to, outline }, move, seen) {
  const flat = Array.isArray(outline) ? outline : roundedOutline(outline);
  const at3 = { x: ([a, b], c) => [c, b, a], y: ([a, b], c) => [a, c, b], z: ([a, b], c) => [a, b, c] }[axis];
  const [near, back] = [to, from].map(end => flat.map(point => move(at3(point, end))));
  const middle = centerOf([...near, ...back]);
  return [near, back, ...flat.map((_, index) => { const next = (index + 1) % flat.length; return [near[index], near[next], back[next], back[index]]; })].map(points => {
    const [u, v] = [lessOf(points[Math.floor(points.length / 3)], points[0]), lessOf(points[Math.floor(points.length * 2 / 3)], points[0])];
    const across = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const center = centerOf(points);
    const long = (Math.hypot(...across) || 1) * (Math.sign(dotOf(across, lessOf(center, middle))) || 1);
    return { points, center, normal: across.map(value => value / long) };
  }).filter(({ normal, center }) => seen(normal, center));
}
// A curve closed on a plane that faces the front of the robot.
const ovalOf = ([x, y, z], wide, high, from = 0, to = 360) => Array.from({ length: 33 }, (_, index) => {
  const angle = (from + (to - from) * index / 32) * Math.PI / 180;
  return [x + wide * Math.cos(angle), y + high * Math.sin(angle), z];
});

// A name of its own for each opening: the pictures share one page.
let sketchOpenings = 0;
// A view of the scene in a style, as SVG: `shift` moves the picture, in pixels; `isWide` shows the scene whole,
// framed as the style says (`wide`), and `near` is how much closer it sees the rest.
function sketchView({ style, turn, tilt: tiltAsked, isWide = false, ...asked }) {
  const { zoom: zoomAsked = 4, at = [0, 10, 0], shift = [0, 0] } = { ...asked, ...isWide && style.wide };
  const tilt = Math.max(tiltAsked * (style.low ?? 1), style.high ?? 0);
  const zoom = zoomAsked * (isWide ? 1 : style.near ?? 1);
  const far = style.far;
  const { look, project, seen, sinTurn, cosTurn } = cameraOf({ turn, tilt, zoom, at, far, middle: [SKETCH.width / 2 + shift[0], SKETCH.height / 2 + shift[1]] });
  const place = point => project(point).map(value => value.toFixed(1)).join(" ");
  const pathOf = points => `M${points.map(place).join("L")}`;
  const face = (points, color, more = "") => `<path d="${pathOf(points)}Z" fill="${color}" ${more}/>`;
  // An outline pushed along an axis; `move` places its points (a hood that opens, a track slid aside).
  function solid(part, move = point => point, more = "") {
    const faces = facesOf(part, move, seen);
    const inked = style.line ? faces.map(({ points }) => face(points, style.ink, `stroke="${style.ink}" stroke-width="${style.line}" stroke-linejoin="round" ${more}`)).join("") : "";
    const painted = faces.map(({ points, normal }) => {
      const { fill, over } = style.paint(part.color, dotOf(look(normal), SKETCH_LIGHT));
      return face(points, fill, `stroke="${fill}" stroke-width=".7"`) + (over ? face(points, over) : "");
    }).join("");
    const filter = style.filter?.(part.color);
    return `<g ${filter ? `filter="url(#${filter})"` : ""}>${inked}${painted}</g>`;
  }
  // What only shows through an opening.
  const within = (points, content) => { const name = `opening-${sketchOpenings += 1}`; return `<clipPath id="${name}"><path d="${pathOf(points)}Z"/></clipPath><g clip-path="url(#${name})">${content}</g>`; };
  const line = (points, color = style.ink, width = 3, more = "") => `<path d="${pathOf(points)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  // The ground: the grid of the maps, whose cells are as wide as the drawing of the robot (64).
  const near = point => look(lessOf(point, at))[2] < far * .9;
  const grid = (color, thin = 1, thick = 3, more = "") => Array.from({ length: 33 }, (_, index) => (index - 16) * 16).flatMap(place16 => [0, 1].map(way => {
    const run = Array.from({ length: 65 }, (_, index) => (index - 32) * 8).map(along => way ? [place16, 0, along] : [along, 0, place16]).filter(near);
    const width = (place16 - 32) % 64 ? thin : thick;
    return run.length > 1 && width ? line([run[0], run.at(-1)], color, width, more) : "";
  })).join("");
  // Where the ground stops, far behind the robot.
  const horizon = () => project([at[0] + sinTurn * 170, 0, at[2] - cosTurn * 170])[1];
  const shadow = (fill, more = "", grow = 0) => face(roundedOutline({ size: [44 + grow, 38 + grow], middle: [5, -4], radius: 9 }).map(([x, z]) => [x, 0, z]), fill, more);
  // A drawing laid flat on a wall that faces the front: `x` to the right, `y` down, from its middle.
  const onWall = ([x, y, z], content) => {
    const [middle, right, down] = [[x, y, z], [x + 10, y, z], [x, y - 10, z]].map(project);
    return `<g transform="matrix(${[right, down].flatMap(([a, b]) => [(a - middle[0]) / 10, (b - middle[1]) / 10]).concat(middle).map(value => value.toFixed(3)).join(" ")})">${content}</g>`;
  };
  return { style, solid, line, face, within, pathOf, oval: ovalOf, grid, horizon, shadow, project, place, seen, onWall, turn, tilt, far, zoom };
}

// The robot, its parts drawn from the farthest to the nearest. `open` is the angle of its hood, `apart` how far
// the track on the side of the viewer has slid, `inside` what is under the hood, `above` what comes out of it, `mood` how it looks; `run` is how
// far its tracks have run, and `body` the view of what leans when it brakes (all but its tracks).
const BAY = { half: 10, front: 0, back: -14, low: 9 };
let solidRobot;
const robotSolid = () => solidRobot ??= JSON.parse(DRAWINGS["robot-solid"]);
function sketchRobot(view, { open = 0, apart = 0, up = 0, inside = "", above = "", flank = "", mood = "open", run = 0, body = view } = {}) {
  const { parts, eyes } = robotSolid();
  const raised = move => point => { const [x, y, z] = move ? move(point) : point; return [x, y + up, z]; };
  const angle = open * Math.PI / 180;
  // The hood turns around its rear edge.
  const lifted = ([x, y, z]) => [x, 23 + (y - 23) * Math.cos(angle) + (z + 15) * Math.sin(angle), -15 + (z + 15) * Math.cos(angle) - (y - 23) * Math.sin(angle)];
  const side = view.turn > 0 ? -1 : 1;
  const slid = ([x, y, z]) => [x + side * apart, y, z];
  // The ridges of a track, one after the other around it.
  const ridges = (from, to, move) => Array.from({ length: 22 }, (_, index) => {
    const around = 40 + 14 * Math.PI;
    const along = (((index / 22 * around + run) % around) + around) % around;
    const [z, y, normal] = along < 20 ? [along - 10, 14, [0, 1, 0]] : along < 20 + 7 * Math.PI ? (a => [10 + 7 * Math.sin(a), 7 + 7 * Math.cos(a), [0, Math.cos(a), Math.sin(a)]])((along - 20) / 7)
      : along < 40 + 7 * Math.PI ? [30 + 7 * Math.PI - along, 0, [0, -1, 0]] : (a => [-10 - 7 * Math.sin(a), 7 - 7 * Math.cos(a), [0, -Math.cos(a), -Math.sin(a)]])((along - 40 - 7 * Math.PI) / 7);
    const ends = [from, to].map(x => move([x, y, z * 1]));
    return view.seen(normal, ends[0]) ? view.line(ends, view.style.ridge, view.style.ridgeLine ?? 2.4) : "";
  }).join("");
  const track = (part, move) => view.solid(part, move) + ridges(part.from + .6, part.to - .6, move);
  const [farTrack, nearTrack] = side > 0 ? [parts.trackLeft, parts.trackRight] : [parts.trackRight, parts.trackLeft];
  const wheels = [-10, 0, 10].map(z => [parts.wheel, parts.hub].map(part => view.solid(part, raised(([x, y, old]) => [side * (x + apart), y, old - 10 + z]))).join("")).join("");
  const [x, y] = eyes.middle;
  const front = body.solid(parts.bumper, raised()) + body.solid(parts.visor, raised())
    + (view.seen([0, 0, 1], [0, y, eyes.at]) ? [-1, 1].map(way => view.style.eye(body, [way * x, y + up, eyes.at], mood, way)).join("") : "")
    + (view.style.mouth ? view.line(view.oval([0, 10.6 + up, 18.2], 4, mood === "squint" ? -1.6 : 2.4, 200, 340), view.style.ink, 3) : "");
  const fromBehind = Math.abs(view.turn) > 90;
  // Under the hood, a hole with its walls: what is in it only shows through its opening. The hood is over it, and
  // what comes out of it (`above`) is before the hood once its underside is seen.
  const hood = body.solid(parts.hood, raised(lifted));
  const rim = (y, place = raised()) => [[-BAY.half, y, BAY.front], [BAY.half, y, BAY.front], [BAY.half, y, BAY.back], [-BAY.half, y, BAY.back]].map(place);
  const wallOf = (points, color) => body.face(points.map(raised()), color);
  const bay = () => body.within(rim(23.1), wallOf([[-BAY.half, 0, BAY.front], [BAY.half, 0, BAY.front], [BAY.half, 40, BAY.back], [-BAY.half, 40, BAY.back]], view.style.ink)
    + wallOf([[-BAY.half, BAY.low, BAY.back], [BAY.half, BAY.low, BAY.back], [BAY.half, 23.1, BAY.back], [-BAY.half, 23.1, BAY.back]], view.style.paint("#444c5a", .2).fill)
    + wallOf([[-side * BAY.half, BAY.low, BAY.back], [-side * BAY.half, BAY.low, BAY.front], [-side * BAY.half, 23.1, BAY.front], [-side * BAY.half, 23.1, BAY.back]], view.style.paint("#3a4250", -.2).fill) + inside)
    + body.line([...rim(23.1), rim(23.1)[0]], view.style.ink, Math.max(1, view.style.line * .5));
  const hidesAbove = view.seen([0, Math.cos(angle), -Math.sin(angle)], lifted([0, 24, -7.5]));
  const top = open ? bay() + (hidesAbove ? above + hood : hood + above) : hood;
  return track(farTrack, raised()) + (fromBehind ? front : "") + body.solid(parts.body, raised()) + (fromBehind ? "" : front) + top + flank + track(nearTrack, raised(slid)) + wheels;
}
// Boxes, tubes, and the engine, which fits whole under the hood.
const boxOf = ([x, y, z], [width, height, depth], color) => ({ axis: "y", from: y, to: y + height, outline: { size: [width, depth], middle: [x, z], radius: 1 }, color });
const tubeOf = (axis, [a, b], radius, from, to, color) => ({ axis, from, to, outline: { size: [2 * radius, 2 * radius], middle: [a, b], radius }, color });
const STEEL = "#7d8798";
const sketchEngine = view => view.solid(boxOf([0, BAY.low, -7.4], [17.5, 9.5, 11.6], STEEL))
  + [[-4.3, -10.2], [4.3, -10.2], [-4.3, -4.8], [4.3, -4.8]].map(place => view.solid(tubeOf("y", place, 2.5, 18.5, 22.4, PAINTS.yellow))).join("");
// The garage, right behind the robot: a wall, the sheet of the inspection, and the door it has just come through,
// rolled up on what is outside. A style gives their colors, and may make it the wall of a slab (`slab`), a
// small house in the landscape (`house`) or a wall of planks with a window (`planks`).
const garageOf = style => ({ z: style.house ? -25 : -38, half: 29, top: 35, high: style.house ? 51 : style.slab ? 56 : 130, left: style.house ? 48 : style.slab ? 62 : 175 });
const seesGarage = view => Math.abs(view.turn) <= (view.style.slab ? 80 : 45);
function sketchGarage(view) {
  const { style } = view;
  const { z, half, top, high, left } = garageOf(style);
  // No farther toward the viewer than what the picture holds.
  const right = Math.min(left, (view.far * .62 + 30) / Math.max(.2, Math.sin(Math.abs(view.turn) * Math.PI / 180)));
  const inked = `stroke="${style.ink}" stroke-linejoin="round" ${style.slab ? `style="stroke-width: var(--garage-line)"` : `stroke-width="${Math.max(2.5, style.line * .7)}"`}`;
  const paintOf = (color, light) => style.paint(color, light).fill;
  const rect = (from, to, low, up, at, color, more = "") => view.face([[from, low, at], [to, low, at], [to, up, at], [from, up, at]], color, more);
  const { fill, over } = style.paint(style.wall, .3);
  const wall = [[-left, 0, z], [-half, 0, z], [-half, top, z], [half, top, z], [half, 0, z], [right, 0, z], [right, high, z], ...style.house ? [[0, high + 13, z]] : [], [-left, high, z]];
  // The house: its side, then its roof, which comes over the front a little.
  const [back, ridge, eave] = [z - 44, high + 15, [left + 7, high - 1.5]];
  const slope = side => view.face([[0, ridge, z + 5], [side * eave[0], eave[1], z + 5], [side * eave[0], eave[1], back], [0, ridge, back]], paintOf(style.door, side < 0 ? .7 : .3), inked);
  const house = style.house ? view.face([[left, 0, z], [left, high, z], [left, high, back], [left, 0, back]], paintOf(style.wall, -.4), inked) + slope(1) + slope(-1) : "";
  const gable = style.house ? view.face([[0, ridge, z + 5], [eave[0], eave[1], z + 5], [eave[0], eave[1] - 5, z + 5], [0, ridge - 5.5, z + 5], [-eave[0], eave[1] - 5, z + 5], [-eave[0], eave[1], z + 5]], paintOf(style.door, .4), inked) : "";
  const outside = style.outside ? rect(-half, half, 0, top, z, style.outside) : "";
  const thick = view.face([[-half, 0, z], [-half, top, z], [-half, top, z - 6], [-half, 0, z - 6]], paintOf(style.wall, -.5), inked);
  const planks = style.planks ? Array.from({ length: 26 }, (_, index) => -left + index * 13).filter(x => x < right - 13).map((x, index) => {
    const isOverDoor = x + 13 > -half && x < half;
    return rect(x, x + 13, isOverDoor ? top : 0, high, z, mix("#93603c", "#c48f5c", chance(index, 100)), `stroke="${style.ink}" stroke-width="1" stroke-opacity=".45"`);
  }).join("") + view.onWall([-58, 31, z + 1], style.planks) : "";
  const slats = (style.slab ? slatsFrom(SHUTTER.low, top).map(y => [y, y + SHUTTER.slat]) : [7.5, 5, 2.5, 0].map(down => [top - down - 2.5, top - down])).map(([low, up], index) => rect(-half, half, low, up, z + 1, paintOf(style.door ?? "#d5dbe3", index % 2 ? .6 : .3), `stroke="${style.ink}" stroke-width="1.6"`)).join("");
  // Its nine boxes are still empty: the robot is awaited.
  const sheet = view.onWall([half + 10, 22, z + 1], `<g stroke="${style.ink}" stroke-linejoin="round"><rect x="-5.5" y="-7" width="11" height="14" rx="1" fill="#fffdf6" stroke-width="1"/><rect x="-2.2" y="-8.4" width="4.4" height="2.6" rx=".8" fill="${style.sign ?? PAINTS.yellow}" stroke-width=".8"/>${Array.from({ length: 9 }, (_, index) => `<rect x="${index % 3 * 3 - 4}" y="${Math.floor(index / 3) * 3.4 - 3.6}" width="2" height="2" fill="none" stroke-width=".55"/>`).join("")}</g>`);
  const filter = style.filter?.(style.wall);
  return `<g ${filter ? `filter="url(#${filter})"` : ""}>${house}${outside}${thick}${view.face(wall, fill, inked)}${over ? view.face(wall, over) : ""}${planks}${gable}${slats}${sheet}</g>`;
}
// Where two things hit each other: a star, in the paint of the style, as large as the scene is near, never lost.
const sketchStar = (view, point, radius) => {
  const size = Math.max(radius * view.zoom, 18);
  const [x, y] = view.project(point);
  const spikes = Array.from({ length: 18 }, (_, index) => { const [angle, far] = [index / 9 * Math.PI + .2, size * (index % 2 ? .5 : 1 + chance(index, 7) * .35)]; return `${(x + far * Math.cos(angle)).toFixed(1)} ${(y + far * Math.sin(angle)).toFixed(1)}`; });
  return `<path d="M${spikes.join("L")}Z" fill="${view.style.star ?? PAINTS.yellow}" stroke="${view.style.line ? view.style.ink : "#fff"}" stroke-width="${view.style.line * .8 || 3}" stroke-linejoin="round" ${view.style.line ? "" : `filter="url(#film-glow)"`}/>`;
};
// A picture whole: what is behind, the garage, the scene, and what the style lays over everything. `casts` are the
// solids of the scene that give a shade, beside the robot.
const sketch = (view, scene, { mood = "calm", panel = "", isInGarage = true, casts = [] } = {}) => {
  const { style } = view;
  const hasGarage = seesGarage(view) && (isInGarage || Boolean(style.slab));
  const garage = hasGarage ? sketchGarage(view) + (style.slab ? "" : view.shadow("#000", `opacity=".12"`)) : "";
  return `<svg viewBox="0 0 ${SKETCH.width} ${SKETCH.height}" lang="fr">
  <g ${style.whole ? `filter="url(#${style.whole})"` : ""}>${style.back(view, mood, { hasGarage, casts })}${garage}${scene}</g>${style.front?.() ?? ""}${panel}</svg>`;
};
