// Still pictures in volume for a storyboard: outlines pushed along an axis, seen in perspective, without a 3D
// engine. The robot is read from robot-solid.json; what a picture adds is drawn here, to agree on the story and
// on its style before anything moves. A style (block-sketch-styles.js) says how each face is painted, what is
// behind, how the eyes look and how a sound is written.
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

// A view of the scene in a style: `turn` around the robot, `tilt` from the ground, in degrees; `shift` moves the
// picture, in pixels.
function sketchView({ style, turn, tilt, zoom = 4, at = [0, 10, 0], shift = [0, 0] }) {
  const [sinTurn, cosTurn, sinTilt, cosTilt] = [turn, tilt].flatMap(angle => [Math.sin(angle * Math.PI / 180), Math.cos(angle * Math.PI / 180)]);
  const look = ([x, y, z]) => {
    const [side, depth] = [x * cosTurn + z * sinTurn, z * cosTurn - x * sinTurn];
    return [side, y * cosTilt - depth * sinTilt, y * sinTilt + depth * cosTilt];
  };
  const far = style.far;
  const project = point => {
    const [side, up, depth] = look(lessOf(point, at));
    const scale = zoom * far / Math.max(far - depth, far * .08);
    return [SKETCH.width / 2 + shift[0] + side * scale, SKETCH.height / 2 + shift[1] - up * scale];
  };
  const place = point => project(point).map(value => value.toFixed(1)).join(" ");
  const pathOf = points => `M${points.map(place).join("L")}`;
  const face = (points, color, more = "") => `<path d="${pathOf(points)}Z" fill="${color}" ${more}/>`;
  // What turns its front to the viewer.
  const seen = (normal, center) => dotOf(look(normal), lessOf([0, 0, far], look(lessOf(center, at)))) > 0;

  function facesOf({ axis, from, to, outline }, move) {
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
  // An outline pushed along an axis; `move` places its points (a hood that opens, a track slid aside).
  function solid(part, move = point => point, more = "") {
    const faces = facesOf(part, move);
    const inked = style.line ? faces.map(({ points }) => face(points, style.ink, `stroke="${style.ink}" stroke-width="${style.line}" stroke-linejoin="round"`)).join("") : "";
    const painted = faces.map(({ points, normal }) => {
      const { fill, over } = style.paint(part.color, dotOf(look(normal), SKETCH_LIGHT));
      return face(points, fill, `stroke="${fill}" stroke-width=".7"`) + (over ? face(points, over) : "");
    }).join("");
    const filter = style.filter?.(part.color);
    return `<g ${filter ? `filter="url(#${filter})"` : ""}>${inked}${painted}${more}</g>`;
  }
  const line = (points, color = style.ink, width = 3, more = "") => `<path d="${pathOf(points)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  // A curve closed on a plane that faces the front of the robot.
  const oval = ([x, y, z], wide, high, from = 0, to = 360) => Array.from({ length: 33 }, (_, index) => {
    const angle = (from + (to - from) * index / 32) * Math.PI / 180;
    return [x + wide * Math.cos(angle), y + high * Math.sin(angle), z];
  });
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
  return { style, solid, line, face, oval, grid, horizon, shadow, project, place, seen, turn, tilt };
}

// The robot, its parts drawn from the farthest to the nearest. `open` is the angle of its hood, `apart` how far
// the track on the side of the viewer has slid, `inside` what shows under the hood, `mood` how it looks.
function sketchRobot(view, { open = 0, apart = 0, up = 0, inside = "", flank = "", mood = "open" } = {}) {
  const { parts, eyes } = JSON.parse(DRAWINGS["robot-solid"]);
  const raised = move => point => { const [x, y, z] = move ? move(point) : point; return [x, y + up, z]; };
  const angle = open * Math.PI / 180;
  // The hood turns around its rear edge.
  const lifted = ([x, y, z]) => [x, 23 + (y - 23) * Math.cos(angle) + (z + 15) * Math.sin(angle), -15 + (z + 15) * Math.cos(angle) - (y - 23) * Math.sin(angle)];
  const side = view.turn > 0 ? -1 : 1;
  const slid = ([x, y, z]) => [x + side * apart, y, z];
  // The ridges of a track, one after the other around it.
  const ridges = (from, to, move) => Array.from({ length: 22 }, (_, index) => {
    const along = index / 22 * (40 + 14 * Math.PI);
    const [z, y, normal] = along < 20 ? [along - 10, 14, [0, 1, 0]] : along < 20 + 7 * Math.PI ? (a => [10 + 7 * Math.sin(a), 7 + 7 * Math.cos(a), [0, Math.cos(a), Math.sin(a)]])((along - 20) / 7)
      : along < 40 + 7 * Math.PI ? [30 + 7 * Math.PI - along, 0, [0, -1, 0]] : (a => [-10 - 7 * Math.sin(a), 7 - 7 * Math.cos(a), [0, -Math.cos(a), -Math.sin(a)]])((along - 40 - 7 * Math.PI) / 7);
    const ends = [from, to].map(x => move([x, y, z * 1]));
    return view.seen(normal, ends[0]) ? view.line(ends, view.style.ridge, 2.4) : "";
  }).join("");
  const track = (part, move) => view.solid(part, move) + ridges(part.from + .6, part.to - .6, move);
  const [farTrack, nearTrack] = side > 0 ? [parts.trackLeft, parts.trackRight] : [parts.trackRight, parts.trackLeft];
  const wheels = [-10, 0, 10].map(z => [parts.wheel, parts.hub].map(part => view.solid(part, raised(([x, y, old]) => [side * (x + apart), y, old - 10 + z]))).join("")).join("");
  const [x, y] = eyes.middle;
  const front = view.solid(parts.bumper, raised()) + view.solid(parts.visor, raised())
    + (view.seen([0, 0, 1], [0, y, eyes.at]) ? [-1, 1].map(way => view.style.eye(view, [way * x, y + up, eyes.at], mood, way)).join("") : "")
    + (view.style.mouth ? view.line(view.oval([0, 10.6 + up, 18.2], 4, mood === "squint" ? -1.6 : 2.4, 200, 340), view.style.ink, 3) : "");
  const fromBehind = Math.abs(view.turn) > 90;
  const top = open
    ? view.face([[-10, 23.1, 0], [10, 23.1, 0], [10, 23.1, -14], [-10, 23.1, -14]].map(raised()), view.style.ink) + view.solid(parts.hood, raised(lifted)) + inside
    : view.solid(parts.hood, raised());
  return track(farTrack, raised()) + (fromBehind ? front : "") + view.solid(parts.body, raised()) + (fromBehind ? "" : front) + top + flank + track(nearTrack, raised(slid)) + wheels;
}
// Where two things hit each other: a star, in the paint of the style.
const sketchStar = (view, point, size) => {
  const [x, y] = view.project(point);
  const spikes = Array.from({ length: 18 }, (_, index) => { const [angle, far] = [index / 9 * Math.PI + .2, size * (index % 2 ? .5 : 1 + chance(index, 7) * .35)]; return `${(x + far * Math.cos(angle)).toFixed(1)} ${(y + far * Math.sin(angle)).toFixed(1)}`; });
  return `<path d="M${spikes.join("L")}Z" fill="${view.style.star ?? PAINTS.yellow}" stroke="${view.style.line ? view.style.ink : "#fff"}" stroke-width="${view.style.line * .8 || 3}" stroke-linejoin="round" ${view.style.line ? "" : `filter="url(#film-glow)"`}/>`;
};
// A picture whole: what is behind, the shadow, the scene, the sounds, and what the style lays over everything.
const sketch = (view, scene, { mood = "calm", sounds = [], caption = "", panel = "" } = {}) => `<svg viewBox="0 0 ${SKETCH.width} ${SKETCH.height}" lang="fr">
  <g ${view.style.whole ? `filter="url(#${view.style.whole})"` : ""}>${view.style.back(view, mood)}${scene}</g>${sounds.map(sound => view.style.say(sound)).join("")}${view.style.front?.(caption) ?? ""}${panel}</svg>`;
