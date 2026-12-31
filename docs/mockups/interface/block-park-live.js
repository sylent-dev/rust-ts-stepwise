// The window that plays the film of the robot that parks: its canvas, the panel of the first point that comes in
// from the left to the right, and the controls that stop it and go back in it. The robot stays alive on the last image.
const parkLive = { time: 0, isPlaying: true, racedAt: undefined, frame: 0, last: 0 };
const parkScreen = () => document.getElementById("park-live");

const parkWindow = () => {
  // The film starts once the window is in the page.
  setTimeout(startPark);
  return `<div class="app-window class-window park-window" id="park-live" lang="fr" tabindex="-1">
    <header class="app-header is-barless"><a class="app-back">${appWordmark(21)}</a></header>
    <div class="class-page"><div class="class-projected"><div class="class-stage park-stage">
      <canvas aria-hidden="true"></canvas><div class="check-panel">${checkPanel()}</div><i class="park-edge"></i></div>
      <div class="class-foot"><span>${CLASS_SAMPLE.journals} journaux</span><button type="button" class="app-chip" data-park="skip">Passer la vidéo</button><button type="button" class="app-chip" data-park="again">Revoir depuis le début</button></div></div></div>
  </div>
  <div class="page-tabs park-time"><button type="button" data-park="pause">Pause</button><input type="range" min="0" max="${PARK.ends}" step=".01" value="0" aria-label="Moment of the film"><output>0.0 s</output></div>`;
};

// The panel uncovers itself from its left edge to its right one, then what it says comes in the same way, one line after the other.
function showParkPanel(screen, part, time) {
  const panel = screen.querySelector(".check-panel");
  const shown = PARK_EASE.out(part);
  panel.style.clipPath = part < 1 ? `inset(0 ${100 - shown * 100}% 0 0)` : "";
  const edge = screen.querySelector(".park-edge");
  edge.style.opacity = part > 0 && part < 1 ? 1 : 0;
  edge.style.left = `calc(100% - var(--class-panel) * ${1 - shown} * 1cqw)`;
  [".check-band h1", ".check-place", ".check-counts", ".check-go"].forEach((place, index) => {
    const came = PARK_EASE.out(partAt(time, [PARK.panel[0] + .22 + index * .1, PARK.panel[0] + .72 + index * .1]));
    const line = panel.querySelector(place);
    line.style.translate = came < 1 ? `${-(1 - came) * 60}px 0` : "";
    line.style.opacity = came < 1 ? came : "";
  });
}
function drawParkNow() {
  const screen = parkScreen();
  const canvas = screen.querySelector("canvas");
  const { clientWidth, clientHeight } = canvas;
  const sharp = devicePixelRatio;
  const [width, height] = [clientWidth, clientHeight].map(size => Math.round(size * sharp));
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  const context = canvas.getContext("2d");
  const unit = width / SKETCH.width;
  const { time, racedAt } = parkLive;
  const moment = parkAt(time, chosen.filmcamera, racedAt === undefined ? undefined : time - racedAt);
  context.setTransform(unit, 0, 0, unit, 0, 0);
  drawPark(context, [SKETCH.width, height / unit], moment);
  showParkPanel(screen, moment.panel, time);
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
  writeCheck(parkScreen().querySelector(".check-panel"), parkLive.racedAt === undefined ? 0 : 1);
  drawParkNow();
  parkLive.last = performance.now();
  parkLive.frame = requestAnimationFrame(runPark);
}
function playPark(time = 0) {
  Object.assign(parkLive, { time: classStill() ? PARK.ends : time, isPlaying: !classStill(), racedAt: undefined });
  startPark();
}
document.addEventListener("click", event => {
  const action = event.target.closest?.("[data-park]")?.dataset.park;
  if (action === "again") playPark();
  if (action === "skip") playPark(PARK.ends);
  if (action === "pause") { parkLive.isPlaying = !parkLive.isPlaying; drawParkNow(); }
  // Its button races the engine and shows the number; then it plays the film again, since the other points aren't there yet.
  if (!event.target.closest?.("#park-live [data-class='next']") || parkLive.time < PARK.ends) return;
  if (parkLive.racedAt !== undefined) { playPark(); return; }
  parkLive.racedAt = parkLive.time;
  const panel = parkScreen().querySelector(".check-panel");
  writeCheck(panel, 1);
  panel.querySelector(".check-go span").textContent = "Revoir la vidéo";
  if (!parkLive.isPlaying) drawParkNow();
});
document.addEventListener("input", event => {
  if (!event.target.closest?.(".park-time")) return;
  Object.assign(parkLive, { time: Number(event.target.value), isPlaying: false, racedAt: undefined });
  writeCheck(parkScreen().querySelector(".check-panel"), 0);
  drawParkNow();
});
