// The session journal (step 27k): its page, at /journal, and the mark that says on every screen that it runs.
// Its texts are written here in the two languages, for the owner to read them before the application.
const JOURNAL_SESSION = "a7f3c29e51b04d68";
const JOURNAL_FILE = `stepwise-${JOURNAL_SESSION.slice(0, 6)}.json`;
const JOURNAL_SAMPLE_EVENTS = 128;
const JOURNAL_LARGEST = 3000;

const JOURNAL_TEXTS = {
  en: {
    title: "Session journal",
    lead: "It writes down what happens in the game during a session, to find where Stepwise blocks beginners.",
    promise: "It tests the game, not you.",
    keeps: "What it keeps",
    kept: ["The levels opened and the levels done", "The programs you run: their errors, their steps, how they end", "The cells that the robot walks", "The hints and the manual, when you open them", "The time of each of these events"],
    never: "What it never keeps",
    neverKept: ["Your name", "Your code", "What your programs print", "Anything about your computer"],
    note: "Nothing is sent: the journal stays in this browser, and leaves it only in the file that you export.",
    start: "Start the journal",
    running: "The journal is running",
    since: count => `since 14:02 · ${count.toLocaleString("en")} events`,
    nothing: "nothing written down yet: open a level",
    full: "The journal is full",
    fullWarning: "It keeps everything up to now, and writes down no more: export it.",
    refused: "This browser cannot keep the journal: export it before you close or reload this page.",
    export: "Export the journal",
    clear: "Clear the journal…",
    levels: "All levels",
    file: "Its file:",
    question: "Clear the journal?",
    lostNothing: "It has written down nothing yet, and will only be turned off.",
    lost: count => `Its ${count.toLocaleString("en")} events will be erased, and the journal will be turned off. This cannot be undone. Export it first if you still need it.`,
    clearNow: "Clear the journal",
    cancel: "Cancel",
    mark: "Journal",
    markTip: "The session journal is running",
  },
  fr: {
    title: "Journal de séance",
    lead: "Il note ce qui se passe dans le jeu pendant une séance, pour trouver où Stepwise bloque les débutants.",
    promise: "C’est le jeu qu’on teste, pas toi.",
    keeps: "Ce qu’il garde",
    kept: ["Les niveaux ouverts et les niveaux réussis", "Les programmes que tu exécutes : leurs erreurs, leurs pas, leur fin", "Les cases parcourues par le robot", "Les indices et le manuel, quand tu les ouvres", "L’heure de chacun de ces événements"],
    never: "Ce qu’il ne garde jamais",
    neverKept: ["Ton nom", "Ton code", "Ce que tes programmes affichent", "Des informations sur ton ordinateur"],
    note: "Rien n’est envoyé : le journal reste dans ce navigateur, et n’en sort que dans le fichier que tu exportes.",
    start: "Démarrer le journal",
    running: "Le journal est en cours",
    since: count => `depuis 14:02 · ${count.toLocaleString("fr")} événements`,
    nothing: "rien de noté pour l’instant : ouvre un niveau",
    full: "Le journal est plein",
    fullWarning: "Il garde tout jusqu’ici, et ne note plus rien : exporte-le.",
    refused: "Ce navigateur ne peut pas garder le journal : exporte-le avant de fermer ou de recharger cette page.",
    export: "Exporter le journal",
    clear: "Effacer le journal…",
    levels: "Tous les niveaux",
    file: "Son fichier :",
    question: "Effacer le journal ?",
    lostNothing: "Il n’a encore rien noté : il s’arrêtera, sans rien perdre.",
    lost: count => `Ses ${count.toLocaleString("fr")} événements seront effacés, et le journal s’arrêtera. Impossible de revenir en arrière. Exporte-le d’abord si tu en as encore besoin.`,
    clearNow: "Effacer le journal",
    cancel: "Annuler",
    mark: "Journal",
    markTip: "Le journal de séance est en cours",
  },
};

// The mark, a link to the page of the journal, at the right end of the header of every screen, before
// what stands there already; in the manual, which has no header, beside the name. Three marks to
// compare (the tabs Mark of the journal, page.js), gray, so that it is there without calling for a look.
const JOURNAL_MARKS = {
  word: texts => `<i></i>${texts.mark}`,
  icon: () => ICONS.journal(17),
  dot: () => "<i></i>",
};
const appJournalMark = (language = "en", isOpen = false) => {
  const texts = JOURNAL_TEXTS[language];
  return `<button type="button" class="app-journal-mark is-${chosen.mark} ${isOpen ? "is-open" : ""}" title="${texts.markTip}" aria-label="${texts.markTip}">${JOURNAL_MARKS[chosen.mark](texts)}</button>`;
};

// `state` is "off", "running", "full" or "refused"; `events` the number of events; `clearing` opens the
// confirmation. The amber is on what to do next: start it, play while it is empty, then export it.
function journalWindow({ state = "off", events = JOURNAL_SAMPLE_EVENTS, language = "en", clearing = false, size = [1280, 720] } = {}) {
  const texts = JOURNAL_TEXTS[language];
  const runs = state !== "off";
  const count = state === "full" ? JOURNAL_LARGEST : events;
  const warning = { full: texts.fullWarning, refused: texts.refused }[state];
  const list = (title, items, icon) => `<div class="journal-list"><h2>${title}</h2><ul>${items.map(item => `<li>${icon}<span>${item}</span></li>`).join("")}</ul></div>`;
  const button = (action, text, isMain, isOff = false) => `<button type="button" class="${isMain ? "app-primary" : "app-chip"}" data-journal="${action}" ${isOff ? "disabled" : ""}>${text}</button>`;
  return `<div class="app-window journal-window" lang="${language}" data-state="${state}" data-events="${events}" data-language="${language}" style="width:${size[0]}px;height:${size[1]}px">
    <header class="app-header is-barless">
      <a class="app-back" title="${texts.levels}">${appWordmark(21)}</a>
      ${runs ? appJournalMark(language, true) : ""}
    </header>
    <div class="journal-page"><div class="journal-column">
      <h1>${texts.title}</h1>
      <p class="journal-lead">${texts.lead}<br><b>${texts.promise}</b></p>
      ${runs ? `<div class="journal-state">
        <p class="journal-status"><i></i><b>${state === "full" ? texts.full : texts.running}</b><span>${count === 0 ? texts.nothing : texts.since(count)}</span></p>
        ${warning ? `<p class="journal-warning" role="status">${warning}</p>` : ""}
        <div class="journal-buttons">${button("export", texts.export, count > 0, count === 0)}${button("levels", texts.levels, count === 0)}${button("clear", texts.clear, false)}</div>
        <p class="journal-file">${texts.file} <code>${JOURNAL_FILE}</code></p>
      </div>` : `<div class="journal-buttons">${button("start", texts.start, true)}</div>`}
      <div class="journal-lists">
        ${list(texts.keeps, texts.kept, ICONS.check(15))}
        ${list(texts.never, texts.neverKept, ICONS.close(15))}
      </div>
      <p class="journal-note">${texts.note}</p>
    </div></div>
    ${clearing ? appConfirm({ question: texts.question, lost: count === 0 ? texts.lostNothing : texts.lost(count), action: texts.clearNow, cancel: texts.cancel }) : ""}
  </div>`;
}

// The file that Export downloads here: the example of specs.md.
const journalSampleFile = () => JSON.stringify({
  format: 1,
  session: JOURNAL_SESSION,
  full: false,
  events: [
    { id: "5e0c1b7a", at: "2027-01-21T13:04:10.120Z", level: "first-steps", type: "level-opened" },
    { id: "c92f04d3", at: "2027-01-21T13:05:42.310Z", level: "first-steps", type: "program", map: 1, by: "run", startedAt: "2027-01-21T13:05:38.905Z", end: "error", errors: ["bump"], steps: 5, cells: 4 },
  ],
}, null, 2);
function downloadJournalSample() {
  const address = URL.createObjectURL(new Blob([journalSampleFile()], { type: "application/json" }));
  Object.assign(document.createElement("a"), { href: address, download: JOURNAL_FILE }).click();
  URL.revokeObjectURL(address);
}

// Every page of the journal is live: started, it has nothing yet; cleared, it is off again.
document.addEventListener("click", event => {
  const screen = event.target.closest?.(".journal-window");
  if (!screen) return;
  const { state, language } = screen.dataset;
  const size = [parseInt(screen.style.width, 10), parseInt(screen.style.height, 10)];
  const show = options => { screen.outerHTML = journalWindow({ state, language, size, events: Number(screen.dataset.events), ...options }); };
  const action = event.target.closest("[data-journal]")?.dataset.journal;
  if (action === "start") show({ state: "running", events: 0 });
  if (action === "export") downloadJournalSample();
  if (action === "clear") show({ clearing: true });
  if (event.target.closest(".app-confirm .app-primary")) show({ state: "off" });
  else if (event.target.closest(".app-confirm .app-chip") || event.target.matches(".app-veil")) show({});
});
