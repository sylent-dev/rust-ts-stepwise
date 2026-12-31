// The live window of the numbers of the class: each way to project them goes on from where it was left when
// a tab of the page changes.
const classLive = { filled: false, places: {} };
const classPlace = () => classLive.places[chosen.numbers] ??= { at: 0, shown: false };
const classLiveWindow = () => {
  // What moves by a script starts once the window is in the page.
  setTimeout(() => classLive.filled && CLASS_LOOKS[chosen.numbers].play?.(document.getElementById("class-live"), classPlace()));
  return classWindow({ filled: classLive.filled, look: chosen.numbers, ...classPlace(), id: "class-live" });
};
function drawClassLive() {
  const screen = document.getElementById("class-live");
  const scrolled = screen.querySelector(".class-page").scrollTop;
  screen.outerHTML = classLiveWindow();
  const next = document.getElementById("class-live");
  next.querySelector(".class-page").scrollTop = scrolled;
  next.focus({ preventScroll: true });
}
// Forward: the answer, then the next question, as far as the last one; back the same way.
function moveClass(way) {
  const place = classPlace();
  const { stops } = CLASS_LOOKS[chosen.numbers];
  if (!stops) return;
  const next = place.at * 2 + Number(place.shown) + way;
  if (next < 0 || next >= stops) return;
  Object.assign(place, { at: Math.floor(next / 2), shown: next % 2 === 1 });
  drawClassLive();
}
document.addEventListener("click", event => {
  const screen = event.target.closest?.("#class-live");
  if (!screen) return;
  const action = event.target.closest("[data-class]")?.dataset.class;
  if (action === "choose") { classLive.filled = true; drawClassLive(); }
  if (action === "again") { classLive.places[chosen.numbers] = undefined; drawClassLive(); }
  if (action === "next") moveClass(1);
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

const classStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Counts up to a number, fast then slower.
function countUp(place, value, duration = 1100) {
  if (classStill()) return;
  const start = performance.now();
  const tick = now => {
    const part = Math.min((now - start) / duration, 1);
    place.textContent = classDigits(Math.round(value * (1 - (1 - part) ** 3)));
    if (part < 1 && place.isConnected) requestAnimationFrame(tick);
  };
  tick(start);
}
