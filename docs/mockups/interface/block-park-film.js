// The film of the robot that parks: when each thing happens, in seconds, and the way of filming it. A moment is
// computed from its time alone, so that the film can be stopped, gone back in, or left on its last image, where the
// robot goes on looking around.
const PARK = { opens: [.5, 1.5], drives: [1.1, 3.2], shuts: [3.7, 4.7], hood: [5.1, 5.75], card: [5.1, 5.75], ends: 6.6 };
const PARK_START = -98;
const PARK_EASE = { move: part => part < .5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2, out: part => 1 - (1 - part) ** 3, pop: part => 1 + 2.4 * (part - 1) ** 3 + 1.4 * (part - 1) ** 2 };
const partAt = (time, [from, to]) => Math.min(Math.max((time - from) / (to - from), 0), 1);

// Where the robot says its last words from: its eyes, face to face with the class.
const parkFace = () => ({ ...parkClose(), turn: -17, tilt: 9, zoom: 4.3, at: [0, 15, 12] });
// Where the film ends: near the robot, in the middle of the room that the card leaves, 33 hundredths of the width and its
// margin of 3.
const parkClose = () => ({ turn: -30, tilt: 32, zoom: 3, at: [0, 17, -2], far: 420, side: -72 });
// Low, in front of the door (58): the shutter goes up, the light comes in, and the robot comes toward the viewer.
const PARK_SHOTS = [[0, { turn: -7, tilt: 9, zoom: 1.3, at: [0, 17, -20], far: 330 }], [3.3, { turn: -13, tilt: 11, zoom: 1.95, at: [0, 18, -6], far: 330 }]];
// A value that goes through its keys without a jerk, and never past them.
function alongKeys(keys, time) {
  if (time <= keys[0][0]) return keys[0][1];
  if (time >= keys.at(-1)[0]) return keys.at(-1)[1];
  const index = keys.findIndex(([at]) => at > time) - 1;
  const slope = at => (keys[at + 1][1] - keys[at][1]) / (keys[at + 1][0] - keys[at][0]);
  const tangent = at => {
    if (at === 0 || at === keys.length - 1) return 0;
    const [before, after] = [slope(at - 1), slope(at)];
    return before * after > 0 ? 2 * before * after / (before + after) : 0;
  };
  const [[from, a], [to, b]] = [keys[index], keys[index + 1]];
  const long = to - from;
  const part = (time - from) / long;
  return (1 + 2 * part) * (1 - part) ** 2 * a + part * (1 - part) ** 2 * long * tangent(index) + part ** 2 * (3 - 2 * part) * b + part ** 2 * (part - 1) * long * tangent(index + 1);
}
// The picture leaves room for the card, before the film and after it.
function parkCamera(time) {
  const keys = [...PARK_SHOTS, [5.6, parkClose()]];
  const along = pick => alongKeys(keys.map(([at, shot]) => [at, pick(shot)]), time);
  return { ...Object.fromEntries(["turn", "tilt", "zoom", "far"].map(key => [key, along(shot => shot[key])])), side: alongKeys([[0, parkClose().side], [1.3, 0], [3.4, 0], [5.6, parkClose().side]], time), at: [0, 1, 2].map(axis => along(shot => shot.at[axis])) };
}

const mixed = (from, to, part) => Array.isArray(from) ? from.map((value, index) => mixed(value, to[index], part)) : from + (to - from) * part;
// The robot comes in at an even speed until this part of its time, for this part of its way, then brakes: `out` starts at
// three times an even speed, so that this way is the one where its speed doesn't jump.
const PARK_EVEN = .55;
const PARK_EVEN_WAY = 3 * PARK_EVEN / (1 + 2 * PARK_EVEN);

// A moment of the film. `checked` is how long ago its point was checked. Once parked, the robot stays still, as in any
// inspection: only its eyes live. `talked` is how long ago its last words started: its hood closes, and it looks at
// the class, face to face.
function parkAt(time, checked = Infinity, { talked = 0, isHappy = false } = {}) {
  const { move, out, pop } = PARK_EASE;
  const [from, to] = PARK.drives;
  const drive = partAt(time, PARK.drives);
  const gone = drive < PARK_EVEN ? drive / PARK_EVEN * PARK_EVEN_WAY : PARK_EVEN_WAY + (1 - PARK_EVEN_WAY) * out((drive - PARK_EVEN) / (1 - PARK_EVEN));
  const z = PARK_START * (1 - gone);
  const isDriving = time > from && drive < .92;
  // Its nose goes down while it brakes, then it swings back on its tracks.
  const since = time - to + .15;
  const lean = since > 1.2 ? 0 : since < 0 ? 4.5 * move(partAt(time, [from + .5 * (to - from), to - .15])) : 4.5 * Math.exp(-5 * since) * Math.cos(13 * since);
  const blinks = [3.75, 4.9, 8.2, 11.5, 11.8, 15.4].map(at => at + (time > 16 ? Math.floor(time / 16) * 16 : 0));
  const lid = Math.max(0, ...blinks.map(at => 1 - Math.abs(time - at) / .09));
  const open = partAt(time, PARK.hood);
  // The shutter goes all the way up, then stops halfway behind it: the sun comes in between its slats.
  const low = 31 * move(partAt(time, PARK.opens)) - (31 - SHUTTER.low) * move(partAt(time, PARK.shuts));
  const gazes = [[0, [0, 0]], [3.3, [0, 0]], [3.9, [.9, .5]], [5, [.9, .5]], [5.3, [0, 1.3]], [5.8, [0, 1.3]], [6.2, [.7, 0]]];
  const turned = move(partAt(talked, [.2, .8]));
  const camera = parkCamera(time);
  const face = parkFace();
  const comes = move(partAt(talked, [.1, 1.5]));
  return {
    camera: Object.fromEntries(Object.entries(camera).map(([key, value]) => [key, mixed(value, face[key], comes)])), low, card: partAt(time, PARK.card),
    robot: {
      z, lean, lid, open: open ? 105 * pop(open) * (1 - move(partAt(talked, [.1, .7]))) : 0,
      up: isDriving ? .3 * Math.abs(Math.sin(z * .8)) : 0,
      gaze: mixed([0, 1].map(axis => alongKeys(gazes.map(([at, gaze]) => [at, gaze[axis]]), time)), [.35, 0], turned), mood: isHappy ? "happy" : checked < 1.1 || time > 5.2 && time < 6 ? "wide" : "open",
    },
  };
}
