// The page: the directions in the bar, the settings at the left, the maps at the right. The address
// keeps the direction, what was changed of it, the theme around the maps and the vision.

const DESKS = { day: "Day Desk", night: "Night Desk" };
const VISIONS = { normal: "Normal vision", protanopia: "Protanopia", deuteranopia: "Deuteranopia", tritanopia: "Tritanopia" };

const address = new URLSearchParams(location.search);
const choice = (name, options, fallback) => Object.hasOwn(options, address.get(name) ?? "") ? address.get(name) : fallback;
const state = {
  direction: choice("direction", DIRECTIONS, "kept"),
  desk: choice("desk", DESKS, "day"),
  vision: choice("vision", VISIONS, "normal"),
  // What was changed of each direction, kept when another one is looked at.
  changes: Object.fromEntries(Object.keys(DIRECTIONS).map(key => [key, {}])),
  comparing: false,
};
for (const [name, text] of address) {
  const value = Object.hasOwn(SETTINGS, name) ? readValue(name, text) : undefined;
  if (value !== undefined) state.changes[state.direction][name] = value;
}

const changes = () => state.changes[state.direction];
const tuned = () => ({ ...DIRECTIONS[state.direction].values, ...changes() });
// The tiles drawn: those of today while the button that compares is held.
const style = () => state.comparing ? TODAY : tuned();

function keepInAddress() {
  const kept = { direction: state.direction, ...changes() };
  if (state.desk !== "day") kept.desk = state.desk;
  if (state.vision !== "normal") kept.vision = state.vision;
  history.replaceState(null, "", `?${new URLSearchParams(kept)}${location.hash}`);
}

// A setting that changes nothing with the others as they are is dimmed.
const USED = {
  softReach: values => values.softShade > 0 || values.sunlight > 0,
  softness: values => values.softShade > 0 || values.sunlight > 0,
  sunWarmth: values => values.sunlight > 0,
  sunBeside: values => values.sunlight > 0,
  boardDark: values => values.thickness > 0,
  convex: values => values.shape !== "hedge",
  concave: values => values.shape === "mass",
  gap: values => values.shape === "blocks",
  front: values => values.height >= 8,
  patternStrength: values => values.pattern !== "plain",
  decorDensity: values => values.decor !== "none",
  ring: values => values.far !== "same",
  fade: values => values.far === "paler",
  centered: values => values.far === "gone",
  fineGridWalls: values => values.fineGrid > 0,
  slabGap: values => values.floorPattern === "slabs",
  slabRadius: values => values.floorPattern === "slabs",
  markInk: values => values.square !== "today",
  shadowStrength: values => values.shadow > 0,
};

function renderBar() {
  const button = (group, value, label, pressed) => `<button type="button" data-${group}="${value}" aria-pressed="${pressed}">${label}</button>`;
  const count = Object.keys(changes()).length;
  document.getElementById("bar").innerHTML = `
    <div class="group"><span>Direction</span>${Object.entries(DIRECTIONS).map(([key, { title }]) => button("direction", key, title, key === state.direction)).join("")}</div>
    <div class="group"><span>Around</span>${Object.entries(DESKS).map(([key, title]) => button("desk", key, title, key === state.desk)).join("")}</div>
    <div class="group"><select id="vision" aria-label="Vision">${Object.entries(VISIONS).map(([key, title]) => `<option value="${key}"${key === state.vision ? " selected" : ""}>${title}</option>`).join("")}</select></div>
    <div class="group">
      <button type="button" id="compare" title="Hold it, or hold the key T">Hold to see today</button>
      <button type="button" id="surprise" title="A mix of the directions, drawn by lot">Surprise me</button>
      <button type="button" id="restore"${count === 0 ? " disabled" : ""}>Undo my changes${count === 0 ? "" : ` (${count})`}</button>
    </div>`;
}

const shown = (setting, value) => `${value}${setting.unit ?? ""}`;

function renderControls() {
  const values = tuned();
  const open = new Map([...document.querySelectorAll("#controls details")].map(group => [group.dataset.group, group.open]));
  document.getElementById("controls").innerHTML = GROUPS.map(({ title, open: opened, settings }) => `
    <details data-group="${title}"${open.get(title) ?? opened ? " open" : ""}><summary>${title}</summary>${Object.entries(settings).map(([name, setting]) => {
      const value = values[name];
      const field = setting.options
        ? `<select data-setting="${name}">${Object.entries(setting.options).map(([key, label]) => `<option value="${key}"${key === value ? " selected" : ""}>${label}</option>`).join("")}</select>`
        : setting.toggle
          ? `<input type="checkbox" data-setting="${name}"${value ? " checked" : ""}>`
          : `<input type="range" data-setting="${name}" min="${setting.min}" max="${setting.max}" step="${setting.step}" value="${value}"><output>${shown(setting, value)}</output>`;
      return `<label class="setting" data-row="${name}"><span>${setting.label}</span>${field}</label>`;
    }).join("")}</details>`).join("");
  markControls();
}

// What was changed is in bold, what has no effect now is dimmed.
function markControls() {
  const values = tuned();
  for (const row of document.querySelectorAll("#controls .setting")) {
    const name = row.dataset.row;
    row.classList.toggle("is-changed", name in changes());
    row.classList.toggle("is-unused", USED[name] ? !USED[name](values) : false);
  }
}

// A map as small as the panel of the home screen draws it.
const homeSize = ({ rows }) => {
  const { columns, rows: lines } = groundOf(rows, style()).shown;
  return Math.floor(Math.min(296 / columns, 224 / lines, 32));
};

const slot = (title, content, attributes = "") => `<div class="page-slot"><span>${title}</span><div class="page-desk" ${attributes}>${content}</div></div>`;

function renderSheet() {
  document.getElementById("sheet").innerHTML = `
    <header class="page-header"><h1>Tiles workshop</h1><p>The settings kept so far, and nine directions for the floor, the walls and the goal marks of the map. Pick one, then tune it at the left: the address keeps everything.</p></header>
    <section class="page-section" id="section-1"><h2>1. To decide: the light on the maps without walls</h2><p>Nothing gives shade there, so the sun covered the whole floor. Three ways out, on two open maps and on one with walls. Click one to keep it on every map below.</p><div class="page-row" id="open-maps"></div></section>
    <section class="page-section" id="section-2"><h2>2. To decide: the light on the floor</h2><p>The floor reacts to the light: darker at the foot of the walls and past their shadows, lighter where the sun arrives. Click a dose to keep it on every map below, then tune it in <b>Light on the floor</b>, at the left.</p><div class="page-row" id="lights"></div></section>
    <section class="page-section" id="section-3"><h2>3. The directions side by side</h2><div class="page-row" id="gallery"></div></section>
    <section class="page-section" id="section-4"><h2>4. The playground</h2>
      <p class="page-keys"><kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> drive · <kbd>1</kbd> red · <kbd>2</kbd> yellow · <kbd>3</kbd> blue · <kbd>0</kbd> brush up · <kbd>Space</kbd> pick up or drop · <kbd>R</kbd> start again · <b id="brush"></b></p>
      <div class="page-desk" id="playground" tabindex="0" aria-label="Playground: drive the robot with the keys"></div></section>
    <section class="page-section" id="section-5"><h2>5. Levels, at the size of a window of 1600 × 900</h2><div class="page-row" id="levels"></div></section>
    <section class="page-section" id="section-6"><h2>6. The same, as small as on the home screen</h2><div class="page-row" id="home"></div></section>
    <section class="page-section" id="section-7"><h2>7. An idea for the player: the colors change along the chapters</h2><p>The shapes chosen above, in a pair of colors per part of the game: the learner sees how far they have come. The two colors of the settings aren't used here.</p><div class="page-row" id="journey"></div></section>
    <section class="page-section" id="section-8"><h2>8. What stands out on the floor</h2><p>The contrast with the floor, today's beside it. Past 3 a shape is easy to find for everyone.</p><div id="contrasts"></div></section>`;
  renderGallery();
  renderMaps();
}

function renderGallery() {
  document.getElementById("gallery").innerHTML = Object.entries(DIRECTIONS).map(([key, { title, text, values }]) => `
    <button type="button" class="gallery-card" data-direction="${key}" aria-pressed="${key === state.direction}">
      <span class="page-desk">${drawMap(mapOf(SAMPLE), { ...values, ...state.changes[key] }, 40)}</span><b>${title}</b><span>${text}</span></button>`).join("");
}

function renderPlayground() {
  document.getElementById("playground").innerHTML = drawMap(playground.map, style(), 64);
  document.getElementById("brush").textContent = playground.brush ? `Brush: ${playground.brush}` : "Brush up";
}

// The tiles chosen without the light, then with each dose of it.
function renderLights() {
  const none = { softShade: 0, footShade: 0, sunlight: 0, sweep: 0 };
  const now = style();
  const card = (key, title, values) => `
    <button type="button" class="gallery-card is-wide" data-dose="${key}" aria-pressed="${Object.entries(values).every(([name, value]) => now[name] === value)}">
      <span class="page-desk">${[[2, 48], [0, 40]].map(([level, size]) => drawMap(mapOf(LEVELS[level]), { ...now, ...values }, size)).join("")}</span><b>${title}</b></button>`;
  document.getElementById("lights").innerHTML = card("none", "Without", none) + Object.entries(DOSES).map(([key, { title, values }]) => card(key, title, values)).join("");
}

// The ways to light a map that has nothing to give shade. The dose is the one chosen, or the middle
// one until then.
const OPEN_MAPS = {
  warm: { title: "Before: a warm sun, everywhere", values: { sunWarmth: 8, sunBeside: false, border: 0 } },
  white: { title: "A white sun, everywhere", values: { sunWarmth: 0, sunBeside: false, border: 0 } },
  beside: { title: "Sun only beside the walls: an open floor keeps its color", values: { sunWarmth: 0, sunBeside: true, border: 0 } },
  border: { title: "A low border around every map, which gives shade too", values: { sunWarmth: 0, sunBeside: true, border: 7 } },
};
const withDose = values => isLit(values) ? values : { ...values, ...DOSES.faint.values };
function renderOpenMaps() {
  const now = style();
  document.getElementById("open-maps").innerHTML = Object.entries(OPEN_MAPS).map(([key, { title, values }]) => `
    <button type="button" class="gallery-card is-wide" data-open="${key}" aria-pressed="${isLit(now) && Object.entries(values).every(([name, value]) => now[name] === value)}">
      <span class="page-desk">${[[5, 40], [6, 40], [2, 36]].map(([level, size]) => drawMap(mapOf(LEVELS[level]), { ...withDose(now), ...values }, size)).join("")}</span><b>${title}</b></button>`).join("");
}

function renderMaps() {
  renderOpenMaps();
  renderLights();
  renderPlayground();
  document.getElementById("levels").innerHTML = LEVELS.map(level => slot(level.title, drawMap(mapOf(level), style(), level.size))).join("");
  document.getElementById("home").innerHTML = LEVELS.map(level => slot(`${level.title} · ${homeSize(level)} px`, drawMap(mapOf(level), style(), homeSize(level)))).join("");
  document.getElementById("journey").innerHTML = JOURNEY.map(({ level, chapters, wallColor, floorColor }) =>
    slot(chapters, drawMap(mapOf(LEVELS[level]), { ...style(), wallColor, floorColor }, 40))).join("");
  renderContrasts();
}

// The strongest shade of each thing against the floor: the line of a mark, or its fill without one.
function contrastsOf(values) {
  const { base } = FLOORS[values.floorColor];
  const mark = markColor(base);
  const { top } = WALLS[values.wallColor];
  const toPaint = color => values.toPaint === "today" ? mix(base, PAINTS[color], values.toPaintFill / 100)
    : mark === INK ? PAINT_OUTLINES[color] : mix(PAINTS[color], "#ffffff", 0.3);
  return {
    "Walls": top,
    "Square": values.square === "today" ? "#a9b3c0" : mix(base, mark, values.markInk / 100),
    ...Object.fromEntries(Object.keys(PAINTS).map(color => [`To paint in ${color}`, toPaint(color)])),
    ...Object.fromEntries(Object.entries(PAINTS).map(([color, shade]) => [`Paint, ${color}`, shade])),
  };
}

function renderContrasts() {
  const [now, before] = [style(), TODAY].map(values => Object.entries(contrastsOf(values)).map(([name, color]) => [name, color, contrast(color, FLOORS[values.floorColor].base)]));
  document.getElementById("contrasts").innerHTML = `<table class="page-table"><tbody>${now.map(([name, color, ratio], index) => `
    <tr><td><i style="background:${color}"></i>${name}</td><td class="${ratio >= 3 ? "is-clear" : ""}">${ratio.toFixed(1)}</td><td>today ${before[index][2].toFixed(1)}</td></tr>`).join("")}</tbody></table>`;
}

function applyAround() {
  document.documentElement.dataset.desk = state.desk;
  document.documentElement.dataset.vision = state.vision;
}

function pickDirection(direction) {
  state.direction = direction;
  refresh();
}

// Everything but the texts of the page.
function refresh() {
  keepInAddress();
  renderBar();
  renderControls();
  renderGallery();
  renderMaps();
}

let frame = 0;
function tune(name, value) {
  if (value === DIRECTIONS[state.direction].values[name]) delete changes()[name];
  else changes()[name] = value;
  keepInAddress();
  markControls();
  renderBar();
  // One drawing per frame at most while a slider moves.
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(renderMaps);
}

// Each group of settings taken from a direction drawn by lot, then the two colors, again until the
// walls stand out on the floor.
function surprise() {
  const pick = values => values[Math.floor(Math.random() * values.length)];
  const mixed = {};
  for (const { settings } of GROUPS) {
    const { values } = DIRECTIONS[pick(Object.keys(DIRECTIONS))];
    for (const name of Object.keys(settings)) mixed[name] = values[name];
  }
  do {
    mixed.wallColor = pick(Object.keys(WALLS));
    mixed.floorColor = pick(Object.keys(FLOORS));
  } while (contrast(WALLS[mixed.wallColor].top, FLOORS[mixed.floorColor].base) < 2);
  const own = DIRECTIONS[state.direction].values;
  state.changes[state.direction] = Object.fromEntries(Object.entries(mixed).filter(([name, value]) => value !== own[name]));
  refresh();
}

const compare = on => {
  if (state.comparing === on) return;
  state.comparing = on;
  document.documentElement.classList.toggle("is-comparing", on);
  renderMaps();
};

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.direction) pickDirection(button.dataset.direction);
  if (button.dataset.open) {
    const dose = isLit(tuned()) ? {} : DOSES.faint.values;
    for (const [name, value] of Object.entries({ ...dose, ...OPEN_MAPS[button.dataset.open].values })) tune(name, value);
    renderControls();
  }
  if (button.dataset.dose) {
    const values = DOSES[button.dataset.dose]?.values ?? { softShade: 0, footShade: 0, sunlight: 0, sweep: 0 };
    for (const [name, value] of Object.entries(values)) tune(name, value);
    renderControls();
  }
  if (button.dataset.desk) {
    state.desk = button.dataset.desk;
    applyAround();
    keepInAddress();
    renderBar();
  }
  if (button.id === "surprise") surprise();
  if (button.id === "restore") {
    state.changes[state.direction] = {};
    refresh();
  }
});
document.addEventListener("pointerdown", event => { if (event.target.id === "compare") compare(true); });
document.addEventListener("pointerup", () => compare(false));
document.addEventListener("pointercancel", () => compare(false));
document.addEventListener("keydown", event => {
  if (event.key.toLowerCase() === "t" && !event.ctrlKey && !event.metaKey) compare(true);
});
document.addEventListener("keyup", event => { if (event.key.toLowerCase() === "t") compare(false); });
window.addEventListener("blur", () => compare(false));

document.getElementById("controls").addEventListener("input", event => {
  const name = event.target.dataset.setting;
  if (!name) return;
  const setting = SETTINGS[name];
  const value = setting.toggle ? event.target.checked : setting.options ? event.target.value : Number(event.target.value);
  if (event.target.nextElementSibling) event.target.nextElementSibling.value = shown(setting, value);
  tune(name, value);
});
// The card of the direction follows once the slider is let go.
document.getElementById("controls").addEventListener("change", renderGallery);
document.getElementById("bar").addEventListener("change", event => {
  if (event.target.id !== "vision") return;
  state.vision = event.target.value;
  applyAround();
  keepInAddress();
});

document.getElementById("file-warning").hidden = location.protocol !== "file:";
applyAround();
renderBar();
renderControls();
renderSheet();
document.getElementById("playground").addEventListener("keydown", drive);
// The settings stay under the bar, on one line or two.
new ResizeObserver(([{ target }]) => document.documentElement.style.setProperty("--bar-height", `${target.offsetHeight}px`)).observe(document.getElementById("bar"));
