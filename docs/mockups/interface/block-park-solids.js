// Solids in perspective, without a 3D engine: outlines pushed along an axis, and the camera that looks at them. The
// scene that they make is block-park-scene.js.
const roundedOutline = ({ size: [width, height], middle: [x, y], radius }) =>
  [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([right, up, start]) => Array.from({ length: 7 }, (_, index) => {
    const angle = (start + index * 15) * Math.PI / 180;
    return [x + right * (width / 2 - radius) + radius * Math.cos(angle), y + up * (height / 2 - radius) + radius * Math.sin(angle)];
  }));
const boxOf = ([x, y, z], [width, height, depth], color) => ({ axis: "y", from: y, to: y + height, outline: { size: [width, depth], middle: [x, z], radius: 1 }, color });
const tubeOf = (axis, [a, b], radius, from, to, color) => ({ axis, from, to, outline: { size: [2 * radius, 2 * radius], middle: [a, b], radius }, color });
// A curve on a plane that faces the front of the robot.
const ovalOf = ([x, y, z], wide, high, from = 0, to = 360) => Array.from({ length: 33 }, (_, index) => {
  const angle = (from + (to - from) * index / 32) * Math.PI / 180;
  return [x + wide * Math.cos(angle), y + high * Math.sin(angle), z];
});
// The two ends of a solid: its outline, each point placed in the scene.
const endsOf = ({ axis, from, to, outline }) => {
  const placed = { x: ([a, b], c) => [c, b, a], y: ([a, b], c) => [a, c, b], z: ([a, b], c) => [a, b, c] }[axis];
  return [to, from].map(end => roundedOutline(outline).map(point => placed(point, end)));
};

const lessOf = (a, b) => a.map((value, index) => value - b[index]);
const dotOf = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
const centerOf = points => points.reduce((sum, point) => sum.map((value, index) => value + point[index] / points.length), [0, 0, 0]);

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
  return { look, project, seen, zoom };
}
// The faces of a solid that a camera sees; `move` places its points.
function facesOf(part, move, seen) {
  const [near, back] = endsOf(part).map(points => points.map(move));
  const middle = centerOf([...near, ...back]);
  const sides = near.map((_, index) => { const next = (index + 1) % near.length; return [near[index], near[next], back[next], back[index]]; });
  return [near, back, ...sides].map(points => {
    const [u, v] = [lessOf(points[Math.floor(points.length / 3)], points[0]), lessOf(points[Math.floor(points.length * 2 / 3)], points[0])];
    const across = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const center = centerOf(points);
    const long = (Math.hypot(...across) || 1) * (Math.sign(dotOf(across, lessOf(center, middle))) || 1);
    return { points, center, normal: across.map(value => value / long) };
  }).filter(({ normal, center }) => seen(normal, center));
}
