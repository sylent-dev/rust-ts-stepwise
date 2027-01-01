// The window that plays the film of the robot that parks: its canvas, the card of the first point that comes up
// from the bottom, and the controls that stop it and go back in it. The robot goes on looking around on the last image.
const parkLive = { time: 0, isPlaying: true, checkedAt: undefined, frame: 0, last: 0 };
const parkScreen = () => document.getElementById("park-live");

const parkWindow = () => {
  // The film starts once the window is in the page.
  setTimeout(startPark);
  return `<div class="app-window class-window park-window" id="park-live" lang="fr" tabindex="-1">
    <header class="app-header is-barless"><a class="app-back">${appWordmark(21)}</a></header>
    <div class="class-page"><div class="class-projected"><div class="class-stage park-stage" data-layout="${chosen.cardlayout}">
      <canvas aria-hidden="true"></canvas><div class="check-panel">${cardPanel()}</div></div>
      <div class="class-foot"><span>${CLASS_SAMPLE.journals} journaux</span><button type="button" class="app-chip" data-park="skip">Passer la vidéo</button><button type="button" class="app-chip" data-park="again">Revoir depuis le début</button></div></div></div>
  </div>
  <div class="page-tabs park-time"><button type="button" data-park="pause">Pause</button><input type="range" min="0" max="${PARK.ends}" step=".01" value="0" aria-label="Moment of the film"><output>0.0 s</output></div>`;
};

// The card comes up from the bottom, past its place a little, then what it says, one line after the other.
function showParkCard(screen, part, time) {
  const panel = screen.querySelector(".check-panel");
  panel.style.visibility = part > 0 ? "" : "hidden";
  panel.style.translate = part < 1 ? `0 calc(${1 - PARK_EASE.pop(part)} * (100% + 12cqh))` : "";
  panel.querySelectorAll(".check-cells, .card-lines > *").forEach((line, index) => {
    const came = PARK_EASE.out(partAt(time, [PARK.card[0] + .04 + index * .05, PARK.card[0] + .34 + index * .05]));
    line.style.translate = came < 1 ? `0 ${(1 - came) * 18}px` : "";
    line.style.opacity = came < 1 ? came : "";
  });
}
// The riddle shows its number at once: it counts up while the card comes in, from the time of the film alone.
function countInFilm(panel, time) {
  if (panel.parentElement.dataset.layout !== "riddle") return;
  panel.querySelector(".card-number").textContent = classDigits(Math.round(CLASS_CHECKS[0].value * PARK_EASE.out(partAt(time, [PARK.card[0] + .25, PARK.ends - .2]))));
}
// The picture of a moment, in the size that its canvas has on the screen.
function paintPark(canvas, moment) {
  const { clientWidth, clientHeight } = canvas;
  const sharp = devicePixelRatio;
  const [width, height] = [clientWidth, clientHeight].map(size => Math.round(size * sharp));
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  const context = canvas.getContext("2d");
  const unit = width / SKETCH.width;
  context.setTransform(unit, 0, 0, unit, 0, 0);
  drawPark(context, [SKETCH.width, height / unit], moment);
}
function drawParkNow() {
  const screen = parkScreen();
  const { time, checkedAt } = parkLive;
  const moment = parkAt(time, chosen.filmcamera, checkedAt === undefined ? undefined : time - checkedAt);
  paintPark(screen.querySelector("canvas"), moment);
  showParkCard(screen, moment.card, time);
  countInFilm(screen.querySelector(".check-panel"), time);
  screen.classList.toggle("is-playing", time < PARK.ends);
  const bar = screen.parentElement.querySelector(".park-time");
  bar.querySelector("input").value = Math.min(time, PARK.ends);
  bar.querySelector("output").value = `${Math.min(time, PARK.ends).toFixed(1)} s`;
  bar.querySelector("button").textContent = parkLive.isPlaying ? "Pause" : "Play";
}
// It only runs while the window is on the screen.
function runPark(now) {
  const screen = parkScreen();
  if (!screen) return;
  parkLive.frame = requestAnimationFrame(runPark);
  const { top, bottom } = screen.getBoundingClientRect();
  const gone = Math.min((now - parkLive.last) / 1000, .1);
  parkLive.last = now;
  if (bottom < 0 || top > innerHeight || !parkLive.isPlaying) return;
  parkLive.time += gone * (parkLive.time < PARK.ends ? Number(chosen.filmpace) : 1);
  drawParkNow();
}
function startPark() {
  cancelAnimationFrame(parkLive.frame);
  if (!parkScreen()) return;
  if (classStill()) Object.assign(parkLive, { time: PARK.ends, isPlaying: false });
  writeCard(parkScreen().querySelector(".check-panel"), 0);
  drawParkNow();
  parkLive.last = performance.now();
  parkLive.frame = requestAnimationFrame(runPark);
}
function playPark(time = 0) {
  Object.assign(parkLive, { time: classStill() ? PARK.ends : time, isPlaying: !classStill(), checkedAt: undefined });
  startPark();
}
document.addEventListener("click", event => {
  const action = event.target.closest?.("[data-park]")?.dataset.park;
  if (action === "again") playPark();
  if (action === "skip") playPark(PARK.ends);
  if (action === "pause") { parkLive.isPlaying = !parkLive.isPlaying; drawParkNow(); }
  // Its button shows the number; then it plays the film again, since the other points aren't there yet.
  if (!event.target.closest?.("#park-live [data-class='next']") || parkLive.time < PARK.ends) return;
  if (parkLive.checkedAt !== undefined) { playPark(); return; }
  parkLive.checkedAt = parkLive.time;
  const panel = parkScreen().querySelector(".check-panel");
  inspectCard(panel, 1);
  for (const words of panel.querySelectorAll(".check-go span")) words.textContent = "Revoir la vidéo";
  if (!parkLive.isPlaying) drawParkNow();
});
document.addEventListener("input", event => {
  if (!event.target.closest?.(".park-time")) return;
  Object.assign(parkLive, { time: Number(event.target.value), isPlaying: false, checkedAt: undefined });
  writeCard(parkScreen().querySelector(".check-panel"), 0);
  drawParkNow();
});
