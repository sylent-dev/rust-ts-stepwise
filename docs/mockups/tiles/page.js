// The page: the settings at the left, the maps at the right. The address keeps what was changed of
// the look kept, the theme around the maps and the vision.

const DESKS = { day: "Day Desk", night: "Night Desk" };
const VISIONS = { normal: "Normal vision", protanopia: "Protanopia", deuteranopia: "Deuteranopia", tritanopia: "Tritanopia" };

const address = new URLSearchParams(location.search);
const choice = (name, options, fallback) => Object.hasOwn(options, address.get(name) ?? "") ? address.get(name) : fallback;
const state = {
  desk: choice("desk", DESKS, "day"),
  vision: choice("vision", VISIONS, "normal"),
  changes: {},
  comparing: false,
};
for (const [name, text] of address) {
  const value = Object.hasOwn(SETTINGS, name) ? readValue(name, text) : undefined;
  if (value !== undefined) state.changes[name] = value;
}

const tuned = () => ({ ...KEPT, ...state.changes });
// The tiles drawn: those of today while the button that compares is held.
const style = () => state.comparing ? TODAY : tuned();

function keepInAddress() {
  const kept = { ...state.changes };
  if (state.desk !== "day") kept.desk = state.desk;
  if (state.vision !== "normal") kept.vision = state.vision;
  const query = String(new URLSearchParams(kept));
  history.replaceState(null, "", `${location.pathname}${query && `?${query}`}${location.hash}`);
}

// A setting that changes nothing with the others as they are is dimmed.
const hasLine = values => values.goalLine !== "none";
const USED = { lineWidth: hasLine, lineContrast: hasLine, paintLine: hasLine, shadowStrength: values => values.shadow > 0 };

function renderBar() {
  const button = (group, value, label, pressed) => `<button type="button" data-${group}="${value}" aria-pressed="${pressed}">${label}</button>`;
  const count = Object.keys(state.changes).length;
  document.getElementById("bar").innerHTML = `
    <div class="group"><span>Around</span>${Object.entries(DESKS).map(([key, title]) => button("desk", key, title, key === state.desk)).join("")}</div>
    <div class="group"><select id="vision" aria-label="Vision">${Object.entries(VISIONS).map(([key, title]) => `<option value="${key}"${key === state.vision ? " selected" : ""}>${title}</option>`).join("")}</select></div>
    <div class="group">
      <button type="button" id="compare" title="Hold it, or hold the key T">Hold to see today</button>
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
    row.classList.toggle("is-changed", name in state.changes);
    row.classList.toggle("is-unused", USED[name] ? !USED[name](values) : false);
  }
}

// A map as small as the panel of the home screen draws it.
const homeSize = ({ rows }) => Math.floor(Math.min(296 / rows[0].length, 224 / rows.length, 32));

const slot = (title, content, attributes = "") => `<div class="page-slot"><span>${title}</span><div class="page-desk" ${attributes}>${content}</div></div>`;

function renderSheet() {
  document.getElementById("sheet").innerHTML = `
    <header class="page-header"><h1>Tiles workshop</h1><p>The floor and the walls the owner keeps, and what is still to decide. Tune it at the left: the address keeps everything.</p></header>
    <section class="page-section" id="section-1"><h2>1. To decide: the outline of the goals</h2><p>Each one on a map to start and on the same map halfway. Click one to keep it on every map below, then tune it in <b>Goals</b>, at the left.</p><div class="page-row" id="outlines"></div></section>
    <section class="page-section" id="section-2"><h2>2. The playground</h2>
      <p class="page-keys"><kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> drive · <kbd>1</kbd> red · <kbd>2</kbd> yellow · <kbd>3</kbd> blue · <kbd>0</kbd> brush up · <kbd>Space</kbd> pick up or drop · <kbd>R</kbd> start again · <b id="brush"></b></p>
      <div class="page-desk" id="playground" tabindex="0" aria-label="Playground: drive the robot with the keys"></div></section>
    <section class="page-section" id="section-3"><h2>3. Levels, at the size of a window of 1600 × 900</h2><div class="page-row" id="levels"></div></section>
    <section class="page-section" id="section-4"><h2>4. The same, as small as on the home screen</h2><div class="page-row" id="home"></div></section>
    <section class="page-section" id="section-5"><h2>5. What stands out on the floor</h2><p>The contrast with the floor, today's beside it. Past 3 a shape is easy to find for everyone.</p><div id="contrasts"></div></section>`;
  renderMaps();
}

function renderOutlines() {
  const now = style();
  document.getElementById("outlines").innerHTML = Object.entries(OUTLINES).map(([key, { title, text, values }]) => `
    <button type="button" class="outline-card" data-outline="${key}" aria-pressed="${Object.entries(values).every(([name, value]) => now[name] === value)}">
      <span class="page-desk">${[PLAYGROUND, HALFWAY].map(map => drawMap(mapOf(map), { ...now, ...values }, 44)).join("")}</span><b>${title}</b><span>${text}</span></button>`).join("");
}

function renderPlayground() {
  document.getElementById("playground").innerHTML = drawMap(playground.map, style(), 64);
  document.getElementById("brush").textContent = playground.brush ? `Brush: ${playground.brush}` : "Brush up";
}

function renderMaps() {
  renderOutlines();
  renderPlayground();
  document.getElementById("levels").innerHTML = LEVELS.map(level => slot(level.title, drawMap(mapOf(level), style(), level.size))).join("");
  document.getElementById("home").innerHTML = LEVELS.map(level => slot(`${level.title} · ${homeSize(level)} px`, drawMap(mapOf(level), style(), homeSize(level)))).join("");
  renderContrasts();
}

// The strongest shade of each thing against the floor: the line of a mark, or its fill without one.
function contrastsOf(values) {
  const { base } = FLOORS[values.floorColor];
  const isOutlined = hasLine(values);
  const shades = (label, shade) => Object.fromEntries(Object.entries(PAINTS).map(([name, color]) => [`${label} ${name}`, shade(color)]));
  return {
    "Walls": WALLS[values.wallColor].top,
    "Square and slot": isOutlined ? lineColor(PLACE.stroke, values) : PLACE.stroke,
    ...shades("To paint in", color => isOutlined ? lineColor(color, values) : mix(base, color, values.toPaintFill / 100)),
    ...shades("Paint,", color => isOutlined && values.paintLine ? lineColor(color, values) : color),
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

// Everything but the texts of the page.
function refresh() {
  keepInAddress();
  renderBar();
  renderControls();
  renderMaps();
}

let frame = 0;
function tune(name, value) {
  if (value === KEPT[name]) delete state.changes[name];
  else state.changes[name] = value;
  keepInAddress();
  markControls();
  renderBar();
  // One drawing per frame at most while a slider moves.
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(renderMaps);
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
  if (button.dataset.outline) {
    for (const [name, value] of Object.entries(OUTLINES[button.dataset.outline].values)) tune(name, value);
    renderControls();
  }
  if (button.dataset.desk) {
    state.desk = button.dataset.desk;
    applyAround();
    keepInAddress();
    renderBar();
  }
  if (button.id === "restore") {
    state.changes = {};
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
