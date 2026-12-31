// The texts of the manual in the drawer, drawn from the files of web/manual/ in the two languages, so
// that each of the ten sections opens there, as long as it is: its parts, its entries, its tables and
// its examples, which play with the steps that the core gave them (manual-traces.js).

// ——— A sentence ———

const manualEscaped = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

// The place that a link of a section leads to: `commands#forward` from any section, `#move` in its own.
const manualLinkPlace = (address, number) => {
  const [name, anchor] = address.split("#");
  const at = name ? MANUAL_FILES.indexOf(name) + 1 : number;
  return anchor ? `${at}#${anchor}` : `${at}`;
};

// A sentence of the Markdown: its words of code first, which hold no other mark.
function manualInline(text, number) {
  const codes = [];
  return text.replace(/\{#[^}]*\}/g, "").trim()
    .replace(/`([^`]*)`/g, (_, code) => `\u0001${codes.push(code) - 1}\u0001`)
    .replace(/\[([^\]]*)\]\(([^)]*)\)/g, (_, words, address) => `<a class="errors-link" data-place="${manualLinkPlace(address, number)}">${words}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/\*([^*]+)\*/g, "<i>$1</i>")
    .replace(/\u0001(\d+)\u0001/g, (_, index) => `<code>${manualEscaped(codes[index])}</code>`);
}

// ——— An example ———

// The map of an example, as its file describes it: its terrain, its robot, its paints and its items.
function manualMapOf(description) {
  const cells = text => [...text.matchAll(/\[(\d+), (\d+)\]/g)].map(([, x, y]) => `${x},${y}`);
  const rows = description.match(/'''\n([^]*?)\n'''/)[1].split("\n").map(row => [...row]);
  const links = [];
  for (const [, color, path] of description.matchAll(/color = "(\w+)", path = (\[\[[^]*?\]\])/g)) {
    for (const [x, y] of cells(path).map(cell => cell.split(","))) rows[y][x] = color[0];
    links.push(...pathLinks(...cells(path)));
  }
  const [, x, y, facing] = description.match(/robot = \{ at = \[(\d+), (\d+)\], facing = "(\w+)"/);
  return { rows: rows.map(row => row.join("")), links, robot: [Number(x), Number(y), facing], items: cells(description.match(/^items = (.*)$/m)?.[1] ?? "") };
}

// An example: its code and the map where it plays, or its code alone when it has no map.
// The longest line, in characters, that the code holds beside its map in the drawer of a window of 1280 pixels.
const MANUAL_BESIDE_MAP = 33;
function manualTextExample(id, code, map) {
  const lines = code.split("\n");
  if (!map) return `<div class="manual-example is-code-alone"><div class="manual-code"><pre>${lines.map(line => `<span class="manual-line">${highlightCode(line) || " "}</span>`).join("")}</pre></div></div>`;
  manualRegister({ id, lines, map: manualMapOf(map), trace: MANUAL_TRACES[code] ?? [] });
  // A line too long to stand beside the map of a drawer puts the map under the code, as in the application.
  const long = Math.max(...lines.map(line => line.length)) > MANUAL_BESIDE_MAP;
  return manualExample(MANUAL_ENTRIES[id]).replace('class="manual-example', `class="manual-example ${long ? "is-long" : ""}`);
}

// ——— A section ———

// The elements of 10. The map, by the name of their drawing.
const MANUAL_DRAWINGS = { floor: "floor", wall: "wall", paint: "paint", "painted-passages": "passages", item: "item", robot: "robot", "goal-stand": "stand", "goal-paint": "goalPaint", "goal-item": "slot", "goal-missed": "missed" };

// The blocks of a text, one after the other: a heading, the lines of a fence, of a table or of a list, a
// paragraph.
const manualBlocks = markdown => [...markdown.matchAll(/^```(.*)\n([^]*?)\n```$|^(#+) (.*)$|^(?:\|.*\n?)+|^(?:- .*\n?)+|^(?:\d+\. .*\n?)+|^.+$/gm)]
  .map(([all, fence, body, marks, title]) => ({ all, fence, body, depth: marks?.length, title }));

function manualTable(rows, number) {
  const cells = row => row.trim().replace(/^\||\|$/g, "").split("|").map(cell => manualInline(cell, number));
  const [head, , ...body] = rows.trim().split("\n").map(cells);
  return `<table class="errors-table"><thead><tr>${head.map(cell => `<th>${cell}</th>`).join("")}</tr></thead><tbody>${body.map(row =>
    `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

// A section as a tree: its title, what it says before its first part, and its parts, each with its title,
// its anchor, its text and its entries.
function manualTree(language, number) {
  const blocks = manualBlocks(MANUAL_MARKDOWN[language][number - 1]);
  const section = { number, html: "", parts: [] };
  let part, entry;
  blocks.forEach((block, index) => {
    const { all, fence, body, depth, title } = block;
    if (depth === 1) { section.title = `${number}. ${title}`; return; }
    if (depth === 2) { part = { anchors: manualAnchors(title), title: manualInline(title, number), html: "", entries: [] }; entry = null; section.parts.push(part); return; }
    if (depth === 3) { entry = { anchors: manualAnchors(title), title, html: "" }; part.entries.push(entry); return; }
    const into = entry ?? part ?? section;
    if (fence === "drawing") { into.drawing = MANUAL_DRAWINGS[body]; return; }
    if (fence === "map") return;
    if (fence !== undefined) {
      const map = blocks[index + 1]?.fence === "map" ? blocks[index + 1].body : null;
      into.html += manualTextExample(`text-${language}-${number}-${index}`, body, map);
    } else if (all.startsWith("|")) into.html += manualTable(all, number);
    else if (/^(- |\d+\. )/.test(all)) {
      const tag = all.startsWith("-") ? "ul" : "ol";
      into.html += `<${tag}>${all.trim().split("\n").map(item => `<li>${manualInline(item.replace(/^(-|\d+\.) /, ""), number)}</li>`).join("")}</${tag}>`;
    } else into.html += `<p ${into === section && !section.html ? 'class="manual-lead"' : ""}>${manualInline(all, number)}</p>`;
  });
  return section;
}

// The sections of a language, read once.
const MANUAL_TREES = {};
const manualTrees = language => MANUAL_TREES[language] ??= MANUAL_FILES.map((_, index) => manualTree(language, index + 1));

const manualTextEntry = ({ anchors, title, html, drawing }) => {
  const names = /^(`[^`]*`\s*)+$/.test(title) ? title.match(/`[^`]*`/g).map(name => `<code>${name.slice(1, -1)}</code>`).join("") : null;
  const sign = drawing ? `<h3 class="manual-sign map-sign"><span class="map-drawing">${mapDrawing(MAP_ELEMENTS[drawing])}</span><b>${manualInline(title)}</b></h3>`
    : names ? `<h3 class="manual-sign">${names}</h3>` : `<h3 class="manual-sign errors-sign">${manualInline(title)}</h3>`;
  return `<section class="manual-entry ${drawing ? "map-entry" : ""}" data-anchor="${anchors.join(" ")}">${sign}<div class="manual-about">${html}</div></section>`;
};
const manualTextPart = ({ anchors, title, html, entries }) => `<h2 data-anchor="${anchors.join(" ")}">${title}</h2>${html}${entries.map(manualTextEntry).join("")}`;

// The part of a section that holds `anchor`, a part or an entry, and the entry.
function manualFindPlace(section, anchor) {
  for (const part of section.parts) {
    if (part.anchors.includes(anchor)) return { part };
    const entry = part.entries.find(({ anchors }) => anchors.includes(anchor));
    if (entry) return { part, entry };
  }
  return {};
}

// The text of a section, whole, or from `anchor` alone: an entry and what follows it in its section, or a
// part and the parts after it.
function manualSectionText(section, anchor) {
  const { part, entry } = manualFindPlace(section, anchor);
  const whole = parts => parts.map(manualTextPart).join("");
  if (!part) return `<h1>${section.title}</h1>${section.html}${whole(section.parts)}`;
  const after = section.parts.slice(section.parts.indexOf(part) + 1);
  return entry ? part.entries.slice(part.entries.indexOf(entry)).map(manualTextEntry).join("") + whole(after) : whole([part, ...after]);
}
