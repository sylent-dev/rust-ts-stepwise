// The window that plays the film of the robot that parks, once the files of the class are given: its canvas, the card
// of the first point that comes up from the bottom, and the controls that stop it and go back in it. It plays once:
// then the robot stays where it is, looking around, and the cards follow each other, two steps for each point, before
// and after its button; its report and its last words end it.
const PARK_FRESH = { start: undefined, step: 0, checkedAt: undefined, talkedAt: undefined, promisedAt: undefined };
const parkLive = { time: 0, isPlaying: true, frame: 0, last: 0, ...PARK_FRESH };
const parkScreen = () => document.getElementById("park-live");

const parkWindow = () => {
  setTimeout(waitForFiles);
  return `<div class="app-window class-window park-window" id="park-live" lang="fr" tabindex="-1">
    <header class="app-header is-barless"><a class="app-back">${appWordmark(21)}</a></header>
    <div class="class-page"><div class="class-projected"><div class="class-stage park-stage">
      <canvas aria-hidden="true"></canvas><div class="check-panel">${cardPanel()}</div></div><div class="levels-scroll" tabindex="0">${levelsView()}</div>
      <div class="class-foot"><span></span><button type="button" class="app-chip" data-park="skip">Passer la vidéo</button><button type="button" class="app-chip" data-park="again">Revoir depuis le début</button><button type="button" class="app-chip levels-open" data-park="levels" data-says="levels"><span>Progression et statistiques</span><span>Revenir au contrôle</span></button></div></div></div>
  </div>
  <div class="page-tabs park-time"><button type="button" data-park="pause">Pause</button><button type="button" data-park="files">To the files</button><button type="button" data-park="report">To the report</button><button type="button" data-park="words">To its words</button><input type="range" min="0" max="${PARK.ends}" step=".01" value="0" aria-label="Moment of the film"><output>0.0 s</output></div>`;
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
// The first number counts up while its card comes in, from the time of the film alone.
function countInFilm(panel, time) {
  if (parkLive.step > 0) return;
  panel.querySelector(".card-number span").textContent = classDigits(Math.round(CLASS_CHECKS[0].value * PARK_EASE.out(partAt(time, [PARK.card[0] + .25, PARK.ends - .2]))));
}
// The picture of a moment, in the size that its canvas has on the screen.
function paintPark(canvas, moment) {
  const { clientWidth, clientHeight } = canvas;
  const sharp = devicePixelRatio;
  const [width, height] = [clientWidth, clientHeight].map(size => Math.round(size * sharp));
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  const context = canvas.getContext("2d");
  const unit = width / PARK_WIDTH;
  context.setTransform(unit, 0, 0, unit, 0, 0);
  drawPark(context, [PARK_WIDTH, height / unit], moment);
}
function drawParkNow() {
  const screen = parkScreen();
  const { time, checkedAt, talkedAt, promisedAt } = parkLive;
  const since = at => at === undefined ? undefined : classStill() ? Infinity : time - at;
  const moment = parkAt(time, since(checkedAt), { talked: since(talkedAt), isHappy: promisedAt !== undefined && (classStill() || since(promisedAt) < 2.4) });
  paintPark(screen.querySelector("canvas"), moment);
  showParkCard(screen, parkLive.start ? 1 : moment.card, time);
  countInFilm(screen.querySelector(".check-panel"), time);
  screen.classList.toggle("is-waiting", Boolean(parkLive.start));
  screen.classList.toggle("is-read-in", parkLive.start === "ready");
  screen.querySelector(".class-foot span").textContent = parkLive.start === "arrives" ? "Aucun journal pour le moment" : `${CLASS_SAMPLE.journals} journaux`;
  screen.classList.toggle("is-playing", time < PARK.ends);
  const bar = screen.parentElement.querySelector(".park-time");
  bar.querySelector("input").value = Math.min(time, PARK.ends);
  bar.querySelector("output").value = `${Math.min(time, PARK.ends).toFixed(1)} s`;
  bar.querySelector("button").textContent = parkLive.isPlaying ? "Pause" : "Play";
}
// The sliders of the scene, on every picture of it at once.
function redrawPark() {
  drawParkNow();
  paintStarts();
}
// It only runs while the window is on the screen.
function runPark(now) {
  const screen = parkScreen();
  if (!screen) return;
  parkLive.frame = requestAnimationFrame(runPark);
  const { top, bottom } = screen.getBoundingClientRect();
  const gone = Math.min((now - parkLive.last) / 1000, .1);
  parkLive.last = now;
  if (bottom < 0 || top > innerHeight || !parkLive.isPlaying || parkLive.isReading) return;
  const before = parkLive.time;
  parkLive.time += gone * (before < PARK.ends ? Number(chosen.filmpace) : 1);
  drawParkNow();
  if (before < PARK.ends && parkLive.time >= PARK.ends) focusCheck();
}
const focusGo = () => parkScreen().querySelector(".check-go").focus({ preventScroll: true });
// Enter goes on from here, unless the owner is busy with something else on the page.
function focusCheck() {
  const screen = parkScreen();
  if (document.activeElement === document.body || screen.contains(document.activeElement)) focusGo();
}
function startPark() {
  cancelAnimationFrame(parkLive.frame);
  if (!parkScreen()) return;
  if (classStill() && !parkLive.start) Object.assign(parkLive, { time: PARK.ends, isPlaying: false });
  const panel = parkScreen().querySelector(".check-panel");
  if (parkLive.start) writeStart(panel, parkLive.start);
  else writeCard(panel, 0);
  drawParkNow();
  parkLive.last = performance.now();
  parkLive.frame = requestAnimationFrame(runPark);
}
function playPark(time = 0) {
  Object.assign(parkLive, { time: classStill() ? PARK.ends : time, isPlaying: !classStill(), ...PARK_FRESH });
  startPark();
}
// The report in the film, from the card of the last point.
function goToReport() {
  const panel = parkScreen().querySelector(".check-panel");
  if (parkLive.time < PARK.ends || parkLive.step !== CLASS_REPORT - 1) {
    playPark(PARK.ends);
    writeCard(panel, CLASS_REPORT - 1, { isStill: true });
  }
  Object.assign(parkLive, { step: CLASS_REPORT, checkedAt: undefined });
  showReport(panel);
  focusGo();
}
// The words of the robot, from the report; the last one has no button.
function goToWords(index) {
  const screen = parkScreen();
  const panel = screen.querySelector(".check-panel");
  if (parkLive.step < CLASS_REPORT || index === 0) {
    if (parkLive.step !== CLASS_REPORT) playPark(PARK.ends);
    writeReport(panel);
    parkLive.talkedAt = parkLive.time;
  }
  const isLast = index === PARK_WORDS.length - 1;
  Object.assign(parkLive, { isPlaying: !classStill(), step: CLASS_REPORT + 1 + index, checkedAt: undefined, promisedAt: isLast ? parkLive.time : undefined });
  showWords(panel, index);
  drawParkNow();
  if (isLast) screen.focus({ preventScroll: true });
  else focusGo();
}
document.addEventListener("click", event => {
  const action = event.target.closest?.("[data-park]")?.dataset.park;
  if (action && (action === "levels" || parkLive.isReading)) readLevels(action === "levels" && !parkLive.isReading);
  if (action === "again") playPark();
  if (action === "skip") { playPark(PARK.ends); focusCheck(); }
  if (action === "report") goToReport();
  if (action === "words") goToWords(0);
  if (action === "files") { waitForFiles(); focusGo(); }
  if (parkLive.start && (action === "pause" || event.target.closest?.("#park-live [data-class='next']"))) { goOnFromStart(); return; }
  if (action === "pause") { parkLive.isPlaying = !parkLive.isPlaying; drawParkNow(); }
  if (!event.target.closest?.("#park-live [data-class='next']") || parkLive.time < PARK.ends) return;
  if (parkLive.step === CLASS_REPORT - 1) { goToReport(); return; }
  if (parkLive.step >= CLASS_REPORT) { goToWords(parkLive.step - CLASS_REPORT); return; }
  const panel = parkScreen().querySelector(".check-panel");
  const step = parkLive.step + 1;
  const isInspected = step % 2 === 1;
  Object.assign(parkLive, { step, checkedAt: isInspected ? parkLive.time : undefined });
  (isInspected ? inspectCard : nextCard)(panel, step);
  if (!parkLive.isPlaying) drawParkNow();
});
// A key held down doesn't run through the cards.
document.addEventListener("keydown", event => { if (event.repeat && event.target.closest?.("#park-live .check-go")) event.preventDefault(); });
document.addEventListener("input", event => {
  if (!event.target.closest?.(".park-time")) return;
  Object.assign(parkLive, { time: Number(event.target.value), isPlaying: false, ...PARK_FRESH });
  writeCard(parkScreen().querySelector(".check-panel"), 0);
  drawParkNow();
});
