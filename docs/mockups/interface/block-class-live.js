// The live window of the numbers of the class: each way in keeps the point where it was left when a tab of the
// page changes, and plays its film once, until it is asked again.
const classLive = { filled: false, places: {}, film: undefined };
const classPlace = () => classLive.places[chosen.numbers] ??= { step: 0, isSeen: false };
const classScreen = () => document.getElementById("class-live");
const classStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const classLiveWindow = () => {
  // The film starts once the window is in the page.
  setTimeout(startClass);
  return classWindow({ filled: classLive.filled, look: chosen.numbers, id: "class-live" });
};
async function startClass() {
  classLive.film?.leave();
  classLive.film = undefined;
  const stage = classScreen()?.querySelector(".class-stage");
  if (!stage || !classLive.filled) return;
  const place = classPlace();
  showCheck(stage, place.step);
  if (place.isSeen || classStill()) return;
  stage.closest(".class-window").classList.add("is-playing");
  stage.classList.add("is-filming");
  const film = playFilm(stage, CLASS_FILMS[chosen.numbers]);
  classLive.film = film;
  if (!await film.ended || classLive.film !== film) return;
  place.isSeen = true;
  film.leave();
  classLive.film = undefined;
  stage.closest(".class-window").classList.remove("is-playing");
  // The camera and the panel only slide once they are where the film left them.
  requestAnimationFrame(() => stage.classList.remove("is-filming"));
}
function drawClassLive() {
  classScreen().outerHTML = classLiveWindow();
  classScreen().focus({ preventScroll: true });
}

// Counts up to a number, fast then slower.
function countUp(place, value, lasts = 900) {
  const start = performance.now();
  place.dataset.counting = start;
  const tick = now => {
    if (place.dataset.counting !== String(start)) return;
    const part = Math.min((now - start) / lasts, 1);
    place.textContent = classDigits(Math.round(value * (1 - (1 - part) ** 3)));
    if (part < 1 && place.isConnected) requestAnimationFrame(tick);
  };
  tick(start);
}

// A step of the inspection, in the garage as it stands: the panel is written again, the garage goes to its part.
function showCheck(stage, step) {
  const { check, shown, isReport, isBye } = classStep(step);
  stage.classList.toggle("is-shown", shown);
  stage.classList.toggle("is-report", isReport);
  stage.classList.toggle("is-bye", isBye);
  stage.classList.toggle("is-first", step === CLASS_REPORT + 1);
  stage.dataset.key = isReport || isBye ? "" : check.key;
  if (isBye) { sayBye(stage, step === CLASS_REPORT + 1 ? CLASS_THANKS : CLASS_BYES[0]); return; }
  if (isReport) { stage.querySelector(".report").innerHTML = classReport(); return; }
  writeCheck(stage.querySelector(".check-panel"), step);
}
function moveClass(way) {
  const stage = classScreen().querySelector(".class-stage");
  if (classLive.film) { if (way > 0) classLive.film.skip(); return; }
  const place = classPlace();
  const step = place.step + way;
  if (step < 0 || step >= CLASS_STOPS) return;
  place.step = step;
  showCheck(stage, step);
}
document.addEventListener("click", event => {
  const screen = event.target.closest?.("#class-live");
  if (!screen) return;
  const action = event.target.closest("[data-class]")?.dataset.class;
  if (action === "choose") { classLive.filled = true; drawClassLive(); }
  if (action === "again") { classLive.places[chosen.numbers] = undefined; drawClassLive(); }
  if (action === "next") { moveClass(1); classScreen().focus({ preventScroll: true }); }
  // The head goes on, then says its other farewells, in turns.
  if (action === "bye") {
    if (classPlace().step < CLASS_STOPS - 1) moveClass(1);
    else sayBye(screen, CLASS_BYES[classLive.bye = ((classLive.bye ?? 0) + 1) % CLASS_BYES.length]);
    classScreen().focus({ preventScroll: true });
  }
  if (action === "levels") screen.querySelector(".class-levels").scrollIntoView({ block: "nearest", behavior: "smooth" });
});
// The keys of a slide show, once the window has the keyboard.
document.addEventListener("keydown", event => {
  if (document.activeElement?.id !== "class-live" || !classLive.filled) return;
  const way = { ArrowRight: 1, " ": 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key];
  if (!way) return;
  event.preventDefault();
  moveClass(way);
});
