// The scene of the title screen (step 21h4), from the sketch of the owner, tuned by them on the mock-up
// (2026-12-06): the robot comes in from the left at the height of the name and crosses it, its ink
// covering the letters; it turns down past the end of the name, loops back below, and comes up to the
// place of the head of the logo: slowly at first, then faster and faster, easing off only at the end. Its ink runs: drips
// run down from the stroke and drops come off their ends; it goes piece by piece, and the letters of the
// name, already there under it, show one by one. Parked, the robot takes the shapes of the head, without
// swinging. Once the head is there, Play fades in, coming down a little (after trying it half a second
// before the robot parks, with the head). The grid of the ground appears slowly the whole time. A click or
// a key ends it at once; for a learner who asked for less motion, the screen is there at once.
// Set aside on the mock-up: a stroke that thins, splats, liquid ink without drips, splashes, a spray, ink
// that spreads, the red, the yellow and the blue of the map braided or in turns; a flip, a spin, a hop
// and a swing of the robot as it becomes the head; a speed that rises from a third of its top and brakes
// evenly in the last 900 milliseconds, and six other Bézier curves.

const TITLE_SCENE = {
  travel: 2000, // the robot on its way, from coming in to parking
  // Its speed along its way, a cubic Bézier curve: from almost still, a quarter of the time for the
  // first 6 % of the way, to its top speed at two thirds of the time, then easing off; it parks still
  // moving a little, at a fifth of its mean speed, and becomes the head.
  speed: [0.75, 0.05, 0.55, 0.9],
  morph: 640, // the robot taking the shapes of the head
  play: 420, // Play fading in once the head is there
  step: 2, // pixels between two points of the ink
};

// The ink, tuned by eye by the owner. How viscous it looks is the blur of the filter that makes it liquid
// (block-title.js).
const TITLE_INK = {
  width: 0.8, // for the height of the letters (their font size)
  piece: 26, // the points of a piece of ink, which goes on its own
  lasts: 1200, // how long a piece may stay, at most
  shrink: 320, // how long it takes to shrink away, breaking into drops
  stray: 0.07, // how far its blobs stray across the stroke, from one side to the other, for its width
  drops: 0.012, // the share of its points that throw a drop beside it
  throw: 0.27, // how far past its edge, at most, for its width
  drips: 0.08, // the share of its points, where it goes across, from which a drip runs down
  run: [45, 74], // how long a drip runs, in pixels: at least, and at most that much more
  pace: 1100, // how long a drip takes to run out, slowing down
};

// The yellow of the paint of the map.
const TITLE_YELLOW = "#ffb300";

// A number between 0 and 1 drawn from a seed, the same at every run, and a smooth wobble along the ink.
const titleRandom = seed => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
};
const titleWobble = index => 0.5 + 0.25 * Math.sin(index * 0.37) + 0.25 * Math.sin(index * 0.13 + 1.7);
const titleClamp = value => Math.max(0, Math.min(1, value));

const titleAge = (point, time) => time - point.at;

// The ink goes piece by piece: each piece lasts a time of its own, then shrinks away. Once the robot has
// parked, every piece is gone by `until`, still one after the other, so that the whole screen is there at
// once. 1 while it lasts, 0 once gone.
function titleLeft(point, time, until) {
  const chance = titleRandom(Math.floor(point.index / TITLE_INK.piece) + 300);
  const end = Math.min(point.at + TITLE_INK.lasts * (0.5 + 0.5 * chance), until - (1 - chance) * TITLE_INK.shrink * 1.5);
  return titleClamp((end - time) / TITLE_INK.shrink);
}

const titleDisc = (paint, x, y, radius) => {
  if (radius <= 0.3) return;
  paint.beginPath();
  paint.arc(x, y, radius, 0, 2 * Math.PI);
  paint.fill();
};

// The ink of the stroke: discs along the way, their size wobbling and their place straying a little,
// which the filter flows into one stroke, and drops thrown on its sides.
function titleInk(paint, points, time, width, until) {
  for (const point of points) {
    const left = titleLeft(point, time, until);
    if (left <= 0) continue;
    if (point.index % 3 === 0) {
      const stray = (titleRandom(point.index + 100) - 0.5) * TITLE_INK.stray * width;
      titleDisc(paint, point.x + point.nx * stray, point.y + point.ny * stray, width / 2 * (0.85 + 0.3 * titleWobble(point.index)) * left);
    }
    if (titleRandom(point.index + 500) < TITLE_INK.drops) {
      const side = titleRandom(point.index + 600) < 0.5 ? -1 : 1;
      const away = side * (width / 2 + 6 + titleRandom(point.index + 700) * TITLE_INK.throw * width);
      titleDisc(paint, point.x + point.nx * away, point.y + point.ny * away, (3 + titleRandom(point.index + 800) * 8) * left);
    }
  }
}

// Drips run down from the lower edge of the stroke where it goes across, slowing down as they run out,
// a drop at the end of each; they go with their piece of ink. A drop that came off and fell on was set
// aside at step 21h4: the filter that makes the ink liquid wiped it out, too small.
function titleDrips(paint, points, time, width, until) {
  for (const point of points) {
    if (titleRandom(point.index + 900) > TITLE_INK.drips || Math.abs(point.nx) > 0.5) continue;
    const thick = (7 + titleRandom(point.index + 990) * 8) * titleLeft(point, time, until);
    if (thick <= 0.3) continue;
    const age = titleAge(point, time);
    const top = point.y + width * 0.38;
    const end = top + (TITLE_INK.run[0] + titleRandom(point.index + 950) * TITLE_INK.run[1]) * (1 - Math.pow(1 - titleClamp(age / TITLE_INK.pace), 2));
    paint.lineWidth = thick;
    paint.beginPath();
    paint.moveTo(point.x, top);
    paint.lineTo(point.x, end);
    paint.stroke();
    titleDisc(paint, point.x, end, thick * 0.7);
  }
}

// A tween driven frame by frame, for what the Web Animations can't move (the shapes of an SVG).
const titleEase = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function titleTween(duration, update, run, screen) {
  return new Promise(resolve => {
    const start = performance.now();
    const frame = now => {
      if (run !== screen.titleSceneRun) { resolve(); return; }
      const t = Math.min(1, (now - start) / duration);
      update(titleEase(t), t);
      if (t < 1) requestAnimationFrame(frame); else resolve();
    };
    requestAnimationFrame(frame);
  });
}
const titleMix = (from, to, t) => from + (to - from) * t;

// The robot, parked on the place of the head and facing up, takes the shapes of the head: the body
// widens, the visor slides to the middle, the eyes go under the arcs of the logo, the tracks go into
// the body and the bay becomes the mouth. Its shapes start as robot.svg draws them and end as
// robot-to-logo.svg does, each read from its file (drawings.js), the drawing laid over the head and
// growing from the size of the robot to the size of the head. The face of the logo comes in from 45 %
// of the way, the mouth drawn from half of it. `showHead` shows the head.
const TITLE_MOVED = ["x", "y", "width", "height", "rx", "cx", "cy", "r", "stroke-width", "opacity"];
// The parts of robot.svg, in the order it draws them, each named as robot-to-logo.svg names it.
const TITLE_ROBOT_PARTS = ["track left", "track right", "body", "visor", "eye left", "eye right", "bay"];
const titleShapes = drawing => [...drawing.matchAll(/<(?:rect|circle|path)\b([^>]*?)\/>/g)]
  .map(([, attributes]) => new Map([...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value])));
const titleFigures = shape => new Map(TITLE_MOVED.filter(name => shape.has(name)).map(name => [name, Number(shape.get(name))]));
const titleBox = drawing => {
  const [x, y, width, height] = /viewBox="([^"]*)"/.exec(drawing)[1].trim().split(/[\s,]+/).map(Number);
  return { x, y, width, height };
};

// Where the robot parks, its center, and how the drawing of the morph grows, laid over the head: the
// robot and the head share the grid of their drawings.
function titlePlace(head, size) {
  const robot = titleBox(DRAWINGS.robot);
  const morph = titleBox(DRAWINGS["robot-to-logo"]);
  const unit = head.width / morph.width;
  const origin = [(robot.x + robot.width / 2 - morph.x) * unit, (robot.y + robot.height / 2 - morph.y) * unit];
  return { park: [head.x + origin[0], head.y + origin[1]], grow: size / robot.width / unit, origin };
}

function titleMorph({ robot, stage, headPlace, place, run, screen, showHead }) {
  const [left, top, width, height] = headPlace;
  stage.insertAdjacentHTML("beforeend", `<div class="title-morph" aria-hidden="true">${DRAWINGS["robot-to-logo"]}</div>`);
  const shape = stage.querySelector(".title-morph");
  const start = new Map(titleShapes(DRAWINGS.robot).map((figures, index) => [TITLE_ROBOT_PARTS[index], titleFigures(figures)]));
  const end = new Map(titleShapes(DRAWINGS["robot-to-logo"]).filter(figures => figures.has("class")).map(figures => [figures.get("class"), titleFigures(figures)]));
  const face = shape.querySelector(".face");
  const mouth = shape.querySelector(".mouth");
  mouth.style.strokeDasharray = "1";
  const after = (t, from) => Math.max(0, (t - from) / (1 - from));
  const update = t => {
    for (const [part, from] of start) {
      const to = end.get(part);
      const element = [...shape.querySelectorAll("[class]")].find(found => found.getAttribute("class") === part);
      if (!to || !element) continue;
      for (const name of new Set([...from.keys(), ...to.keys()])) {
        element.setAttribute(name, titleMix(from.get(name) ?? 1, to.get(name) ?? 1, t));
      }
    }
    face.setAttribute("opacity", after(t, 0.45));
    mouth.setAttribute("stroke-dashoffset", 1 - after(t, 0.5));
    // Grown around the center of the robot by the size of its box rather than by a transform, so that
    // it is drawn sharp at every size.
    const scale = titleMix(place.grow, 1, t);
    Object.assign(shape.style, {
      left: `${left + place.origin[0] * (1 - scale)}px`, top: `${top + place.origin[1] * (1 - scale)}px`,
      width: `${width * scale}px`, height: `${height * scale}px`,
    });
  };
  // The robot gives way to its drawing in the same frame, drawn as the robot.
  update(0);
  robot.style.visibility = "hidden";
  return titleTween(TITLE_SCENE.morph, update, run, screen).then(() => {
    showHead();
    shape.remove();
  });
}

// The lengths of the way, in pixels: where it comes in, left of the stage; how far it goes past the end
// of the name; the radius of its last turn, up.
const TITLE_WAY = { start: -120, past: 40, up: 110 };

// The way of the robot, in the pixels of the stage: in from the left on the line of the head, past the
// end of the name, a half-turn down, back along the bottom, a quarter turn up, and up to the head.
function titleWay(head, nameEnd, height) {
  const [x, y] = head;
  const turn = (height - 70 - y) / 2;
  const bottom = y + 2 * turn;
  const { start, past, up } = TITLE_WAY;
  const end = nameEnd + past;
  return `M ${start} ${y} L ${end} ${y} A ${turn} ${turn} 0 0 1 ${end} ${bottom} L ${x + up} ${bottom} A ${up} ${up} 0 0 1 ${x} ${bottom - up} L ${x} ${y}`;
}

// How far along its way the robot is, from 0 to 1, at each of 600 moments of its travel, along a cubic
// Bézier curve, as the CSS cubic-bezier(x1, y1, x2, y2): with its four values between 0 and 1, the robot
// never goes back.
function titleProfile([x1, y1, x2, y2]) {
  const along = (first, second, s) => 3 * first * s * (1 - s) ** 2 + 3 * second * s * s * (1 - s) + s ** 3;
  return Array.from({ length: 601 }, (_, index) => {
    let [low, high] = [0, 1];
    for (let round = 0; round < 30; round += 1) {
      const s = (low + high) / 2;
      if (along(x1, x2, s) < index / 600) low = s; else high = s;
    }
    return along(y1, y2, (low + high) / 2);
  });
}
// The distance at a time, and the time at which the robot passes a distance.
function titleDistance(time, length, { travel, profile }) {
  const at = Math.min(1, Math.max(0, time / travel)) * (profile.length - 1);
  const index = Math.min(profile.length - 2, Math.floor(at));
  return length * titleMix(profile[index], profile[index + 1], at - index);
}
function titleTimeAt(distance, length, { travel, profile }) {
  const goal = distance / length;
  let [low, high] = [0, profile.length - 1];
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (profile[middle] < goal) low = middle; else high = middle;
  }
  const part = profile[high] > profile[low] ? (goal - profile[low]) / (profile[high] - profile[low]) : 0;
  return (low + part) / (profile.length - 1) * travel;
}

// The screen at rest, as the scene leaves it.
function titleSceneEnd(screen) {
  screen.titleSceneRun = (screen.titleSceneRun ?? 0) + 1;
  screen.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  const canvas = screen.querySelector(".title-paint");
  canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  screen.querySelector(".title-robot").style.visibility = "hidden";
  screen.querySelector(".title-morph")?.remove();
  screen.querySelector(".title-name span").style.clipPath = "";
  screen.querySelector(".title-name img").style.opacity = "";
  screen.dataset.scene = "played";
}

function titleScenePlay(screen) {
  titleSceneEnd(screen);
  if (!screen.isConnected || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  screen.dataset.scene = "playing";
  const run = screen.titleSceneRun;
  const { travel } = TITLE_SCENE;
  const timing = { travel, profile: titleProfile(TITLE_SCENE.speed) };
  const stage = screen.querySelector(".title-stage");
  const head = screen.querySelector(".title-name img");
  const word = screen.querySelector(".title-name span");
  const robot = screen.querySelector(".title-robot");
  const canvas = screen.querySelector(".title-paint");
  const way = screen.querySelector(".title-way path");

  // Where the head and the letters stand, in the pixels of the stage.
  const box = stage.getBoundingClientRect();
  const headBox = head.getBoundingClientRect();
  const wordBox = word.getBoundingClientRect();
  const headPlace = [headBox.left - box.left, headBox.top - box.top, headBox.width, headBox.height];
  const parking = titlePlace({ x: headPlace[0], y: headPlace[1], width: headBox.width }, robot.offsetWidth);
  const text = word.firstChild;
  const letters = Array.from(text.textContent, (_, index) => {
    const range = document.createRange();
    range.setStart(text, index);
    range.setEnd(text, index + 1);
    const letter = range.getBoundingClientRect();
    return { middle: letter.left + letter.width / 2 - box.left, right: letter.right - wordBox.left };
  });
  way.setAttribute("d", titleWay(parking.park, wordBox.right - box.left, box.height));
  const length = way.getTotalLength();
  // The first part of the way, from the left of the screen to past the end of the name (titleWay).
  const acrossName = wordBox.right - box.left + TITLE_WAY.past - TITLE_WAY.start;

  // The ink, over the letters.
  const ratio = devicePixelRatio || 1;
  canvas.width = box.width * ratio;
  canvas.height = box.height * ratio;
  const paint = canvas.getContext("2d");
  paint.scale(ratio, ratio);
  paint.fillStyle = paint.strokeStyle = TITLE_YELLOW;
  paint.lineCap = "round";
  const width = parseFloat(getComputedStyle(word).fontSize) * TITLE_INK.width;
  const points = [];
  let painted = 0;
  let arrived = false;

  // Everything hidden but the ground; the head keeps the place it takes in the name.
  head.style.opacity = "0";
  word.style.clipPath = "inset(0 100% 0 0)";
  screen.querySelector(".title-grid").animate([{ opacity: 0 }, { opacity: 1 }], { duration: travel + TITLE_SCENE.morph + TITLE_SCENE.play, easing: "ease-in-out", fill: "both" });
  robot.style.visibility = "visible";

  const pointAt = distance => {
    const at = way.getPointAtLength(distance);
    const before = way.getPointAtLength(Math.max(0, distance - 1));
    const after = way.getPointAtLength(Math.min(length, distance + 1));
    const angle = Math.atan2(after.y - before.y, after.x - before.x);
    return { x: at.x, y: at.y, angle, nx: -Math.sin(angle), ny: Math.cos(angle) };
  };
  const place = distance => {
    const { x, y, angle } = pointAt(distance);
    return `translate(${x - 70}px, ${y - 70}px) rotate(${angle * 180 / Math.PI + 90}deg)`;
  };

  // Parked, the robot becomes the head, then Play comes down into its place.
  const arrive = () => {
    const showHead = () => { head.style.opacity = "1"; };
    titleMorph({ robot, stage, headPlace, place: parking, run, screen, showHead }).then(() => {
      if (run !== screen.titleSceneRun) return;
      screen.querySelector(".title-signature").animate([{ opacity: 0 }, { opacity: 1 }], { duration: TITLE_SCENE.play, easing: "ease-out", fill: "backwards" });
      return screen.querySelector(".title-play").animate([{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "none" }], { duration: TITLE_SCENE.play, easing: "ease-out" }).finished;
    }).then(() => { if (run === screen.titleSceneRun) titleSceneEnd(screen); }).catch(() => {});
  };

  const start = performance.now();
  const frame = now => {
    if (run !== screen.titleSceneRun || !screen.isConnected) return;
    const time = now - start;
    const distance = titleDistance(time, length, timing);
    for (; painted + TITLE_SCENE.step <= distance; painted += TITLE_SCENE.step) {
      points.push({ ...pointAt(painted + TITLE_SCENE.step), at: titleTimeAt(painted + TITLE_SCENE.step, length, timing), index: points.length ? points.at(-1).index + 1 : 0 });
    }
    while (points.length && titleAge(points[0], time) > TITLE_INK.lasts) points.shift();
    paint.clearRect(0, 0, box.width, box.height);
    const until = time < travel ? Infinity : travel + TITLE_SCENE.morph;
    titleInk(paint, points, time, width, until);
    titleDrips(paint, points, time, width, until);
    // A letter shows once the robot has passed its middle, under the ink that covers it: read on the
    // first part of the way, which crosses the name, so that a frame that comes late shows them all.
    const across = way.getPointAtLength(Math.min(distance, acrossName));
    const shown = letters.filter(letter => letter.middle <= across.x).length;
    if (shown) word.style.clipPath = shown === letters.length ? "none" : `polygon(-40px -60px, ${letters[shown - 1].right}px -60px, ${letters[shown - 1].right}px 200%, -40px 200%)`;
    if (time < travel) robot.style.transform = place(distance);
    else if (!arrived) { arrived = true; robot.style.transform = place(length); arrive(); }
    if (time < travel || points.length) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Plays the scene of each title screen drawn with it, once the fonts have loaded, so that the letters are
// measured in their font; the page draws itself again then, and a window taken away stops its scene.
new MutationObserver(() => document.querySelectorAll(".title-window.is-scene:not([data-scene])").forEach(screen => {
  screen.dataset.scene = "waiting";
  document.fonts.ready.then(() => requestAnimationFrame(() => titleScenePlay(screen)));
})).observe(document.getElementById("sheet"), { childList: true });

const titleSceneReplay = () => document.querySelectorAll(".title-window.is-scene").forEach(titleScenePlay);

// A click on the screen, or a key, ends the scene at once.
document.addEventListener("click", event => {
  const screen = event.target.closest?.('.title-window[data-scene="playing"]');
  if (screen) titleSceneEnd(screen);
});
document.addEventListener("keydown", () => document.querySelectorAll('.title-window[data-scene="playing"]').forEach(titleSceneEnd));
