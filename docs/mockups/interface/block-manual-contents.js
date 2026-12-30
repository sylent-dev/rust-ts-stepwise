// The contents of the manual in its drawer, in place of the text (step 27l, open): every section is a line
// that the robot paints as far as the part pointed, or that the keyboard reaches; it goes into the disc of
// the part, whose picture grows and lights up, the line staying painted (the owner, 2026-12-30, from the
// variant 5 of the first round, over the names alone, the cards, a picture per section and the album: see
// the commit before this one). On one gray alone, the darkest, which tells the drawer from the editor.
// Five variants, from the coolest to the hottest.

const MANUAL_CONTENTS = {
  v7: { title: "7 · Thin lines", text: "Your description, the quietest: the robot shows only while it drives; the whole manual in little room" },
  v8: { title: "8 · On the floor", text: "Your description on the lit floor of the map, a robot waiting at the start of each line" },
  v9: { title: "9 · The manual to paint", text: "What you open stays painted for good: a line finished parks its robot at its end" },
  v10: { title: "10 · Your level first", text: "What helps right now comes first and plays: the new words of the level, your last error; then the thin lines" },
  v11: { title: "11 · One road, live", text: "One robot, one road through the whole manual; at each stop, the example plays at the top before you open it" },
};

// The parts that the variant 9 shows as read already, and what the variant 10 puts first.
const CONTENTS_READ = ["1#one-instruction-per-line", "1#from-top-to-bottom", "1#comments", "1#the-keyboard", "2#move", "2#paint", "2#sense", "5#repeat", "5#while", "9#reading-an-error"];
const CONTENTS_FIRST = [
  { place: "7#function", why: { en: "New on this level", fr: "Nouveau sur ce niveau" } },
  { place: "7#parameters", why: { en: "New on this level", fr: "Nouveau sur ce niveau" } },
  { place: "9#wall-in-the-way", why: { en: "Your last error", fr: "Ta dernière erreur" } },
];
const CONTENTS_WORDS = {
  en: { painted: (count, all) => `${count} of ${all} parts painted`, first: "For you, now", all: "The whole manual", idle: "Point at a stop: I’ll show you." },
  fr: { painted: (count, all) => `${count} parties peintes sur ${all}`, first: "Pour toi, maintenant", all: "Tout le manuel", idle: "Montre-moi un arrêt : je te fais voir." },
};

const contentsRobot = (facing = "east") => `<span class="road-robot"><span class="app-cell">${cellStanding({ robot: facing })}</span></span>`;
const contentsPlace = (section, part) => `${section.number}#${part.anchors[0]}`;
// The name of a section without its number.
const manualNameAlone = ({ title }) => title.replace(/^\d+\. /, "");
// A name of an error may be cut before its second word, where a stop is narrow.
const contentsName = part => part.title.replace("Error<", "<wbr>Error<");

// ——— 7 to 10 · A line per section ———

// The places of the stops of a line, in pixels: `start` the middle of the robot at rest, `first` the one of
// the first stop, `step` between two of them. In 8, each lies in the middle of a cell, one cell out of two.
const ROADS = { v7: { start: 8, first: 56, step: 84 }, v8: { start: 23, first: 115, step: 92 }, v9: { start: 20, first: 98, step: 96 }, v10: { start: 8, first: 56, step: 84 } };
const ROAD_STOPS = 6;
const roadAt = ({ start, first, step }, stop) => stop === 0 ? start : first + (stop - 1) * step;

function contentsRoad(variant, section, parts, here, read) {
  const place = ROADS[variant];
  const end = roadAt(place, parts.length);
  const done = parts.map((part, index) => variant === "v9" && read.has(contentsPlace(section, part)) ? index + 1 : 0).filter(Boolean);
  return `<div class="road" data-road="${variant}" data-at="0" style="--start:${place.start}px;--x:${place.start}px;--end:${end}px;--step:${place.step}px">
    ${variant === "v8" ? appMap([".".repeat(1 + 2 * parts.length)], {}, 46) : ""}
    <span class="road-track"></span>
    <span class="road-paint"></span>
    ${done.map(stop => `<span class="road-done" style="--from:${roadAt(place, stop - 1)}px;--until:${roadAt(place, stop)}px"></span>`).join("")}
    ${parts.map((part, index) => `<a class="road-stop ${contentsPlace(section, part) === here ? "is-here" : ""} ${done.includes(index + 1) ? "is-read" : ""}" data-place="${contentsPlace(section, part)}" data-stop="${index + 1}" style="--at:${roadAt(place, index + 1)}px"><span class="road-disc">${manualPicture(contentsPlace(section, part))}</span><span class="road-name">${contentsName(part)}</span></a>`).join("")}
    ${contentsRobot()}
    ${variant === "v9" && done.length === parts.length ? `<span class="road-parked" style="--at:${end + 44}px"><span class="app-cell">${cellStanding({ robot: "south" })}</span></span>` : ""}
  </div>`;
}

// A section of more than six parts goes on on a second line.
const contentsRoads = (variant, section, here, read) => Array.from({ length: Math.ceil(section.parts.length / ROAD_STOPS) }, (_, index) =>
  contentsRoad(variant, section, section.parts.slice(index * ROAD_STOPS, (index + 1) * ROAD_STOPS), here, read)).join("");
const contentsLines = (variant, trees, here, read = new Set()) => trees.map(section => {
  const count = section.parts.filter(part => read.has(contentsPlace(section, part))).length;
  return `<section class="road-section ${count === section.parts.length ? "is-finished" : ""}">
    <a class="road-title" data-place="${section.number}">${section.title}${variant === "v9" ? `<small>${count} / ${section.parts.length}</small>` : ""}</a>
    <div class="road-lines">${contentsRoads(variant, section, here, read)}</div>
  </section>`;
}).join("");

// 9 · How much of the manual is painted.
const contentsProgress = (trees, read, words) => {
  const all = trees.flatMap(section => section.parts).length;
  return `<div class="road-progress"><span style="--done:${read.size / all}"></span><small>${words.painted(read.size, all)}</small></div>`;
};

// 10 · What helps now, each with its example on its map, which plays once it is pointed.
const contentsFirst = (trees, language) => `<div class="first-cards">${CONTENTS_FIRST.map(({ place, why }) => {
  const [number, anchor] = place.split("#");
  const { part, entry } = manualFindPlace(trees[number - 1], anchor);
  const shown = entry ?? part;
  return `<a class="first-card" data-place="${place}" data-preview="${shown.example}"><span class="preview-map">${manualMap(MANUAL_ENTRIES[shown.example], MANUAL_FRAMES[shown.example][0])}</span><small>${why[language]}</small><b>${manualInline(shown.title)}</b></a>`;
}).join("")}</div>`;

// ——— 11 · One road ———

// The road goes through every section, a larger disc with its number, then its parts; seven stops a row, from
// left to right then back, as the path of the levels.
const ONE_ROAD = { left: 62, step: 86, stops: 7, top: 36, row: 98 };
const oneRoadPoint = stop => {
  const { left, step, stops, top, row } = ONE_ROAD;
  const [line, along] = [Math.floor(stop / stops), stop % stops];
  return [left + step * (line % 2 ? stops - 1 - along : along), top + row * line];
};
// How far along the road a stop is: its rows, each with the half turn after it.
const oneRoadLength = stop => {
  const { step, stops, row } = ONE_ROAD;
  return Math.floor(stop / stops) * ((stops - 1) * step + Math.PI * row / 2) + (stop % stops) * step;
};
function oneRoadPath(count) {
  const { left, step, stops, top, row } = ONE_ROAD;
  const right = left + step * (stops - 1);
  const lines = Math.ceil(count / stops);
  let path = `M${left} ${top}`;
  for (let line = 0; line < lines; line += 1) {
    const last = line === lines - 1;
    path += `H${last ? oneRoadPoint(count - 1)[0] : line % 2 ? left : right}`;
    if (!last) path += `a${row / 2} ${row / 2} 0 0 ${line % 2 ? 0 : 1} 0 ${row}`;
  }
  return path;
}
const contentsStage = words => `<div class="road-stage"><div class="stage-idle"><img src="world-elements/daylight/logo.svg" alt=""><p>${words.idle}</p></div></div>`;
function contentsOneRoad(trees, here, words) {
  const stops = trees.flatMap(section => [{ section }, ...section.parts.map(part => ({ section, part }))]);
  const path = oneRoadPath(stops.length);
  const read = Math.max(0, stops.findIndex(({ section, part }) => part && contentsPlace(section, part) === here));
  return `${contentsStage(words)}<div class="one-road" data-at="${read}" style="height:${oneRoadPoint(stops.length - 1)[1] + 74}px">
    <svg width="640" height="100%"><path class="one-road-track" d="${path}"/><path class="one-road-paint" d="${path}" stroke-dasharray="0 99999"/></svg>
    ${stops.map(({ section, part }, index) => {
      const [x, y] = oneRoadPoint(index);
      return `<a class="road-stop ${part ? "" : "is-station"} ${index === read && read ? "is-here" : ""}" data-place="${part ? contentsPlace(section, part) : section.number}" data-stop="${index}" ${(part ?? section.parts[0]).example ? `data-preview="${(part ?? section.parts[0]).example}"` : ""} style="--at:${x}px;--y:${y}px"><span class="road-disc">${part ? manualPicture(contentsPlace(section, part)) : `<b>${section.number}</b>`}</span><span class="road-name">${part ? contentsName(part) : manualNameAlone(section)}</span></a>`;
    }).join("")}
    ${contentsRobot()}
  </div>`;
}

// ——— The contents ———

function manualContents(variant, language, here, read) {
  const [trees, words] = [manualTrees(language), CONTENTS_WORDS[language]];
  const body = {
    v7: () => contentsLines("v7", trees, here),
    v8: () => contentsLines("v8", trees, here),
    v9: () => contentsProgress(trees, read, words) + contentsLines("v9", trees, here, read),
    v10: () => `<h4>${words.first}</h4>${contentsFirst(trees, language)}<h4>${words.all}</h4>${contentsLines("v10", trees, here)}`,
    v11: () => contentsOneRoad(trees, here, words),
  }[variant]();
  return `<nav class="manual-contents is-${variant}" data-language="${language}">${body}</nav>`;
}

// ——— The robot drives ———

const LESS_MOTION = matchMedia("(prefers-reduced-motion: reduce)");
const contentsLight = (nav, stop) => {
  nav.querySelector(".road-stop.is-lit")?.classList.remove("is-lit");
  stop?.classList.add("is-lit");
};

// 7 to 10 · From where it is on the line to the stop: it paints forward, and takes the paint away as it comes
// back. It then goes into the disc, whose picture takes its place. The line it leaves for another one is
// put back at its start.
function roadDrive(road, stop) {
  const nav = road.closest(".manual-contents");
  const [from, to] = [Number(road.dataset.at), Number(stop.dataset.stop)];
  if (from === to) return;
  for (const other of nav.querySelectorAll(".road[data-at]:not([data-at='0'])")) if (other !== road) roadRest(other);
  contentsLight(nav, null);
  clearTimeout(road.timer);
  const time = LESS_MOTION.matches ? 0 : 240 + 120 * Math.abs(to - from);
  road.style.setProperty("--time", `${time}ms`);
  road.style.setProperty("--x", `${roadAt(ROADS[road.dataset.road], to)}px`);
  road.classList.toggle("is-back", to < from);
  road.classList.add("is-driving");
  road.dataset.at = to;
  road.timer = setTimeout(() => {
    road.classList.remove("is-driving");
    contentsLight(nav, stop);
  }, time);
}
function roadRest(road) {
  clearTimeout(road.timer);
  road.classList.remove("is-driving", "is-back");
  road.style.setProperty("--time", "220ms");
  road.style.setProperty("--x", "var(--start)");
  road.dataset.at = "0";
}

// 11 · Along the road, whatever the rows between: it comes out of the disc where it went in, paints its way,
// and goes into the next one, whose example plays on the stage.
function oneRoadDrive(road, stop) {
  const nav = road.closest(".manual-contents");
  const [from, to] = [Number(road.dataset.at), Number(stop.dataset.stop)];
  if (road.dataset.to === String(to)) return;
  road.dataset.to = to;
  cancelAnimationFrame(road.frame);
  contentsLight(nav, null);
  const [path, robot] = [road.querySelector(".one-road-paint"), road.querySelector(".road-robot")];
  const start = road.along ?? oneRoadLength(from);
  const end = oneRoadLength(to);
  const time = LESS_MOTION.matches ? 1 : Math.min(1100, 260 + Math.abs(end - start) * 1.1);
  const born = performance.now();
  road.classList.add("is-driving");
  const move = now => {
    const part = Math.min(1, (now - born) / time);
    const along = start + (end - start) * (part < .5 ? 2 * part * part : 1 - 2 * (1 - part) ** 2);
    road.along = along;
    const [at, ahead] = [path.getPointAtLength(along), path.getPointAtLength(along + 1)];
    const turn = Math.atan2(ahead.y - at.y, ahead.x - at.x) * 180 / Math.PI + (end < start ? 180 : 0);
    robot.style.cssText = `--x:${at.x}px;--y:${at.y}px;--turn:${turn}deg`;
    path.setAttribute("stroke-dasharray", `0 ${Math.min(start, along)} ${Math.abs(along - start)} 99999`);
    if (part < 1) { road.frame = requestAnimationFrame(move); return; }
    road.classList.remove("is-driving");
    road.dataset.at = to;
    contentsLight(nav, stop);
    stagePlay(nav.querySelector(".road-stage"), stop);
  };
  road.frame = requestAnimationFrame(move);
}

// ——— An example plays before it is opened ———

const PREVIEW_STEP = 420;
// Plays an example once in `box`, its map and its code when it shows it, until another one takes its place.
function previewPlay(box, id, draw) {
  clearInterval(box.timer);
  const frames = MANUAL_FRAMES[id];
  let step = 0;
  draw(frames[0]);
  if (LESS_MOTION.matches) return;
  box.timer = setInterval(() => {
    step += 1;
    if (step >= frames.length || !box.isConnected) { clearInterval(box.timer); return; }
    draw(frames[step]);
  }, PREVIEW_STEP);
}

// 11 · The stage: the code of the example beside its map; for a part without one, what it says first.
function stagePlay(stage, stop) {
  const id = stop.dataset.preview;
  clearInterval(stage.timer);
  if (!id) {
    const trees = manualTrees(stop.closest(".manual-contents").dataset.language);
    const [number, anchor] = stop.dataset.place.split("#");
    const { html } = manualFindPlace(trees[number - 1], anchor).part ?? trees[number - 1];
    stage.innerHTML = `<div class="stage-words manual-text">${html.match(/<p[^]*?<\/p>/)?.[0] ?? ""}</div>`;
    return;
  }
  const entry = MANUAL_ENTRIES[id];
  stage.innerHTML = `<div class="stage-code"></div><div class="stage-map"></div>`;
  previewPlay(stage, id, frame => {
    stage.firstChild.innerHTML = `<pre>${entry.lines.map((line, index) => manualLine(entry, line, index, frame)).join("")}</pre>${frame.out.length ? `<small>${frame.out.at(-1)}</small>` : ""}`;
    stage.lastChild.innerHTML = manualMap(entry, frame);
  });
}

// ——— The pointer and the keyboard ———

// A stop crossed on the way to another one doesn't call the robot.
let contentsAsked;
for (const type of ["pointerover", "focusin"]) {
  document.addEventListener(type, event => {
    const stop = event.target.closest?.(".manual-contents .road-stop");
    const card = event.target.closest?.(".first-card");
    if (card && !card.contains(event.relatedTarget)) {
      const map = card.querySelector(".preview-map");
      previewPlay(card, card.dataset.preview, frame => { map.innerHTML = manualMap(MANUAL_ENTRIES[card.dataset.preview], frame); });
    }
    clearTimeout(contentsAsked);
    if (!stop) return;
    contentsAsked = setTimeout(() => {
      const line = stop.closest(".road");
      if (line) roadDrive(line, stop); else oneRoadDrive(stop.closest(".one-road"), stop);
    }, type === "focusin" ? 0 : 70);
  });
}
