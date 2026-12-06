// The scene of the title screen (step 21h4), from the sketch of the owner, tuned by them on the mock-up
// (2026-12-06): the robot comes in from the left at the height of the name and crosses it, its ink
// covering the letters; it turns down past the end of the name, loops back below, and comes up to the
// place of the head of the logo, speeding up all the way and braking only at the end. Its ink runs: drips
// run down from the stroke and drops come off their ends; it goes piece by piece, and the letters of the
// name, already there under it, show one by one. Parked, the robot takes the shapes of the head, without
// swinging. Once the head is there, Play fades in, coming down a little (after trying it half a second
// before the robot parks, with the head). The grid of the ground appears slowly the whole time. A click or
// a key ends it at once; for a learner who asked for less motion, the screen is there at once.
// Set aside on the mock-up: a stroke that thins, splats, liquid ink without drips, splashes, a spray, ink
// that spreads, the red, the yellow and the blue of the map braided or in turns; a flip, a spin, a hop
// and a swing of the robot as it becomes the head.
// Being explored (the owner, 2026-12-06): the speed of the robot along a cubic Bézier curve, as the CSS
// cubic-bezier(), beside the profile tuned; the controls "Robot speed", "Robot travel" and the four values
// of the curve, a slider let go playing the scene again, and the curves to try of the section.

const TITLE_SCENE = {
  travel: 2000, // the robot on its way, from coming in to parking
  braking: 900, // its braking, at the end of its way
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
  fall: 740, // how fast the drop at its end then falls, in pixels per second squared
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
// then a drop comes off the end of each and falls on; they go with their piece of ink.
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
    if (age > TITLE_INK.pace) {
      const fallen = (age - TITLE_INK.pace) / 1000;
      titleDisc(paint, point.x, end + TITLE_INK.fall * fallen * fallen + 6, thick * 0.55);
    }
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
// widens, the visor slides to the middle, the eyes become the arcs of the logo, the tracks go into the
// body and the panel becomes the mouth. `showHead` shows the head, which also takes the ink away from
// under it.
function titleMorph({ robot, head, stage, center, run, screen, showHead }) {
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
  return titleTween(TITLE_SCENE.morph, t => {
    const m = (from, to) => titleMix(from, to, t);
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
// The same along a cubic Bézier curve, as the CSS cubic-bezier(x1, y1, x2, y2): with its four values
// between 0 and 1, the robot never goes back.
function titleBezierProfile([x1, y1, x2, y2]) {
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
const titleBezierPoints = () => ["x1", "y1", "x2", "y2"].map(key => Number(chosen[key]));
const titleSpeedProfile = () => chosen.speed === "bezier" ? titleBezierProfile(titleBezierPoints()) : titleProfile(Number(chosen.travel), TITLE_SCENE.braking);

// The curve explored, beside the profile tuned, in gray: how far along its way the robot is over time,
// with the handles of the Bézier curve, and its speed, 1 being its mean speed.
function titleSpeedPlot() {
  const size = 150;
  const tuned = titleProfile(Number(chosen.travel), TITLE_SCENE.braking);
  const profile = titleSpeedProfile();
  const speeds = table => table.map((_, index) => {
    const [before, after] = [Math.max(0, index - 1), Math.min(table.length - 1, index + 1)];
    return (table[after] - table[before]) * (table.length - 1) / (after - before);
  });
  const top = Math.max(2, ...speeds(profile), ...speeds(tuned));
  const line = (values, left, scale, color) => `<path d="${values.filter((_, index) => index % 5 === 0).map((value, index) =>
    `${index ? "L" : "M"} ${left + index * 5 / 600 * size} ${170 - value / scale * size}`).join(" ")}" fill="none" stroke="${color}" stroke-width="2"/>`;
  const panel = (left, title) => `<rect x="${left}" y="20" width="${size}" height="${size}" fill="none" stroke="#3a3f45"/><text x="${left}" y="14">${title}</text><text x="${left + size}" y="186" text-anchor="end">time</text>`;
  const [x1, y1, x2, y2] = titleBezierPoints();
  const point = (x, y) => [30 + x * size, 170 - y * size];
  const handles = chosen.speed === "bezier" ? [[0, 0, x1, y1], [1, 1, x2, y2]].map(([fromX, fromY, x, y]) =>
    `<line x1="${point(fromX, fromY)[0]}" y1="${point(fromX, fromY)[1]}" x2="${point(x, y)[0]}" y2="${point(x, y)[1]}" stroke="#dee2e6"/><circle cx="${point(x, y)[0]}" cy="${point(x, y)[1]}" r="4" fill="#dee2e6"/>`).join("") : "";
  return `<svg width="380" height="190" font-size="11" fill="#adb5bd" aria-hidden="true">
    ${panel(30, "distance")}${line(tuned, 30, 1, "#6c757d")}${line(profile, 30, 1, "#ffb300")}${handles}
    ${panel(215, "speed")}<line x1="215" x2="${215 + size}" y1="${170 - size / top}" y2="${170 - size / top}" stroke="#3a3f45" stroke-dasharray="3 3"/>${line(speeds(tuned), 215, top, "#6c757d")}${line(speeds(profile), 215, top, "#ffb300")}
  </svg>`;
}

// A curve to try: its four values on the sliders, and the scene played again with it.
function titleSpeedPreset(points) {
  chosen.speed = "bezier";
  ["x1", "y1", "x2", "y2"].forEach((key, index) => { chosen[key] = String(points[index]); });
  keepInAddress();
  render();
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
  const travel = Number(chosen.travel);
  const timing = { travel, profile: titleSpeedProfile() };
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
  let shown = 0;
  let headShown = false;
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
    const showHead = () => { head.style.opacity = "1"; headShown = true; };
    titleMorph({ robot, head, stage, center, run, screen, showHead }).then(() => {
      if (run !== screen.titleSceneRun) return;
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
    // The head, once there, covers the ink that still goes under it.
    if (headShown) paint.clearRect(...headPlace);
    // A letter shows once the robot has passed its middle, under the ink that covers it.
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

// A slider of the speed redraws its curve as it moves, and plays the scene again once let go.
const TITLE_SPEED_SLIDERS = ["travel", "x1", "y1", "x2", "y2"];
document.getElementById("tabs").addEventListener("input", event => {
  if (TITLE_SPEED_SLIDERS.includes(event.target.dataset.variant)) document.querySelectorAll(".title-speed").forEach(plot => { plot.innerHTML = titleSpeedPlot(); });
});
document.getElementById("tabs").addEventListener("change", event => {
  if (TITLE_SPEED_SLIDERS.includes(event.target.dataset.variant)) titleSceneReplay();
});

// A click on the screen, or a key, ends the scene at once.
document.addEventListener("click", event => {
  const screen = event.target.closest?.('.title-window[data-scene="playing"]');
  if (screen) titleSceneEnd(screen);
});
document.addEventListener("keydown", () => document.querySelectorAll('.title-window[data-scene="playing"]').forEach(titleSceneEnd));
