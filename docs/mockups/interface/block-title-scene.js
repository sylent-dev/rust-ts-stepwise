// The scene of the title screen (step 21h4), from the sketch of the owner (2026-12-06): the robot comes
// in from the left at the height of the name and crosses it, its paint covering the letters; it turns
// down past the end of the name, loops back below, and comes up, slowing down, to the place of the head
// of the logo. Its paint goes little by little behind it, and the letters of the name, already there
// under the paint, show one by one. Parked, the robot becomes the head. Play starts to fade in, coming
// down a little, half a second before the robot parks, and ends with the head, so that the whole screen
// is there at once (the owner, 2026-12-06). The grid of the ground appears slowly the whole time. A click
// or a key ends it at once; for a learner who asked for less motion, the screen is there at once.
// Still open: how the paint goes (the control "Paint trail") and how the robot becomes the head (the
// control "Robot to head"); a tab chosen plays the scene again.

const TITLE_SCENE = {
  travel: 3000, // the whole way of the robot, in milliseconds
  slowing: 1000, // its last part, slowing down to a stop
  playEarly: 500, // how long before the robot parks Play starts to fade in
  grid: 3600, // the grid appearing
  step: 2, // pixels between two points of the paint
};

// The yellow of the map, and the shades of the bristles of a dry brush, tuned by eye around it.
const TITLE_BRISTLES = ["#ffb300", "#f5a800", "#ffc12e", "#eb9d00", "#ffb81a"];

// A number between 0 and 1 drawn from a seed, the same at every run.
const titleRandom = seed => {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
};

const titleAge = (point, time) => time - point.at;

// A line through points, with round ends, at a width, shifted sideways by `shift`.
function titleLine(paint, points, width, color, shift = 0) {
  if (!points.length) return;
  paint.strokeStyle = color;
  paint.lineWidth = width;
  paint.beginPath();
  points.forEach(({ x, y, nx, ny }, index) => paint[index ? "lineTo" : "moveTo"](x + nx * shift, y + ny * shift));
  const [first] = points;
  if (points.length === 1) paint.lineTo(first.x + first.nx * shift + 0.1, first.y + first.ny * shift);
  paint.stroke();
}

// How the paint goes behind the robot: `life` is how long a point of the paint lasts, `draw` paints the
// points still there. The paint stays opaque, as the paint of the map: it goes by its shape, never by
// becoming transparent.
const TITLE_TRAILS = {
  // The stroke of the map, its end following the robot and eating it up.
  retract: {
    life: 650,
    draw: (paint, points, time, width) => titleLine(paint, points, width, TITLE_BRISTLES[0]),
  },
  // The stroke thins behind the robot until nothing is left, as a brush lifted off the ground.
  taper: {
    life: 850,
    draw: (paint, points, time, width) => {
      paint.strokeStyle = TITLE_BRISTLES[0];
      points.forEach((point, index) => {
        const before = points[index - 1] ?? point;
        paint.lineWidth = width * Math.pow(Math.max(0, 1 - titleAge(point, time) / 850), 0.6);
        paint.beginPath();
        paint.moveTo(before.x, before.y);
        paint.lineTo(point.x + 0.1, point.y);
        paint.stroke();
      });
    },
  },
  // A dry brush: bristles side by side, in shades of the yellow, which run out one after the other, the
  // ones on the sides first, so that the end of the stroke frays.
  brush: {
    life: 1100,
    draw: (paint, points, time, width) => {
      const count = 18;
      for (let index = 0; index < count; index += 1) {
        const side = index / (count - 1) * 2 - 1;
        const bristle = width / count * (1.5 + titleRandom(index) * 0.9);
        const lasts = 1100 * (0.25 + 0.75 * (1 - side * side) * (0.6 + 0.4 * titleRandom(index + 40)));
        const shift = side * (width - bristle) / 2;
        titleLine(paint, points.filter(point => titleAge(point, time) < lasts), bristle, TITLE_BRISTLES[Math.floor(titleRandom(index + 90) * TITLE_BRISTLES.length)], shift);
      }
    },
  },
  // Fresh paint behind the robot, which then gathers into drops that shrink and go.
  drops: {
    life: 1200,
    draw: (paint, points, time, width) => {
      const fresh = 260;
      titleLine(paint, points.filter(point => titleAge(point, time) < fresh), width, TITLE_BRISTLES[0]);
      const spacing = Math.round(width * 0.55 / TITLE_SCENE.step);
      paint.fillStyle = TITLE_BRISTLES[0];
      for (const point of points) {
        const age = titleAge(point, time);
        if (age < fresh || point.index % spacing) continue;
        const left = Math.pow(Math.max(0, 1 - (age - fresh) / (1200 - fresh)), 0.8);
        paint.beginPath();
        paint.arc(point.x, point.y, width / 2 * left * (0.8 + 0.35 * titleRandom(point.index)), 0, 2 * Math.PI);
        paint.fill();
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
      update(titleEase(t));
      if (t < 1) requestAnimationFrame(frame); else resolve();
    };
    requestAnimationFrame(frame);
  });
}
const titleMix = (from, to, t) => from + (to - from) * t;

// How the robot, parked on the place of the head and facing up, becomes the head, in `duration`
// milliseconds. `play` hides the robot, shows the head (`showHead`, which also takes the paint away from
// under it) and ends with the head at rest. `parked` is the transform of the robot parked, `rest` the one
// of the head at rest.
const TITLE_TURNS = {
  // It turns over as a coin, to face the learner.
  flip: {
    duration: 480,
    play: ({ robot, head, parked, rest, showHead }) =>
      robot.animate([{ transform: `${parked} perspective(400px) rotateY(0)` }, { transform: `${parked} perspective(400px) rotateY(90deg)` }], { duration: 190, easing: "ease-in", fill: "forwards" }).finished.then(() => {
        robot.style.visibility = "hidden";
        showHead();
        return head.animate([{ transform: `${rest} perspective(400px) rotateY(-90deg) scale(.92)` }, { transform: `${rest} perspective(400px) rotateY(0) scale(1)` }], { duration: 290, easing: "cubic-bezier(.3, 1.6, .5, 1)" }).finished;
      }),
  },
  // It spins once on the spot, and comes out of the turn as the head.
  spin: {
    duration: 620,
    play: ({ robot, head, parked, rest, showHead }) => {
      const timing = { duration: 620, easing: "cubic-bezier(.45, 0, .2, 1)", fill: "forwards" };
      robot.animate([{ transform: `${parked} rotate(0deg) scale(1)`, opacity: 1 }, { opacity: 1, offset: 0.5 }, { transform: `${parked} rotate(360deg) scale(.9)`, opacity: 0 }], timing);
      showHead();
      return head.animate([{ transform: `${rest} rotate(0deg) scale(.8)`, opacity: 0 }, { opacity: 0, offset: 0.45 }, { transform: `${rest} rotate(360deg) scale(1)`, opacity: 1 }], timing).finished;
    },
  },
  // It hops, turns over in the air, and lands as the head, squashed a moment.
  hop: {
    duration: 820,
    play: ({ robot, head, parked, rest, showHead }) =>
      robot.animate([{ transform: `${parked} translateY(0) rotate(0deg)` }, { transform: `${parked} translateY(-56px) rotate(180deg)` }], { duration: 260, easing: "cubic-bezier(.2, .7, .4, 1)", fill: "forwards" }).finished.then(() => {
        robot.style.visibility = "hidden";
        showHead();
        return head.animate([
          { transform: `${rest} translateY(-56px) rotate(180deg) scale(1, 1)`, easing: "cubic-bezier(.6, 0, 1, 1)" },
          { transform: `${rest} translateY(0) rotate(360deg) scale(1.14, .84)`, offset: 0.55, easing: "cubic-bezier(.2, 1.5, .4, 1)" },
          { transform: `${rest} translateY(0) rotate(360deg) scale(1, 1)` },
        ], { duration: 560 }).finished;
      }),
  },
  // Its parts take the shapes of the head: the body widens, the visor slides to the middle, the eyes
  // become the arcs of the logo, the tracks go into the body and the panel becomes the mouth.
  morph: {
    duration: 640,
    play: ({ robot, head, stage, center, run, screen, showHead }) => {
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
      return titleTween(640, t => {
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
    },
  },
};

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

// The distance of the robot along its way at a time: at full speed, then slowing down evenly to a stop;
// and the time at which it passes a distance.
const titleSpeed = length => length / (TITLE_SCENE.travel - TITLE_SCENE.slowing / 2);
function titleDistance(time, length) {
  const { travel, slowing } = TITLE_SCENE;
  const speed = titleSpeed(length);
  if (time <= travel - slowing) return speed * time;
  const late = Math.min(time, travel) - (travel - slowing);
  return speed * (travel - slowing) + speed * (late - late * late / (2 * slowing));
}
function titleTimeAt(distance, length) {
  const { travel, slowing } = TITLE_SCENE;
  const speed = titleSpeed(length);
  const steady = speed * (travel - slowing);
  if (distance <= steady) return distance / speed;
  return travel - Math.sqrt(Math.max(0, slowing * slowing - 2 * slowing * (distance - steady) / speed));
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
  const turn = TITLE_TURNS[chosen.turn];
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

  // Play comes down into its place from half a second before the robot parks to the end of the turn.
  screen.querySelector(".title-play").animate([{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "none" }],
    { delay: TITLE_SCENE.travel - TITLE_SCENE.playEarly, duration: TITLE_SCENE.playEarly + turn.duration, easing: "ease-out", fill: "both" });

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
    const parked = `translate(${center[0] - 70}px, ${center[1] - 70}px)`;
    robot.style.transform = `${parked} rotate(0deg)`;
    const showHead = () => { head.style.opacity = "1"; headShown = true; };
    Promise.resolve(turn.play({ robot, head, stage, center, parked, rest: head.style.transform, run, screen, showHead }))
      .then(() => Promise.all(screen.querySelector(".title-play").getAnimations().map(animation => animation.finished)))
      .then(() => { if (run === screen.titleSceneRun) titleSceneEnd(screen); }).catch(() => {});
  };

  const start = performance.now();
  const frame = now => {
    if (run !== screen.titleSceneRun || !screen.isConnected) return;
    const time = now - start;
    const distance = titleDistance(time, length);
    for (; painted + TITLE_SCENE.step <= distance; painted += TITLE_SCENE.step) {
      points.push({ ...pointAt(painted + TITLE_SCENE.step), at: titleTimeAt(painted + TITLE_SCENE.step, length), index: points.length ? points.at(-1).index + 1 : 0 });
    }
    while (points.length && titleAge(points[0], time) > trail.life) points.shift();
    paint.clearRect(0, 0, box.width, box.height);
    trail.draw(paint, points, time, width);
    // The head, once there, covers the paint that still goes under it.
    if (headShown) paint.clearRect(...headPlace);
    // A letter shows once the robot has passed its middle, under the paint that covers it.
    const robotAt = way.getPointAtLength(distance);
    while (shown < letters.length && distance < length / 2 && robotAt.x >= letters[shown].middle) shown += 1;
    if (shown) word.style.clipPath = shown === letters.length ? "none" : `polygon(-40px -60px, ${letters[shown - 1].right}px -60px, ${letters[shown - 1].right}px 200%, -40px 200%)`;
    if (time < TITLE_SCENE.travel) robot.style.transform = place(distance);
    else if (!arrived) { arrived = true; arrive(); }
    if (time < TITLE_SCENE.travel || points.length) requestAnimationFrame(frame);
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
