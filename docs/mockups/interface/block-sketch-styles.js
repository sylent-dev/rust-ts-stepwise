// What the cartoon styles of the storyboard share. A style says how a face is painted for the light it gets (from
// -1 to 1), what is behind the robot, and its eyes. The styles are in families, a file each: the board, the game,
// the manga, and the pictures painted by hand.
// Eyes made of a line, thinner when the robot is seen from afar.
const eyeLines = (view, [x, y, z], mood, way, color, width) => view.line(mood === "squint"
  ? [[x + way * 2.8, y + 2.6, z], [x - way * 2.2, y, z], [x + way * 2.8, y - 2.6, z]]
  : view.oval([x, y - 1.2, z], 2.9, 3, 20, 160), color, width * Math.min(1, view.zoom / 2.8));
const isLine = mood => mood === "squint" || mood === "happy";
const isDark = color => luminance(color) < .09;
const tierOf = (light, limits, values) => values[limits.findIndex(limit => light > limit)] ?? values.at(-1);

// Eyes that look: an iris, a pupil turned toward the middle, a glint; wide open, the pupil shrinks.
const lookingEye = ({ iris, pupil, wide = 3.7, high = 4, line = 5.5, gaze = [0, 0], more = () => "" }) => (view, [x, y, z], mood, way) => isLine(mood) ? eyeLines(view, [x, y, z], mood, way, iris, line)
  : view.face(view.oval([x, y, z], wide, mood === "wow" ? high * 1.15 : high), iris) + view.face(view.oval([x - way * .5 + gaze[0], y - .2 + gaze[1], z], wide * (mood === "wow" ? .4 : .52), high * (mood === "wow" ? .5 : .68)), pupil)
    + view.face(view.oval([x - wide * .3, y + high * .4, z], wide * .29, high * .3), "#fff") + more(view, [x, y, z], mood, way);
// Lines that run to the action, from the edges toward the middle; `color` gives the color of each.
const rushing = ({ count, inner, wide, color, salt = 0, middle = [200, 134] }) => Array.from({ length: count }, (_, index) => {
  const angle = (index + chance(index, salt + 1) * .8) / count * 2 * Math.PI;
  const [start, half] = [inner + chance(index, salt + 2) * 50, wide * (.4 + chance(index, salt + 3))];
  const at = (radius, turn) => `${(middle[0] + 1.35 * radius * Math.cos(turn)).toFixed(1)} ${(middle[1] + radius * Math.sin(turn)).toFixed(1)}`;
  return `<path d="M${at(start, angle)}L${at(330, angle - half)}L${at(330, angle + half)}Z" fill="${color(index)}"/>`;
}).join("");
const wholeRect = (fill, more = "") => `<rect width="400" height="260" fill="${fill}" ${more}/>`;
const SKETCH_STYLES = {};
