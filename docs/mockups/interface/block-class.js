// The numbers of the class (step 27k4): the page /journal/class, which adds up the files of the session journals of a
// class. Here, its class, made up, its nine numbers, and what its blocks share: the files (block-park-start.js), the
// film (block-park-film.js and its scene), the card of a number (block-park-card.js), the report, the last words of the
// robot, then the levels for the teacher (block-park-levels.js). The texts are in French, the language of the class,
// until the page is coded.

// A class of 20 learners after one hour and three quarters, and how many levels fewer than three of them opened.
const CLASS_SAMPLE = { journals: 20, fewLevels: 3 };
// The points of the technical inspection of the robot, in their order, each on the part of the vehicle that its number
// wears out: the part, the number, then what it counts, or the `name` that it is about.
const CLASS_CHECKS = [
  { part: "Moteur", value: 912, label: "programmes lancés" },
  { part: "Boîte de vitesses", value: 41370, label: "instructions exécutées" },
  { part: "Chenilles", value: 12860, label: "cases parcourues" },
  { part: "Phares", value: 64, label: "indices demandés" },
  { part: "Carnet d’entretien", value: 138, label: "coups d’œil au manuel" },
  { part: "Freins", value: 96, label: "arrêts avant la fin" },
  { part: "Pare-chocs", value: 214, label: "murs touchés" },
  { part: "Niveau le plus coriace", value: 118, name: "Chasse aux bugs" },
  { part: "Panne la plus fréquente", value: 87, name: "NameError" },
];
// Two steps for a point, before and after its button, then the report.
const CLASS_REPORT = CLASS_CHECKS.length * 2;
const classStep = step => ({ check: CLASS_CHECKS[Math.floor(step / 2)], shown: step % 2 === 1 });

const classDigits = value => value.toLocaleString("fr");
// The no-break space of French before a double sign.
const inFrench = text => text.replace(/ ([:?!])/g, "\u00a0$1");
const classStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Counts up to a number, fast then slower.
function countUp(place, value, lasts) {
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
