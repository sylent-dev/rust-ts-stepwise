// The workshop of the music (step 28a): a card per variant of each track, and one editor of Strudel
// for the page, so that a single variant plays at a time. A click on a card loads its code into the
// editor, plays it, and makes it the choice of its track, kept in the address (?theme=…&calm=…).
// The code changed in the editor stays in this browser (localStorage), a mark on its card, until
// Restore brings back the variant as written.

// Each track shows its variants by group, in this order: what is still open first. `fallback` is the
// choice when the address names none: the one already chosen, or the first to hear.
const TRACKS = {
  theme: {
    title: "Theme", where: "the title screen and the home screen, in a loop", variants: THEME_VARIANTS, fallback: "h1-long",
    groups: { chosen: "Chosen on 2026-12-17" },
  },
  calm: {
    title: "Calm", where: "the level screen and the sandbox, while the learner thinks", variants: CALM_VARIANTS, fallback: "b1-long",
    groups: { chosen: "Chosen on 2026-12-17" },
  },
};

// The length of a track, in bars: every one lasts as many (see export-tracks.mjs).
const BARS = 64;

const params = new URLSearchParams(location.search);
const variantOf = (track, id) => TRACKS[track].variants.find(variant => variant.id === id);
const chosen = Object.fromEntries(Object.entries(TRACKS).map(([key, track]) =>
  [key, variantOf(key, params.get(key)) ? params.get(key) : track.fallback]));
// The variant in the editor: the choice of the track named by the address.
const loadedTrack = params.get("track") in TRACKS ? params.get("track") : "theme";
const loaded = { track: loadedTrack, id: chosen[loadedTrack] };
const keepInAddress = () => history.replaceState(null, "", "?" + new URLSearchParams({ ...chosen, track: loaded.track }) + location.hash);

const storageKey = (track, id) => `stepwise-music:${track}:${id}`;
const savedCode = (track, id) => localStorage.getItem(storageKey(track, id));
const codeOf = (track, id) => savedCode(track, id) ?? variantOf(track, id).code;

// One editor for the page. Its code is set before it joins the page, which it reads at once.
const repl = document.createElement("strudel-editor");
repl.setAttribute("code", codeOf(loaded.track, loaded.id));
document.getElementById("editor").append(repl);
// The text of the code at the size of the page, its long lines wrapped rather than cut.
repl.editor.setFontSize(14);
repl.editor.setLineWrappingEnabled(true);
const editorCode = () => repl.editor.editor.state.doc.toString();

// VCSL from jsDelivr, both at a fixed commit: GitHub sends each file of VCSL with a
// Content-Disposition that holds its path, and Chromium refuses the 22 sounds whose path has a comma
// (snares, pianos, kalimbas, shakers), reading it as two headers. The same files under the same
// names, registered over the default ones once the editor has loaded its banks.
const VCSL_MAP = "https://cdn.jsdelivr.net/gh/felixroos/dough-samples@9eacfc86ec4393e68a463ff52b01c19cfaa77f38/vcsl.json";
const VCSL_BASE = "https://cdn.jsdelivr.net/gh/sgossner/VCSL@c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/";
const ready = repl.editor.prebaked
  .then(() => fetch(VCSL_MAP))
  .then(response => response.json())
  .then(map => samples({ ...map, _base: VCSL_BASE }));
window.workshopReady = ready;
const isPlaying = () => Boolean(repl.editor?.repl?.scheduler?.started);

// Plays the code of the editor from its first bar, or from the bar where a part starts. The player
// of Strudel always starts at 0 and can't be moved: the music is brought forward instead.
let startBar = 0;
async function playFrom(bar) {
  await ready;
  stopLevel();
  repl.editor.stop();
  startBar = bar;
  if (bar === 0) return repl.editor.evaluate();
  const pattern = await repl.editor.repl.evaluate(editorCode(), false);
  if (pattern) await repl.editor.repl.scheduler.setPattern(pattern.early(bar), true);
}

// Where the music is, in a version that has parts: its bar (a cycle of Strudel), its time, its part.
function showPosition() {
  const { parts } = variantOf(loaded.track, loaded.id);
  const position = document.getElementById("position");
  position.hidden = !parts;
  if (!parts) return;
  const { scheduler } = repl.editor.repl;
  const bar = isPlaying() ? (Math.max(0, scheduler.now()) + startBar) % BARS : 0;
  const current = parts.findLastIndex(([start]) => start <= bar);
  const seconds = Math.floor(bar / scheduler.cps);
  position.querySelector("p").textContent = isPlaying()
    ? `Bar ${Math.floor(bar) + 1} of ${BARS} · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")} · ${parts[current][1]}`
    : `${BARS} bars: a click on a part plays from there`;
  [...position.querySelectorAll("button")].forEach((button, index) => button.classList.toggle("is-current", isPlaying() && index === current));
}
function drawParts() {
  const parts = variantOf(loaded.track, loaded.id).parts ?? [];
  document.querySelector("#position div").innerHTML = parts.map(([bar, name]) => `<button type="button" data-bar="${bar}">${name}</button>`).join("");
  showPosition();
}

// Keeps the code of the editor for its variant, or forgets it once it is the variant as written.
function keepEdits() {
  const code = editorCode();
  if (code === variantOf(loaded.track, loaded.id).code) localStorage.removeItem(storageKey(loaded.track, loaded.id));
  else localStorage.setItem(storageKey(loaded.track, loaded.id), code);
}

function card(track, variant) {
  const isLoaded = loaded.track === track && loaded.id === variant.id;
  return `<button type="button" class="music-card${isLoaded ? " is-loaded" : ""}" data-track="${track}" data-id="${variant.id}" aria-pressed="${chosen[track] === variant.id}">
    <b>${variant.id.toUpperCase()}. ${variant.title}</b><small>${variant.tempo}</small><span>${variant.text}</span><i class="music-state"></i></button>`;
}

// What changes while the page stays: the variant that plays, the ones changed, the player. The cards
// themselves are never drawn again here, so that a click is never lost under a card redrawn.
function showState() {
  for (const button of document.querySelectorAll(".music-card")) {
    const { track, id } = button.dataset;
    const isLoaded = loaded.track === track && loaded.id === id;
    button.classList.toggle("is-loaded", isLoaded);
    button.setAttribute("aria-pressed", chosen[track] === id);
    button.querySelector(".music-state").textContent = [isLoaded && isPlaying() ? "▶ playing" : "", savedCode(track, id) !== null ? "changed" : ""].filter(Boolean).join(" · ");
  }
  const variant = variantOf(loaded.track, loaded.id);
  const edited = savedCode(loaded.track, loaded.id) !== null;
  document.getElementById("player-head").innerHTML = `<p class="music-meta">${TRACKS[loaded.track].title} · ${TRACKS[loaded.track].groups[variant.group]} · ${variant.tempo}</p>
    <h2>${variant.id.toUpperCase()}. ${variant.title}${edited ? ' <span class="is-edited">· changed</span>' : ""}</h2><p>${variant.text}</p>`;
  document.getElementById("play").textContent = isPlaying() ? "■ Stop" : "▶ Play";
  document.getElementById("restore").disabled = !edited;
}

function render() {
  const sheet = document.getElementById("sheet");
  sheet.innerHTML = `
    <header class="page-header"><h1>Music workshop</h1><p>Click a card to hear it: it becomes the choice of its track, kept in the address. Its code opens on the right: change it and press Ctrl+Enter to hear the change at once, Ctrl+. to stop. A change stays in this browser, marked on its card; Copy puts the code in the clipboard to send it, Restore brings back the variant as written. Every variant plays at about the same loudness, so that a louder one doesn't win only for that.</p></header>
    ${Object.entries(TRACKS).map(([track, { title, where, variants, groups }], index) => `<section class="page-section" id="section-${index + 1}">
      <h2>${index + 1}. ${title}: ${where}</h2>
      ${Object.entries(groups).map(([group, label]) => `<h3>${label}</h3>
        <div class="music-row">${variants.filter(variant => variant.group === group).map(variant => card(track, variant)).join("")}</div>`).join("")}
    </section>`).join("")}
    ${levelSection(Object.keys(TRACKS).length + 1)}`;
  drawParts();
  showState();
}

document.getElementById("sheet").addEventListener("click", event => {
  const button = event.target.closest(".music-card");
  if (!button) return;
  keepEdits();
  const { track, id } = button.dataset;
  chosen[track] = id;
  Object.assign(loaded, { track, id });
  keepInAddress();
  repl.editor.setCode(codeOf(track, id));
  drawParts();
  playFrom(0);
  showState();
});
document.getElementById("position").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (button) playFrom(Number(button.dataset.bar));
});
document.getElementById("play").addEventListener("click", () => {
  if (isPlaying()) repl.editor.stop();
  else playFrom(0);
});
document.getElementById("restore").addEventListener("click", () => {
  localStorage.removeItem(storageKey(loaded.track, loaded.id));
  repl.editor.setCode(variantOf(loaded.track, loaded.id).code);
  if (isPlaying()) playFrom(0);
  showState();
});
document.getElementById("copy").addEventListener("click", event => {
  navigator.clipboard.writeText(editorCode()).then(() => {
    event.target.textContent = "Copied";
    setTimeout(() => { event.target.textContent = "Copy"; }, 1200);
  });
});
// A change typed in the editor is kept at once; the editor tells when it starts or stops.
document.getElementById("editor").addEventListener("keyup", () => { keepEdits(); showState(); });
repl.addEventListener("update", showState);
// Ctrl+Enter gives the player the code as written: it goes on from its own bar, no longer moved.
document.getElementById("editor").addEventListener("keydown", event => { if (event.ctrlKey && event.key === "Enter") startBar = 0; }, true);
setInterval(showPosition, 250);

document.getElementById("file-warning").hidden = location.protocol !== "file:";
render();
