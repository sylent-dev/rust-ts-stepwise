// The scene of the title screen (step 21h4), from the sketch of the owner (2026-12-06): the robot comes
// in from the left at the height of the name and crosses it, its paint covering the letters; it turns
// down past the end of the name, loops back below, and comes up, slowing down, to the place of the head
// of the logo. Its paint fades little by little behind it, and the letters of the name, already there
// under the paint, show one by one. Parked, the robot turns to face us and becomes the head; then Play
// fades in, coming down a little. The grid of the ground appears slowly the whole time. A click or a
// key ends it at once; for a learner who asked for less motion, the screen is there at once.

const TITLE_SCENE = {
  travel: 3000, // the whole way of the robot, in milliseconds
  slowing: 1000, // its last part, slowing down to a stop
  fade: 700, // how long a stroke of paint takes to fade
  turn: 480, // the robot turning into the head
  play: 420, // Play fading in
  grid: 3600, // the grid appearing
  step: 2, // pixels between two strokes of the paint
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

// The distance of the robot along its way at a time: at full speed, then slowing down evenly to a stop.
function titleDistance(time, length) {
  const { travel, slowing } = TITLE_SCENE;
  const speed = length / (travel - slowing / 2);
  if (time <= travel - slowing) return speed * time;
  const late = Math.min(time, travel) - (travel - slowing);
  return speed * (travel - slowing) + speed * (late - late * late / (2 * slowing));
}

// The time at which the robot passes a distance along its way: the inverse of titleDistance.
function titleTimeAt(distance, length) {
  const { travel, slowing } = TITLE_SCENE;
  const speed = length / (travel - slowing / 2);
  const steady = speed * (travel - slowing);
  if (distance <= steady) return distance / speed;
  return travel - slowing + slowing - Math.sqrt(Math.max(0, slowing * slowing - 2 * slowing * (distance - steady) / speed));
}

// The screen at rest, as the scene leaves it.
function titleSceneEnd(screen) {
  screen.titleSceneRun = (screen.titleSceneRun ?? 0) + 1;
  screen.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  const canvas = screen.querySelector(".title-paint");
  canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  screen.querySelector(".title-robot").style.visibility = "hidden";
  screen.querySelector(".title-name span").style.clipPath = "";
  screen.querySelector(".title-name img").style.opacity = "";
  screen.dataset.scene = "played";
}

function titleScenePlay(screen) {
  titleSceneEnd(screen);
  if (!screen.isConnected || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  screen.dataset.scene = "playing";
  const run = screen.titleSceneRun;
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

  // The paint: as wide as the name is tall, in the yellow of the map. Each stroke is drawn in a gray as
  // light as it is opaque, the latest over the older ones, on black; the filter of the layer turns that
  // gray into the opacity of the yellow, so that strokes that overlap never add up into darker seams.
  const ratio = devicePixelRatio || 1;
  canvas.width = box.width * ratio;
  canvas.height = box.height * ratio;
  const paint = canvas.getContext("2d");
  paint.scale(ratio, ratio);
  paint.lineWidth = parseFloat(getComputedStyle(word).fontSize) * 0.95;
  paint.lineCap = "butt";
  paint.fillStyle = getComputedStyle(screen).getPropertyValue("--paint-yellow").trim();
  const yellow = paint.fillStyle.match(/[0-9a-f]{2}/gi).map(pair => (parseInt(pair, 16) / 255).toFixed(3));
  screen.querySelector(".title-way feColorMatrix").setAttribute("values", `0 0 0 0 ${yellow[0]}  0 0 0 0 ${yellow[1]}  0 0 0 0 ${yellow[2]}  1 0 0 0 0`);
  const strokes = [];
  const headPlace = [headBox.left - box.left, headBox.top - box.top, headBox.width, headBox.height];
  let headShown = false;
  let painted = 0;
  let shown = 0;

  // Everything hidden but the ground; the head keeps the place it takes in the name.
  head.style.opacity = "0";
  word.style.clipPath = "inset(0 100% 0 0)";
  const grid = screen.querySelector(".title-grid");
  grid.animate([{ opacity: 0 }, { opacity: 1 }], { duration: TITLE_SCENE.grid, easing: "ease-in-out", fill: "both" });
  const play = screen.querySelector(".title-play");
  robot.style.visibility = "visible";

  const place = (distance, extra = "") => {
    const at = way.getPointAtLength(distance);
    const before = way.getPointAtLength(Math.max(0, distance - 1));
    const after = way.getPointAtLength(Math.min(length, distance + 1));
    const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI + 90;
    return `translate(${at.x - 70}px, ${at.y - 70}px) rotate(${angle}deg)${extra}`;
  };

  // The robot turns to face us and becomes the head, then Play comes down into its place.
  const arrive = () => {
    const parked = place(length, " perspective(400px)");
    robot.animate([{ transform: `${parked} rotateY(0)` }, { transform: `${parked} rotateY(90deg)` }], { duration: TITLE_SCENE.turn * 0.4, easing: "ease-in", fill: "forwards" }).finished.then(() => {
      if (run !== screen.titleSceneRun) return;
      robot.style.visibility = "hidden";
      head.style.opacity = "1";
      headShown = true;
      const rest = head.style.transform;
      return head.animate([{ transform: `${rest} perspective(400px) rotateY(-90deg) scale(.92)` }, { transform: `${rest} perspective(400px) rotateY(0) scale(1)` }], { duration: TITLE_SCENE.turn * 0.6, easing: "cubic-bezier(.3, 1.6, .5, 1)" }).finished;
    }).then(() => {
      if (run !== screen.titleSceneRun) return;
      return play.animate([{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "none" }], { duration: TITLE_SCENE.play, easing: "ease-out" }).finished;
    }).then(() => { if (run === screen.titleSceneRun) titleSceneEnd(screen); }).catch(() => {});
  };

  const start = performance.now();
  const frame = now => {
    if (run !== screen.titleSceneRun || !screen.isConnected) return;
    const time = now - start;
    const distance = titleDistance(time, length);
    for (; painted + TITLE_SCENE.step <= distance; painted += TITLE_SCENE.step) {
      // Each stroke starts a little before the end of the one before it, so that no gap opens in a turn.
      strokes.push({ from: way.getPointAtLength(Math.max(0, painted - 1.5)), to: way.getPointAtLength(painted + TITLE_SCENE.step), at: titleTimeAt(painted + TITLE_SCENE.step, length) });
    }
    while (strokes.length && time - strokes[0].at > TITLE_SCENE.fade) strokes.shift();
    paint.fillStyle = "#000";
    paint.fillRect(0, 0, box.width, box.height);
    for (const { from, to, at } of strokes) {
      const light = Math.round(255 * (1 - (time - at) / TITLE_SCENE.fade));
      paint.strokeStyle = `rgb(${light}, ${light}, ${light})`;
      paint.beginPath();
      paint.moveTo(from.x, from.y);
      paint.lineTo(to.x, to.y);
      paint.stroke();
    }
    // The head, once there, covers the paint that still fades under it.
    if (headShown) {
      paint.fillStyle = "#000";
      paint.fillRect(...headPlace);
    }
    // A letter shows once the robot has passed its middle, under the paint that covers it.
    const robotAt = way.getPointAtLength(distance);
    while (shown < letters.length && distance < length / 2 && robotAt.x >= letters[shown].middle) shown += 1;
    if (shown) word.style.clipPath = `polygon(-40px -60px, ${letters[shown - 1].right}px -60px, ${letters[shown - 1].right}px 200%, -40px 200%)`;
    if (shown === letters.length) word.style.clipPath = "none";
    if (time < TITLE_SCENE.travel) {
      robot.style.transform = place(distance);
      requestAnimationFrame(frame);
    } else if (strokes.length) {
      if (robot.getAnimations().length === 0 && head.style.opacity === "0") { robot.style.transform = place(length); arrive(); }
      requestAnimationFrame(frame);
    }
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
