// The live window of the numbers of the class: each garage keeps the point where it was left when a tab of the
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
  if (!stage) return;
  const place = classPlace();
  showCheck(stage, place.step);
  if (place.isSeen || classStill()) return;
  stage.closest(".class-window").classList.add("is-playing");
  const film = playFilm(stage, CLASS_LOOKS[chosen.numbers].film);
  classLive.film = film;
  if (!await film.ended || classLive.film !== film) return;
  place.isSeen = true;
  film.leave();
  classLive.film = undefined;
  stage.closest(".class-window").classList.remove("is-playing");
}
function drawClassLive() {
  classScreen().outerHTML = classLiveWindow();
  classScreen().focus({ preventScroll: true });
}

// Counts up to a number, fast then slower.
function countUp(place, value, lasts = 900) {
  const start = performance.now();
  const tick = now => {
    const part = Math.min((now - start) / lasts, 1);
    place.textContent = classDigits(Math.round(value * (1 - (1 - part) ** 3)));
    if (part < 1 && place.isConnected) requestAnimationFrame(tick);
  };
  tick(start);
}

// A step of the inspection, in the garage as it stands: the panel is written again, the garage goes to its part.
function showCheck(stage, step) {
  const look = CLASS_LOOKS[chosen.numbers];
  const { check, shown, isReport } = classStep(step);
  stage.classList.toggle("is-shown", shown);
  stage.classList.toggle("is-report", isReport);
  stage.dataset.key = isReport ? "" : check.key;
  if (isReport) { stage.querySelector(".report").innerHTML = classReport(); return; }
  const panel = stage.querySelector(".check-panel");
  panel.innerHTML = checkPanel(step, look.figures);
  panel.dataset.key = check.key;
  look.show?.(stage, check.key, step);
  if (shown && !classStill()) stage.querySelectorAll(`[data-count="${check.value}"]`).forEach(place => { if (!place.firstElementChild) countUp(place, check.value); });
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
