// The manual: its page (the sections on the left with the parts of the open one, the content), its search,
// and its drawer over the level screen. Every window is live: the search filters as one types, the
// arrows and Enter move in its results, the parts follow the scroll, each example plays on its map.

// Cells of 48 pixels, as on the level screen: the 5 × 3 map is as high as 6 lines of code, centered beside
// a longer code.
const MANUAL_CELL = 48;
const MANUAL_CATEGORIES = MANUAL_COMMANDS.map(({ category }) => category);
const MANUAL_DIRECTIONS = ["north", "east", "south", "west"];
const MANUAL_STEPS = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };

// The states of the map along an example: the start, then one per step of its trace.
function manualFrames({ map, trace }) {
  const rows = map.rows.map(row => [...row]);
  let links = [...(map.links ?? [])];
  let [x, y, facing] = map.robot;
  const items = new Set(map.items ?? []);
  let [brush, eraser, carrying] = [null, false, false];
  const out = [];
  const paint = () => {
    if (brush) rows[y][x] = brush;
    if (eraser) { rows[y][x] = "."; links = links.filter(link => !link.split(" ").includes(`${x},${y}`)); }
  };
  const frame = (line, pincer = false, failed = false) => ({ line, pincer, failed, rows: rows.map(row => row.join("")), links: [...links], robot: [x, y, facing], items: [...items], carrying, out: [...out] });
  const frames = [frame(null)];
  for (const [line, action] of trace) {
    // Only the first colon separates the action from its value: a printed text may hold others.
    const [verb, value] = (action ?? "").split(/:(.*)/);
    if (verb === "forward") {
      const from = `${x},${y}`;
      x += MANUAL_STEPS[facing][0];
      y += MANUAL_STEPS[facing][1];
      if (brush) links.push(`${from} ${x},${y}`);
      paint();
    }
    if (verb === "left" || verb === "right") facing = MANUAL_DIRECTIONS[(MANUAL_DIRECTIONS.indexOf(facing) + (verb === "left" ? 3 : 1)) % 4];
    if (verb === "paint") { [brush, eraser] = [value, false]; paint(); }
    if (verb === "stop") brush = null;
    if (verb === "erase") { [brush, eraser] = [null, true]; paint(); }
    if (verb === "unerase") eraser = false;
    if (verb === "pick") { items.delete(`${x},${y}`); carrying = true; }
    if (verb === "drop") { items.add(`${x},${y}`); carrying = false; }
    if (verb === "print") out.push(value);
    // "fail": the program stops on an error at this line, the robot where it stands.
    frames.push(frame(line, verb === "pick" || verb === "drop", verb === "fail"));
  }
  return frames;
}

const MANUAL_ENTRIES = Object.fromEntries([...MANUAL_COMMANDS.flatMap(({ entries }) => entries), ...MANUAL_TALL_EXAMPLES, MANUAL_AND_EXAMPLE].map(entry => [entry.id, entry]));
const MANUAL_FRAMES = Object.fromEntries(Object.values(MANUAL_ENTRIES).map(entry => [entry.id, manualFrames(entry)]));
// The examples of the other sections, which their scripts add.
const manualRegister = (...entries) => {
  for (const entry of entries) {
    MANUAL_ENTRIES[entry.id] = entry;
    if (entry.map) MANUAL_FRAMES[entry.id] = manualFrames(entry);
  }
};

function manualMap(entry, frame) {
  const extras = {};
  const add = (cell, mark) => { extras[cell] = { ...extras[cell], ...mark }; };
  for (const cell of entry.map.slots ?? []) add(cell, { goalItem: true });
  for (const cell of frame.items) add(cell, { item: true });
  const [x, y, facing] = frame.robot;
  add(`${x},${y}`, { robot: facing, carrying: frame.carrying, pincer: frame.pincer });
  return appMap(frame.rows, extras, MANUAL_CELL, frame.links);
}

// The numbers of the lines, in an example with an error alone, so that the line that its console names
// shows beside its code; the others have none (chosen by the owner on 2026-12-09, over no numbers at all
// and numbers in every example).
const manualNumbered = entry => Boolean(entry.error);

// The error of an example as the console of the level screen lists it: its line, what happened in
// this program in bold, the rule under it. Not a button: nothing to put the cursor on.
const manualError = error => `<div class="manual-error"><span class="manual-error-line">Ln ${error.line + 1}</span><span>${appErrorSentences(error.title, error.rule, error.family)}</span></div>`;

// A line of an example: its number when the tab asks for it, the cross of an error while running in
// its margin, the wave under an error found before running.
function manualLine(entry, line, index, frame) {
  const error = entry.error?.line === index ? entry.error : null;
  const failed = Boolean(error && frame.failed);
  const number = manualNumbered(entry) ? `<span class="manual-number">${index + 1}</span>` : "";
  const cross = number && entry.error?.when === "run" ? `<span class="manual-cross">${failed ? ICONS.close(11) : ""}</span>` : "";
  const wave = error?.when === "checks" ? `<span class="manual-wave" style="--at:${error.col - 1};--length:${error.length}"></span>` : "";
  return `<span class="manual-line ${frame.line === index && !frame.failed ? "is-on" : ""} ${failed ? "is-error" : ""}">${number}${cross}<span class="manual-words">${highlightCode(line) || " "}${wave}</span></span>`;
}

// An example: its code, to type again rather than copy, the small map where it plays, filling the rest
// of the example, and the console, named as on the level screen, when it prints. An example with an
// error has the console across its whole width, under its code and its map (chosen by the owner on
// 2026-12-09): one that the checks refuse has no map and no ▶, since nothing moves, and its console
// shows its error at once; one that stops on an error plays until it, its console empty until then,
// with the room of the error.
function manualExample(entry, step = 0) {
  const frame = entry.map ? MANUAL_FRAMES[entry.id][step] : { line: null, failed: false, out: [] };
  const prints = entry.lines.some(line => line.trim().startsWith("print"));
  const refused = entry.error?.when === "checks";
  const kind = entry.error ? `has-error ${refused ? "is-refused" : ""}` : prints ? "has-console" : "";
  const controls = refused ? "" : `<button type="button" class="manual-run" title="Run the example" aria-label="Run the example">${ICONS.play(14)}</button><button type="button" class="manual-stop" title="Stop and put the map back" aria-label="Stop">${ICONS.stop(14)}</button>`;
  const console = entry.error
    ? `<div class="manual-console is-wide"><b>Console</b><div class="manual-error-room">${refused ? "" : `<div class="manual-room">${manualError(entry.error)}</div>`}<div class="manual-out">${refused || frame.failed ? manualError(entry.error) : ""}</div></div></div>`
    : prints ? `<div class="manual-console"><b>Console</b><div class="manual-out">${frame.out.join("<br>")}</div></div>` : "";
  return `<div class="manual-example ${kind}" data-example="${entry.id}" data-frame="${step}">
    <div class="manual-code"><pre>${entry.lines.map((line, index) => manualLine(entry, line, index, frame)).join("")}</pre>${controls}</div>
    ${refused ? "" : `<div class="manual-map">${manualMap(entry, frame)}</div>`}
    ${console}
  </div>`;
}

const manualEntry = entry => `<section class="manual-entry" data-entry="${entry.id}">
  <h3 class="manual-sign">${entry.names.map(name => `<code>${name}</code>`).join("")}</h3>
  <div class="manual-about">
    <p>${entry.text}</p>
    ${manualExample(entry)}
  </div>
</section>`;

const manualCategory = ({ category, text, entries }) => `<h2 data-anchor="${category}">${category}</h2>${text ? `<p>${text}</p>` : ""}${entries.map(manualEntry).join("")}`;

const MANUAL_LEAD = "The commands are the functions that Stepwise gives: they move the robot, paint, carry an item, look around the robot and write in the console. A command is always written with its parentheses, even without a value: <code>forward()</code>.";

// The search field: a flat field, as the one of the codes; × clears it.
const manualSearch = query => `<label class="manual-search"><span class="manual-search-icon">${ICONS.search(15)}</span><input type="text" placeholder="Search the manual" value="${query}" spellcheck="false" autocomplete="off"><button type="button" class="manual-clear" title="Clear the search (Esc)" ${query ? "" : "hidden"}>${ICONS.close(13)}</button></label>`;

// A name as the search compares it: in lowercase, an underscore read as a space, so that `turn left`
// finds turn_left(); the same length as the name, so that the letters found mark it in place.
const manualFold = text => text.toLowerCase().replaceAll("_", " ");

// A name of the index, its words of code (between backticks) in the font of the code, and the letters
// found on an amber background: one mark around them, across words and code, so that two marks side by
// side never darken where their edges meet.
function manualName(name, words = "") {
  const at = words ? manualFold(name.replaceAll("`", "")).indexOf(words) : -1;
  const draw = (from, to) => {
    let offset = 0;
    return name.split("`").map((piece, index) => {
      const start = offset;
      offset += piece.length;
      const text = piece.slice(Math.max(from, start) - start, Math.max(to - start, 0));
      return text && index % 2 ? `<code>${text}</code>` : text;
    }).join("");
  };
  return at < 0 ? draw(0, Infinity) : `${draw(0, at)}<mark>${draw(at, at + words.length)}</mark>${draw(at + words.length, Infinity)}`;
}

// Whether a name is a word of code alone, drawn in the font of the code.
const manualIsCode = name => /^`[^`]*`$/.test(name);

// The results of a search: the sections, parts and entries whose name holds what is typed, in the order
// of the manual, each under its place: the manual for a section, its section for a part, its section and
// its part for an entry (chosen by the owner on 2026-12-10, over the results drawn as the list of the
// sections, easier to read and to move in).
function manualResults(query, picked = 0) {
  const words = manualFold(query.trim());
  const found = MANUAL_INDEX.filter(item => manualFold(item.name.replaceAll("`", "")).includes(words));
  if (!found.length) return `<div class="manual-none"><img src="world-elements/daylight/logo-disappointed.svg" height="52" alt=""><p>Nothing in the manual for “${query.trim()}”.</p><span>Try the name of a command, such as <code>forward</code>, or a word such as <i>loop</i>.</span></div>`;
  const placeOf = item => [["Manual"], [item.section], [item.section, item.part]][item.depth];
  const places = [...new Set(found.map(item => placeOf(item).join(" › ")))];
  let index = -1;
  return `<div class="manual-count">${found.length} ${found.length === 1 ? "result" : "results"}</div>${places.map(place => {
    const here = found.filter(item => placeOf(item).join(" › ") === place);
    return `<div class="manual-place">${placeOf(here[0]).map(name => manualName(name)).join("<i> › </i>")}</div>${here.map(item => {
      index += 1;
      return `<a class="manual-result ${manualIsCode(item.name) ? "is-code" : ""} ${index === picked ? "is-chosen" : ""}" ${item.target ? `data-target="${item.target}"` : ""}>${manualName(item.name, words)}</a>`;
    }).join("")}`;
  }).join("")}`;
}

// The sections drawn in a window, by their number: the parts of each, the first one marked at first, and
// its text. 2. Commands is drawn here; the scripts of the other sections add theirs.
const MANUAL_PAGES = {
  2: { anchors: MANUAL_CATEGORIES, article: () => `<h1>2. ${MANUAL_SECTIONS[1]}</h1><p class="manual-lead">${MANUAL_LEAD}</p>${MANUAL_COMMANDS.map(manualCategory).join("")}` },
};

// The list on the left: the ten sections, the open one with its parts, or the results of a search. The
// parts are the one list of the page: On this page, on the right, listed the same (removed by the owner
// on 2026-12-10).
const manualList = (query, here, chosen, open = 2) => query.trim() ? manualResults(query, chosen) : `<nav class="manual-sections">${MANUAL_SECTIONS.map((title, index) => index === open - 1
  ? `<a class="manual-section is-open">${index + 1}. ${title}</a><div class="manual-categories">${MANUAL_PAGES[open].anchors.map(anchor => `<a class="manual-category ${anchor === here ? "is-here" : ""}" data-anchor="${anchor}">${anchor}</a>`).join("")}</div>`
  : `<a class="manual-section">${index + 1}. ${title}</a>`).join("")}</nav>`;

// The page of the manual, without a header: the column of the sections runs from top to bottom with
// the name at its top, the content up to the top of the window and to its right edge, where its scroll
// bar stands, the way back at the bottom of the column. `back` is the level it was opened from, in a tab of its own; null when it was opened from the
// home screen, in the same tab: the button then leads to it, named as the menu Level › All levels, and
// so does the logo.
// `query` is a search typed, `result` its result chosen with the arrows.
// `open` is the number of the section shown, one of MANUAL_PAGES.
function manualWindow({ size = [1280, 720], back = "18. Paint a square", query = "", result = 0, open = 2 } = {}) {
  const page = MANUAL_PAGES[open];
  return `<div class="app-window manual-window ${size[0] >= LARGE_FROM ? "is-large" : ""}" data-page="${open}" style="width:${size[0]}px;height:${size[1]}px">
    <div class="manual-body">
      <aside class="manual-side">${back ? `<div class="manual-name">${appWordmark(21)}</div>` : `<a class="manual-name is-home" title="All levels">${appWordmark(21)}</a>`}${manualSearch(query)}<div class="manual-list">${manualList(query, page.anchors[0], result, open)}</div><button type="button" class="manual-back"><span>${back ? `Back to ${back}` : "Back to All levels"}</span></button></aside>
      <div class="manual-content"><div class="manual-laid-out"><article class="manual-text">${page.article()}</article></div></div>
      ${size[0] >= MANUAL_BUDDY_FROM ? manualBuddy() : ""}
    </div>
  </div>`;
}

// On a large screen, the room left on the right of the text: the head of the robot says one sentence per
// visit, drawn at random; a click on it makes it say the next one, an easter egg to find. Only to fill
// the room: it never moves by itself, nor scrolls with the text. Kind words, readable by a whole class,
// each on one line: the robot only shows when the room fits the longest with 24 pixels on each side,
// which the application measures (decided on 2026-12-12): its bubble is 455 pixels wide at 27 pixels,
// shown from 1613 pixels wide, where 1600 left it 10 to 17 pixels from the edge. Nine sentences of
// the mock-up, and four more of the robot's own (the owner, 2026-12-12).
const MANUAL_BUDDY_FROM = 1613;
const MANUAL_SAYINGS = [
  "Explicit is better than implicit.",
  "Reading the manual? Impressive.",
  "Four spaces. Not three. Four.",
  "Readability counts.",
  "Try it. Then try again.",
  "Errors talk. Listen to them.",
  "No shame in pressing Step.",
  "Simple is better than complex.",
  "Loops? I could go on forever.",
  "A good name says it all.",
  "I never bump into walls. Almost.",
  "Errors should never pass silently.",
  "One step at a time.",
];
let manualSaying = 0;
const manualSays = index => `<p>${MANUAL_SAYINGS[index % MANUAL_SAYINGS.length]}</p>`;
const manualBuddy = () => `<aside class="manual-buddy"><div class="manual-bubble">${manualSays(manualSaying)}</div><button type="button" class="manual-buddy-head" title=""><img src="world-elements/daylight/logo.svg" alt=""></button></aside>`;

document.addEventListener("click", event => {
  const head = event.target.closest?.(".manual-buddy-head");
  if (!head) return;
  manualSaying += 1;
  const bubble = head.closest(".manual-buddy").querySelector(".manual-bubble");
  bubble.innerHTML = manualSays(manualSaying);
  bubble.classList.remove("is-new");
  void bubble.offsetWidth;
  bubble.classList.add("is-new");
});

// The drawer over the level screen, opened by Ctrl+click or F1 on a word of the code: the search, then
// the entry `id` of 2. Commands and what follows it in its section, the place in the manual at the top of
// the text, which scrolls with it; what comes before the entry isn't in the drawer (decided on 2026-12-13,
// over its whole section scrolled to the entry, the place fixed under the search and following the part
// read). No Full page: Help › Manual in a new tab opens the page (the owner, 2026-12-13).
const manualDrawer = (id = "forward") => {
  const category = MANUAL_COMMANDS.find(({ entries }) => entries.some(entry => entry.id === id));
  const entries = category.entries.slice(category.entries.findIndex(entry => entry.id === id));
  const after = MANUAL_COMMANDS.slice(MANUAL_COMMANDS.indexOf(category) + 1);
  return `<aside class="app-popup manual-drawer">
  <div class="manual-drawer-head"><b>Manual</b><button type="button" class="manual-drawer-close" title="Close (Esc)">${ICONS.close(15)}</button></div>
  <div class="manual-drawer-search">${manualSearch("")}</div>
  <div class="manual-drawer-results" hidden></div>
  <div class="manual-drawer-scroll">
    <div class="manual-drawer-place">Manual<i> › </i>2. ${MANUAL_SECTIONS[1]}<i> › </i>${category.category}</div>
    <article class="manual-text">${entries.map(manualEntry).join("")}${after.map(manualCategory).join("")}</article>
  </div>
</aside>`;
};

// The hand of the mouse, Ctrl held over a name of the code.
const MANUAL_HAND = '<svg class="manual-hand" width="17" height="21" viewBox="0 0 17 21" aria-hidden="true"><path d="M5.6 1.2c.9 0 1.6.7 1.6 1.6v5.7l.5-.1c.8-.2 1.6.2 1.9.9l.5-.1c.8-.2 1.6.2 1.9.9l.4-.1c.9-.1 1.8.5 1.9 1.4l.3 3.6c.2 2.9-2 5.4-4.9 5.4H8.6c-1.3 0-2.6-.6-3.4-1.7L1.6 13.6c-.5-.7-.4-1.7.3-2.2.7-.5 1.6-.4 2.2.2L4 11.4V2.8c0-.9.7-1.6 1.6-1.6Z" fill="#ffffff" stroke="#222935" stroke-width="1.2" stroke-linejoin="round"/></svg>';

// ——— The life of the windows ———

// An example never plays by itself: three maps moving at once can't be followed. ▶ plays it at the
// normal speed, one step every 0.5 s, whatever the setting Speed, and gives way to ■, which stops it and
// puts the map back at its start; at the end, the map stays on its last step and ▶ comes back, fading
// in, to play it again. One example plays at a time: ▶ on another puts the one that plays back at its
// start (decided on 2026-12-09).
function manualDraw(example, step) {
  const entry = MANUAL_ENTRIES[example.dataset.example];
  const frame = MANUAL_FRAMES[entry.id][step];
  example.dataset.frame = step;
  example.querySelector(".manual-map").innerHTML = manualMap(entry, frame);
  example.querySelector("pre").innerHTML = entry.lines.map((line, index) => manualLine(entry, line, index, frame)).join("");
  const out = example.querySelector(".manual-out");
  if (out) out.innerHTML = entry.error ? (frame.failed ? manualError(entry.error) : "") : frame.out.join("<br>");
}

function manualPlay(example) {
  for (const other of document.querySelectorAll(".manual-example.is-playing")) if (other !== example) manualStop(other, false);
  example.classList.remove("is-done");
  example.classList.add("is-playing");
  manualDraw(example, 0);
}

function manualStop(example, ended) {
  example.classList.remove("is-playing");
  example.classList.toggle("is-done", ended);
  if (!ended) manualDraw(example, 0);
  example.querySelectorAll(".manual-line").forEach(line => line.classList.remove("is-on"));
}

setInterval(() => {
  for (const example of document.querySelectorAll(".manual-example.is-playing")) {
    const last = MANUAL_FRAMES[example.dataset.example].length - 1;
    const step = Number(example.dataset.frame) + 1;
    if (step > last) { manualStop(example, true); continue; }
    manualDraw(example, step);
  }
}, 500);

document.addEventListener("click", event => {
  const run = event.target.closest?.(".manual-run");
  if (run) manualPlay(run.closest(".manual-example"));
  const stop = event.target.closest?.(".manual-stop");
  if (stop) manualStop(stop.closest(".manual-example"), false);
});

// The scroll of a page or of the drawer, and the place of a heading or an entry in it.
const manualScroller = node => node.closest(".manual-window")?.querySelector(".manual-content") ?? node.closest(".manual-drawer")?.querySelector(".manual-drawer-scroll");
const manualTop = (scroller, target) => target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;

// The categories on the left: the last heading in the top third of the view is marked while scrolling,
// the last one once the text is at its end.
// In a window too low for the whole column, the column scrolls to keep the part marked in sight.
const manualMark = (scroller, anchor) => {
  scroller.closest(".manual-window").querySelectorAll(".manual-category").forEach(link => link.classList.toggle("is-here", link.dataset.anchor === anchor));
  const link = scroller.closest(".manual-window").querySelector(".manual-category.is-here");
  const list = link?.closest(".manual-list");
  if (!list) return;
  const [inside, box] = [link.getBoundingClientRect(), list.getBoundingClientRect()];
  if (inside.top < box.top) list.scrollTop -= box.top - inside.top;
  else if (inside.bottom > box.bottom) list.scrollTop += inside.bottom - box.bottom;
};
document.addEventListener("scroll", event => {
  const scroller = event.target;
  if (!scroller.classList?.contains("manual-content") || scroller.dataset.asked) return;
  const headings = [...scroller.querySelectorAll("h2[data-anchor]")];
  const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
  const here = atEnd ? headings.at(-1) : headings.filter(heading => manualTop(scroller, heading) - scroller.scrollTop <= scroller.clientHeight / 3).at(-1) ?? headings[0];
  manualMark(scroller, here.dataset.anchor);
}, true);

// A click on a category scrolls smoothly to its heading, marked at once, and kept marked until the
// learner scrolls: the text can't bring a heading near its end up to its top, and the headings passed
// on the way aren't marked one after the other.
document.addEventListener("click", event => {
  const link = event.target.closest?.(".manual-category");
  if (!link) return;
  const scroller = manualScroller(link);
  if (scroller.classList.contains("manual-content")) {
    scroller.dataset.asked = link.dataset.anchor;
    manualMark(scroller, link.dataset.anchor);
  }
  scroller.scrollTo({ top: manualTop(scroller, scroller.querySelector(`h2[data-anchor="${link.dataset.anchor}"]`)) - 18, behavior: "smooth" });
});

// A press, the wheel or a key (but one held for a shortcut): the learner may scroll the text, which the
// mark follows again.
const manualRelease = () => document.querySelectorAll(".manual-content[data-asked]").forEach(scroller => delete scroller.dataset.asked);
for (const type of ["pointerdown", "wheel"]) window.addEventListener(type, manualRelease, { passive: true });
window.addEventListener("keydown", event => {
  if (!["Shift", "Control", "Alt", "AltGraph", "Meta"].includes(event.key)) manualRelease();
});

// The search: the list follows what is typed, the arrows move in its results, Enter opens the one
// chosen, Escape or × clears it. In the drawer, the results take the place of the entry.
function manualShowSearch(field, chosen = 0) {
  const query = field.querySelector("input").value;
  field.querySelector(".manual-clear").hidden = !query;
  const drawer = field.closest(".manual-drawer");
  if (drawer) {
    drawer.querySelector(".manual-drawer-results").hidden = !query.trim();
    drawer.querySelector(".manual-drawer-scroll").hidden = Boolean(query.trim());
    drawer.querySelector(".manual-drawer-results").innerHTML = query.trim() ? manualResults(query, chosen) : "";
  } else {
    const box = field.closest(".manual-window");
    box.querySelector(".manual-list").innerHTML = manualList(query, box.querySelector(".manual-category.is-here")?.dataset.anchor, chosen, Number(box.dataset.page));
  }
}

function manualOpen(result) {
  const box = result.closest(".manual-window, .manual-drawer");
  const target = result.dataset.target && box.querySelector(`.manual-entry[data-entry="${result.dataset.target}"]`);
  if (!target) return;
  if (box.classList.contains("manual-drawer")) {
    box.querySelector(".manual-drawer-results").hidden = true;
    box.querySelector(".manual-drawer-scroll").hidden = false;
  }
  const scroller = manualScroller(target);
  scroller.scrollTo({ top: manualTop(scroller, target) - 18, behavior: "smooth" });
  target.classList.remove("is-flash");
  void target.offsetWidth;
  target.classList.add("is-flash");
}

document.addEventListener("input", event => {
  const field = event.target.closest?.(".manual-search");
  if (field) manualShowSearch(field);
});
document.addEventListener("click", event => {
  const clear = event.target.closest?.(".manual-clear");
  if (clear) {
    const field = clear.closest(".manual-search");
    field.querySelector("input").value = "";
    manualShowSearch(field);
    field.querySelector("input").focus();
    return;
  }
  const result = event.target.closest?.(".manual-result");
  if (result) manualOpen(result);
});
document.addEventListener("keydown", event => {
  const field = event.target.closest?.(".manual-search");
  if (!field) return;
  const box = field.closest(".manual-window, .manual-drawer");
  const results = [...box.querySelectorAll(".manual-result")];
  const chosen = results.findIndex(result => result.classList.contains("is-chosen"));
  if (event.key === "Escape") { field.querySelector("input").value = ""; manualShowSearch(field); }
  if ((event.key === "ArrowDown" || event.key === "ArrowUp") && results.length) {
    event.preventDefault();
    const next = (chosen + (event.key === "ArrowDown" ? 1 : results.length - 1)) % results.length;
    results.forEach((result, index) => result.classList.toggle("is-chosen", index === next));
    results[next].scrollIntoView({ block: "nearest" });
  }
  if (event.key === "Enter" && results[chosen]) manualOpen(results[chosen]);
});

// The truth tables of and, or, not: one for and and or side by side, one for not; a column that holds a
// result marked, its heading in bold in the Markdown of the manual, and each value, true or false.
const TRUTH_ROWS = [[true, true], [true, false], [false, true], [false, false]];
const truthTable = (heads, results, rows) => {
  const place = index => `${index >= results ? "is-result" : ""} ${index === results ? "is-first" : ""}`;
  return `<table class="manual-truth"><thead><tr>${heads.map((head, index) => `<th class="${place(index)}"><code>${head}</code></th>`).join("")}</tr></thead>
  <tbody>${rows.map(row => `<tr>${row.map((value, index) => `<td class="${place(index)} is-${value}"><code>${value}</code></td>`).join("")}</tr>`).join("")}</tbody></table>`;
};
const manualTruthTables = () => `<div class="manual-truths">${truthTable(["a", "b", "a and b", "a or b"], 2, TRUTH_ROWS.map(([a, b]) => [a, b, a && b, a || b]))}${truthTable(["a", "not a"], 1, [[true, false], [false, true]])}</div>`;

// A column of the manual alone: the examples of every height, and the part and, or, not of 4. Conditions.
const manualTallColumn = () => `<div class="app-window manual-column"><article class="manual-text">${MANUAL_TALL_EXAMPLES.map(entry =>
  `<h2>${entry.title}</h2><p>${entry.text}</p>${manualExample(entry)}`).join("")}</article></div>`;

const manualTruthColumn = (tables = manualTruthTables()) => `<div class="app-window manual-column"><article class="manual-text">
  <h2><code>and</code>, <code>or</code>, <code>not</code></h2>
  <p>They build a condition from other conditions:</p>
  <ul>
    <li><code>a and b</code> is <code>true</code> when <code>a</code> and <code>b</code> are both <code>true</code>.</li>
    <li><code>a or b</code> is <code>true</code> when at least one of them is <code>true</code>.</li>
    <li><code>not a</code> is <code>true</code> when <code>a</code> is <code>false</code>.</li>
  </ul>
  <p>Their truth tables give the result for every value of <code>a</code> and <code>b</code>:</p>
  ${tables}
  <p>They are read from left to right, and stop as soon as the result is known. The comparisons are computed first, then <code>not</code>: <code>not distance == 3</code> is <code>not (distance == 3)</code>. Parentheses group conditions as they group numbers: <code>(a or b) and c</code>.</p>
  <p>Here, the robot goes forward as long as the cell in front of it is neither red nor blue.</p>
  ${manualExample(MANUAL_AND_EXAMPLE)}
</article></div>`;
