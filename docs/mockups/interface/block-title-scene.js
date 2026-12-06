// The scene of the title screen (step 21h4), from the sketch of the owner (2026-12-06): the robot comes
// in from the left at the height of the name and crosses it, its paint covering the letters; it turns
// down past the end of the name, loops back below, and comes up to the place of the head of the logo,
// speeding up all the way and braking only at the very end. Its paint goes behind it, and the letters of
// the name, already there under the paint, show one by one. Parked, the robot takes the shapes of the
// head, swinging a little (decided on 2026-12-06, over a flip, a spin and a hop). Play starts to fade in,
// coming down a little, half a second before the robot parks, and ends with the head, so that the whole
// screen is there at once. The grid of the ground appears slowly the whole time. A click or a key ends it
// at once; for a learner who asked for less motion, the screen is there at once.
// Still open: how the paint goes (the control "Paint trail"), and the values tuned by eye of the sliders
// "Robot travel", "Braking" and "Morph twist"; a tab or a slider let go plays the scene again.

const TITLE_SCENE = {
  playEarly: 500, // how long before the robot parks Play starts to fade in
  grid: 3600, // the grid appearing
  morph: 640, // the robot taking the shapes of the head
  step: 2, // pixels between two points of the paint
};

// The yellow of the paint of the map.
const TITLE_YELLOW = "#ffb300";

// A number between 0 and 1 drawn from a seed, the same at every run, and a smooth wobble along the paint.
const titleRandom = seed => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
};
const titleWobble = index => 0.5 + 0.25 * Math.sin(index * 0.37) + 0.25 * Math.sin(index * 0.13 + 1.7);

const titleAge = (point, time) => time - point.at;

// The ink goes piece by piece: each piece of the stroke, `piece` points long, lasts a time of its own,
// then shrinks away in `shrink` milliseconds. Once the robot has parked, every piece is gone by `until`,
// still one after the other, so that the whole screen is there at once. 1 while it lasts, 0 once gone.
function titleLeft(point, time, { piece, lasts, shrink }, until) {
  const chance = titleRandom(Math.floor(point.index / piece) + 300);
  const end = Math.min(point.at + lasts * (0.5 + 0.5 * chance), until - (1 - chance) * shrink * 1.5);
  return Math.max(0, Math.min(1, (end - time) / shrink));
}

const titleDisc = (paint, x, y, radius) => {
  if (radius <= 0.3) return;
  paint.beginPath();
  paint.arc(x, y, radius, 0, 2 * Math.PI);
  paint.fill();
};

// The ink of the stroke: discs along the way, their size wobbling, and drops thrown on its sides.
function titleInk(paint, points, time, width, until, pieces, { wobble, spread }) {
  paint.fillStyle = TITLE_YELLOW;
  for (const point of points) {
    const left = titleLeft(point, time, pieces, until);
    if (point.index % 3 === 0) {
      const jitter = (titleRandom(point.index + 100) - 0.5) * spread;
      titleDisc(paint, point.x + point.nx * jitter, point.y + point.ny * jitter, width / 2 * (1 - wobble / 2 + wobble * titleWobble(point.index)) * left);
    }
    if (titleRandom(point.index + 500) < 0.05) {
      const side = titleRandom(point.index + 600) < 0.5 ? -1 : 1;
      const away = side * (width / 2 + 6 + titleRandom(point.index + 700) * width * 0.45);
      titleDisc(paint, point.x + point.nx * away, point.y + point.ny * away, (3 + titleRandom(point.index + 800) * 8) * left);
    }
  }
}

// How the paint goes behind the robot: `life` is how long a point of the paint may last, `draw` paints
// the points still there, all gone by `until` (once the robot has parked), `goo` passes the layer through the filter that makes the ink liquid: a blur,
// then a threshold, so that discs close to each other flow into one, and a piece that shrinks breaks
// into drops. The paint stays opaque, as the paint of the map: it goes by its shape, never by becoming
// transparent.
const TITLE_TRAILS = {
  // The stroke thins behind the robot until nothing is left, as a brush lifted off the ground.
  taper: {
    life: 850,
    draw: (paint, points, time, width, until) => {
      paint.strokeStyle = TITLE_YELLOW;
      const hurry = Math.max(0, Math.min(1, (until - time) / TITLE_SCENE.morph));
      points.forEach((point, index) => {
        const before = points[index - 1] ?? point;
        paint.lineWidth = width * hurry * Math.pow(Math.max(0, 1 - titleAge(point, time) / 850), 0.6);
        paint.beginPath();
        paint.moveTo(before.x, before.y);
        paint.lineTo(point.x + 0.1, point.y);
        paint.stroke();
      });
    },
  },
  // Splats: blobs of paint, their edges uneven, and drops on the sides; the stroke goes piece by piece.
  splat: {
    life: 1300,
    draw: (paint, points, time, width, until) => titleInk(paint, points, time, width, until, { piece: 22, lasts: 1100, shrink: 160 }, { wobble: 0.5, spread: width * 0.22 }),
  },
  // Liquid ink: the same blobs flow into one, and each piece breaks into drops as it shrinks away.
  goo: {
    life: 1500,
    goo: true,
    draw: (paint, points, time, width, until) => titleInk(paint, points, time, width, until, { piece: 26, lasts: 1200, shrink: 320 }, { wobble: 0.3, spread: width * 0.12 }),
  },
  // Liquid ink that drips: drops run down from the lower edge of the stroke where it goes across, slow
  // down as they run out, and go with their piece.
  drips: {
    life: 1700,
    goo: true,
    draw: (paint, points, time, width, until) => {
      const pieces = { piece: 26, lasts: 1400, shrink: 320 };
      titleInk(paint, points, time, width, until, pieces, { wobble: 0.3, spread: width * 0.12 });
      paint.strokeStyle = TITLE_YELLOW;
      paint.lineCap = "round";
      for (const point of points) {
        if (titleRandom(point.index + 900) > 0.04 || Math.abs(point.nx) > 0.5) continue;
        const left = titleLeft(point, time, pieces, until);
        const run = 25 + titleRandom(point.index + 950) * 60;
        const flow = 1 - Math.pow(1 - Math.min(1, titleAge(point, time) / 800), 2);
        const thick = (7 + titleRandom(point.index + 990) * 8) * left;
        if (thick <= 0.3) continue;
        const top = point.y + width * 0.38;
        paint.lineWidth = thick;
        paint.beginPath();
        paint.moveTo(point.x, top);
        paint.lineTo(point.x, top + run * flow);
        paint.stroke();
        titleDisc(paint, point.x, top + run * flow, thick * 0.7);
      }
    },
  },
};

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
// widens, the visor slides to the middle, the eyes become the arcs of the logo, the tracks go into the
// body and the panel becomes the mouth. Meanwhile it swings by `twist` degrees, back past upright, and
// settles. `showHead` shows the head, which also takes the paint away from under it.
function titleMorph({ robot, head, stage, center, twist, run, screen, showHead }) {
  const box = head.getBoundingClientRect();
  const scale = box.width / 55 / (140 / 64);
  const left = (70 - box.width / 2) / (140 / 64) - 4.5 * scale;
  const top = (70 - box.height / 2) / (140 / 64) - 9.5 * scale;
  const logo = (x, y) => [x * scale + left, y * scale + top];
  stage.insertAdjacentHTML("beforeend", `<svg class="title-morph" viewBox="0 0 64 64" style="left:${center[0] - 70}px;top:${center[1] - 70}px" aria-hidden="true">
    <rect data-part="track" x="11" y="15" width="8" height="34" rx="3" fill="#222935"/><rect data-part="track" x="45" y="15" width="8" height="34" rx="3" fill="#222935"/>
    <rect data-part="body" x="16" y="14" width="32" height="36" rx="9" fill="#fff" stroke="#222935" stroke-width="1.5"/><rect data-part="visor" x="20" y="18" width="24" height="11" rx="5.5" fill="#222935"/>
    <circle data-part="eye" cx="26.5" cy="23.5" r="2.8" fill="#3fc3ff"/><circle data-part="eye" cx="37.5" cy="23.5" r="2.8" fill="#3fc3ff"/>
    <rect data-part="panel" x="21" y="32" width="22" height="15" rx="3.5" fill="#d5dbe3"/>
    <g data-part="face" transform="matrix(${scale} 0 0 ${scale} ${left} ${top})" fill="none" stroke-linecap="round" opacity="0">
      <path d="M19.5 30.5 Q24 24 28.5 30.5" stroke="#3fc3ff" stroke-width="3.2"/><path d="M35.5 30.5 Q40 24 44.5 30.5" stroke="#3fc3ff" stroke-width="3.2"/>
      <path data-part="mouth" d="M23 43 Q32 50 41 43" stroke="#222935" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
    </g></svg>`);
  const shape = stage.querySelector(".title-morph");
  const part = name => shape.querySelectorAll(`[data-part="${name}"]`);
  const set = (element, values) => Object.entries(values).forEach(([key, value]) => element.setAttribute(key, value));
  const [bodyX, bodyY] = logo(6, 11);
  const [visorX, visorY] = logo(13, 20);
  const eyes = [logo(24, 28.4), logo(40, 28.4)];
  const [mouthX, mouthY] = logo(32, 45);
  robot.style.visibility = "hidden";
  return titleTween(TITLE_SCENE.morph, (t, linear) => {
    const m = (from, to) => titleMix(from, to, t);
    // A swing that dies out: out to `twist`, back past upright, then still.
    shape.style.transform = `rotate(${twist * Math.sin(2 * Math.PI * linear) * (1 - linear) / 0.77}deg)`;
    set(part("body")[0], { x: m(16, bodyX), y: m(14, bodyY), width: m(32, 52 * scale), height: m(36, 44 * scale), rx: m(9, 14 * scale), "stroke-width": m(1.5, 3 * scale) });
    set(part("visor")[0], { x: m(20, visorX), y: m(18, visorY), width: m(24, 38 * scale), height: m(11, 17 * scale), rx: m(5.5, 8.5 * scale) });
    part("track").forEach((track, index) => set(track, { x: m(index ? 45 : 11, index ? 41 : 15), width: m(8, 0), opacity: 1 - t }));
    part("eye").forEach((eye, index) => set(eye, { cx: m(index ? 37.5 : 26.5, eyes[index][0]), cy: m(23.5, eyes[index][1]), r: m(2.8, 0.4) * (1 - Math.max(0, t - 0.6) / 0.4) }));
    set(part("panel")[0], { x: m(21, mouthX - 2), y: m(32, mouthY - 1), width: m(22, 4), height: m(15, 2), rx: m(3.5, 1), opacity: 1 - t });
    set(part("face")[0], { opacity: Math.max(0, (t - 0.45) / 0.55) });
    set(part("mouth")[0], { "stroke-dashoffset": 1 - Math.max(0, (t - 0.5) / 0.5) });
  }, run, screen).then(() => {
    showHead();
    shape.remove();
  });
}

// The way of the robot, in the pixels of the stage: in from the left on the line of the head, past the
// end of the name, a half-turn down, back along the bottom, a quarter turn up, and up to the head.
function titleWay(head, nameEnd, height) {
  const [x, y] = head;
  const turn = (height - 70 - y) / 2;
  const bottom = y + 2 * turn;
  const up = 110;
  const end = nameEnd + 40;
  return `M -120 ${y} L ${end} ${y} A ${turn} ${turn} 0 0 1 ${end} ${bottom} L ${x + up} ${bottom} A ${up} ${up} 0 0 1 ${x} ${bottom - up} L ${x} ${y}`;
}

// How far along its way the robot is, from 0 to 1, at each of 600 moments of its travel: it comes in at
// a third of its top speed, speeds up until it brakes, then slows down evenly to a stop.
function titleProfile(travel, braking) {
  const steps = 600;
  const brake = Math.min(braking / travel, 0.9);
  const speed = u => u <= 1 - brake ? 0.3 + 0.7 * Math.pow(u / (1 - brake), 1.4) : (1 - u) / brake;
  const table = [0];
  for (let index = 1; index <= steps; index += 1) table.push(table[index - 1] + speed((index - 0.5) / steps));
  return table.map(value => value / table[steps]);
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
  const trail = TITLE_TRAILS[chosen.trail];
  const travel = Number(chosen.travel);
  const timing = { travel, profile: titleProfile(travel, Number(chosen.braking)) };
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
  const center = [headBox.left + headBox.width / 2 - box.left, headBox.top + headBox.height / 2 - box.top];
  const headPlace = [headBox.left - box.left - 2, headBox.top - box.top - 2, headBox.width + 4, headBox.height + 4];
  const text = word.firstChild;
  const letters = Array.from(text.textContent, (_, index) => {
    const range = document.createRange();
    range.setStart(text, index);
    range.setEnd(text, index + 1);
    const letter = range.getBoundingClientRect();
    return { middle: letter.left + letter.width / 2 - box.left, right: letter.right - wordBox.left };
  });
  way.setAttribute("d", titleWay(center, wordBox.right - box.left, box.height));
  const length = way.getTotalLength();

  // The paint, as wide as the name is tall, over the letters.
  const ratio = devicePixelRatio || 1;
  canvas.width = box.width * ratio;
  canvas.height = box.height * ratio;
  canvas.style.filter = trail.goo ? "url(#title-goo)" : "";
  const paint = canvas.getContext("2d");
  paint.scale(ratio, ratio);
  paint.lineCap = "round";
  paint.lineJoin = "round";
  const width = parseFloat(getComputedStyle(word).fontSize) * 0.95;
  const points = [];
  let painted = 0;
  let shown = 0;
  let headShown = false;
  let arrived = false;

  // Everything hidden but the ground; the head keeps the place it takes in the name.
  head.style.opacity = "0";
  word.style.clipPath = "inset(0 100% 0 0)";
  screen.querySelector(".title-grid").animate([{ opacity: 0 }, { opacity: 1 }], { duration: TITLE_SCENE.grid, easing: "ease-in-out", fill: "both" });
  robot.style.visibility = "visible";

  // Play comes down into its place from half a second before the robot parks to the end of the morph.
  const play = screen.querySelector(".title-play");
  play.animate([{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "none" }],
    { delay: Math.max(0, travel - TITLE_SCENE.playEarly), duration: TITLE_SCENE.playEarly + TITLE_SCENE.morph, easing: "ease-out", fill: "both" });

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

  // Parked, the robot becomes the head; the scene ends once Play is in its place.
  const arrive = () => {
    const showHead = () => { head.style.opacity = "1"; headShown = true; };
    titleMorph({ robot, head, stage, center, twist: Number(chosen.twist), run, screen, showHead })
      .then(() => Promise.all(play.getAnimations().map(animation => animation.finished)))
      .then(() => { if (run === screen.titleSceneRun) titleSceneEnd(screen); }).catch(() => {});
  };

  const start = performance.now();
  const frame = now => {
    if (run !== screen.titleSceneRun || !screen.isConnected) return;
    const time = now - start;
    const distance = titleDistance(time, length, timing);
    for (; painted + TITLE_SCENE.step <= distance; painted += TITLE_SCENE.step) {
      points.push({ ...pointAt(painted + TITLE_SCENE.step), at: titleTimeAt(painted + TITLE_SCENE.step, length, timing), index: points.length ? points.at(-1).index + 1 : 0 });
    }
    while (points.length && titleAge(points[0], time) > trail.life) points.shift();
    paint.clearRect(0, 0, box.width, box.height);
    trail.draw(paint, points, time, width, time < travel ? Infinity : travel + TITLE_SCENE.morph);
    // The head, once there, covers the paint that still goes under it.
    if (headShown) paint.clearRect(...headPlace);
    // A letter shows once the robot has passed its middle, under the paint that covers it.
    const robotAt = way.getPointAtLength(distance);
    while (shown < letters.length && distance < length / 2 && robotAt.x >= letters[shown].middle) shown += 1;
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

// A slider of the scene, once let go, plays it again with its value.
document.getElementById("tabs").addEventListener("change", event => {
  if (["travel", "braking", "twist"].includes(event.target.dataset.variant)) titleSceneReplay();
});

// A click on the screen, or a key, ends the scene at once.
document.addEventListener("click", event => {
  const screen = event.target.closest?.('.title-window[data-scene="playing"]');
  if (screen) titleSceneEnd(screen);
});
document.addEventListener("keydown", () => document.querySelectorAll('.title-window[data-scene="playing"]').forEach(titleSceneEnd));
