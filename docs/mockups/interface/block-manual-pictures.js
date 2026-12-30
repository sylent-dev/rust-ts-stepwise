// The pictures of the contents of the manual (step 27l, open): one per part, a square of 48 units. Three
// inks alone, grays at rest, then white and amber once lit (chosen by the owner on 2026-12-30): `main` the
// drawing, `soft` what comes second, `key` the piece that says the idea. The colors of the paint show in the
// part Colors alone. Each picture has one piece that moves once lit (`mv-…`).

// ——— The pieces ———

// `ink`: one of the three, or a paint for the part Colors (block-manual-pictures.css).
const picBar = (x, y, width, ink, move = "") => `<rect class="ink-${ink} ${move}" x="${x}" y="${y}" width="${width}" height="5" rx="2.5"/>`;
const picLine = (path, ink, move = "", width = 3.2) => `<path class="is-line ink-${ink} ${move}" stroke-width="${width}" d="${path}"/>`;
const picDot = (x, y, radius, ink, move = "") => `<circle class="ink-${ink} ${move}" cx="${x}" cy="${y}" r="${radius}"/>`;
const picWord = (x, y, text, ink, size = 16, move = "") => `<text class="ink-${ink} ${move}" x="${x}" y="${y}" font-size="${size}">${text}</text>`;

const picture = (body, world = "") => `<span class="manual-picture"><svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>${world}</span>`;
// The robot, a part of the square alone, `left` its place in it.
const picRobot = (cell, left = 0, size = 1) => `<span class="picture-robot mv-right" style="--at:${left};--part:${size}"><span class="app-cell">${cellStanding(cell)}</span></span>`;

const PIC_LOOP = "M38.1 18.9A15 15 0 1 1 30.3 10.4M27.3 4.1 30.3 10.4 23.5 12.2";
const PIC_TAG = "M26 8h12a3 3 0 0 1 3 3v12L25 39a3 3 0 0 1-4 0L9 27a3 3 0 0 1 0-4Z";
// A fork of the program: the branch taken lit, `taken` one of its branches.
const picFork = (branches, taken) => picture(picLine("M5 24H16", "soft") + Object.entries(branches).filter(([name]) => name !== taken).map(([, path]) => picLine(path, "soft")).join("") + picLine(branches[taken], "key", "mv-draw"));
const PIC_BRANCHES = { up: "M16 24C27 24 24 11 34 11H42", down: "M16 24C27 24 24 37 34 37H42" };
const picHash = () => picture(picWord(16, 33, "#", "main", 28, "mv-pop") + picBar(29, 21, 14, "main"));
const picFourSpaces = () => picture(picBar(5, 10, 25, "main") + [0, 1, 2, 3].map(index => picDot(8 + index * 6.5, 30, 1.9, "key", "mv-blink")).join("") + picBar(33, 27.5, 11, "main"));

// ——— One per part ———

const MANUAL_PICTURES = {
  "1#one-instruction-per-line": () => picture([[10, 24], [22, 16], [34, 21]].map(([y, width], index) => picWord(9, y + 5.5, index + 1, "soft", 11) + picBar(17, y - 1, width, "main", "mv-pop")).join("")),
  "1#from-top-to-bottom": () => picture([9, 21, 33].map(y => picBar(6, y, 20, "main")).join("") + picLine("M38 8v31m-6-6 6 6 6-6", "key", "mv-down")),
  "1#comments": picHash,
  "1#the-keyboard": () => picture(`<g class="mv-down">${picLine("M12 9h24a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4Z", "main")}${picWord(24, 27.5, "F1", "main", 16)}</g>${picLine("M11 41h26", "soft")}`),

  "2#move": () => picture(picLine("M38 14l9 10-9 10", "key", "mv-right"), picRobot({ robot: "east" }, -.17)),
  "2#paint": () => picture(`<rect x="-1" y="13.5" width="32" height="21" rx="4" class="ink-key"/>`, picRobot({ robot: "east" }, .16)),
  "2#carry": () => picture("", picRobot({ robot: "east", carrying: true }, -.12, 1.24)),
  "2#sense": () => picture(picLine("M38 16q5 8 0 16M44 11q8 13 0 26", "key", "mv-blink", 2.8), picRobot({ robot: "east" }, -.17)),
  "2#write": () => picture(picLine("M9 8h30a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4Z", "soft", "", 2.6) + picWord(24, 28.5, "&quot;OK&quot;", "main", 13, "mv-pop")),
  "2#colors": () => picture(picDot(15, 16.5, 9, "red", "mv-pop") + picDot(34, 16.5, 9, "yellow", "mv-pop") + picDot(24.5, 33, 9, "blue", "mv-pop")),

  "3#the-colon": () => picture(picBar(5, 21.5, 24, "main") + picDot(38, 16, 3.8, "key", "mv-pop") + picDot(38, 31, 3.8, "key", "mv-pop")),
  "3#four-spaces": picFourSpaces,
  "3#blocks-in-blocks": () => picture(picLine("M7.5 18v23M17.5 30v11", "soft", "", 2) + picBar(5, 8, 20, "main") + picBar(15, 20, 20, "main", "mv-right") + picBar(25, 32, 18, "main", "mv-right")),

  "4#if": () => picFork(PIC_BRANCHES, "up"),
  "4#else": () => picFork(PIC_BRANCHES, "down"),
  "4#else-if": () => picFork({ ...PIC_BRANCHES, middle: "M16 24H42" }, "middle"),
  "4#true-and-false": () => picture(picLine("M5 25l6 6 10-13", "key", "mv-pop", 3.8) + picLine("M30 18l12 12M42 18 30 30", "main", "", 3.8)),
  "4#comparisons": () => picture(picWord(9, 31, "3", "main", 20) + picWord(24, 31, "&lt;", "key", 20, "mv-pop") + picWord(39, 31, "5", "main", 20)),
  "4#and-or-not": () => picture(`<path class="ink-key mv-blink" d="M24 14.8A11 11 0 0 1 24 33.2 11 11 0 0 1 24 14.8Z"/>${picLine("M29 24a11 11 0 1 1-22 0 11 11 0 0 1 22 0ZM41 24a11 11 0 1 1-22 0 11 11 0 0 1 22 0Z", "main", "", 2.6)}`),

  "5#repeat": () => picture(picLine(PIC_LOOP, "key", "mv-spin") + picWord(24, 30, "3", "main", 17)),
  "5#while": () => picture(picLine(PIC_LOOP, "key", "mv-spin") + picWord(24, 30, "?", "main", 17)),
  "5#break": () => picture(picLine("M34.5 13.4A15 15 0 1 0 34.5 34.6", "soft") + picLine("M22 24h22m-7-7 7 7-7 7", "key", "mv-right")),
  "5#a-program-that-never-ends": () => picture(picLine("M24 24C18 13 5 13 5 24s13 11 19 0 19-11 19 0-13 11-19 0Z", "key", "mv-around", 3.6)),

  "6#let": () => picture(picLine("M8 19v19a2 2 0 0 0 2 2h28a2 2 0 0 0 2-2V19", "main") + picWord(24, 33, "3", "main", 22, "mv-down")),
  "6#changing-a-value": () => picture(picWord(9, 30.5, "3", "soft", 19) + picLine("M18 24h9m-4-4 4 4-4 4", "soft", "", 2.6) + picWord(38, 32, "5", "main", 24, "mv-pop")),
  "6#computing": () => picture([[14, 21, "+"], [34, 21, "-"], [14, 45, "*"], [34, 42, "/"]].map(([x, y, sign]) => picWord(x, y, sign, "key", 22, "mv-pop")).join("")),
  "6#where-a-variable-exists": () => picture(`<path class="is-line ink-soft mv-around" stroke-width="2.6" stroke-dasharray="4.5 4.5" d="M11 7h26a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5Z"/>${picWord(24, 31.5, "3", "main", 21)}`),

  "7#function": () => picture(picWord(24, 31, "f()", "main", 21, "mv-pop")),
  "7#parameters": () => picture(picWord(8, 32, "(", "soft", 24) + picWord(18, 30, "a", "main", 16, "mv-pop") + picWord(31, 30, "b", "main", 16, "mv-pop") + picWord(41, 32, ")", "soft", 24)),
  "7#return": () => picture(picLine("M40 11v9a8 8 0 0 1-8 8H9m8-8-8 8 8 8", "key", "mv-left")),
  "7#define-before-calling": () => picture(picWord(8, 19, "1", "soft", 12) + picBar(16, 10, 13, "main") + picBar(31, 10, 12, "main") + picBar(22, 19, 14, "soft") + picWord(8, 40, "2", "soft", 12) + picBar(16, 33, 20, "main", "mv-right")),

  "8#names-in-snake_case": () => picture(picLine("M6 35c4-13 10-13 14-4s9 8 11-4c1-8 3-12 9-12", "key", "mv-wave", 6.4) + picLine("M42 15h4", "key", "mv-blink", 1.8) + `<circle cx="40" cy="13.6" r="1.4" fill="#171b21"/>`),
  "8#clear-names": () => picture(`<g class="mv-swing">${picLine(PIC_TAG, "main")}${picDot(33, 16, 2.6, "key")}</g>`),
  "8#four-spaces": picFourSpaces,
  "8#short-lines": () => picture(picBar(5, 11, 22, "main") + picBar(5, 21.5, 29, "main", "mv-shorter") + picBar(5, 32, 16, "main") + `<path class="is-line ink-key" stroke-width="2.4" stroke-dasharray="3.5 4.5" d="M41 6v37"/>`),
  "8#one-idea-per-function": () => picture(`<path class="is-line ink-key mv-light" stroke-width="3.2" d="M18.5 32.5a13 13 0 1 1 11 0V36h-11Z"/>${picLine("M20 42.5h8", "soft")}`),
  "8#comments": picHash,

  "9#reading-an-error": () => picture(picLine("M4 40q3-5 6 0t6 0 6 0 6 0", "key", "", 2.8) + `<g class="mv-right">${picLine("M32 18a11 11 0 1 1-22 0 11 11 0 0 1 22 0ZM29 26l12 12", "main")}</g>`),
  "9#the-families": () => picture([[9, 12], [24, 12], [39, 12], [9, 27], [24, 27], [39, 27], [24, 42]].map(([x, y], index) => `<rect class="ink-${index === 6 ? "key" : "main"} mv-pop" x="${x - 5}" y="${y - 6}" width="10" height="10" rx="2.5"/>`).join("")),
  "9#syntaxerror": () => picture(picBar(4, 21.5, 24, "main") + `<path class="is-line ink-key mv-blink" stroke-width="2.6" stroke-dasharray="4 4" d="M34 13h9v22h-9Z"/>`),
  "9#indentationerror": () => picture(picBar(5, 9, 22, "main") + picBar(16, 21, 20, "main") + picBar(11, 33, 20, "key", "mv-shake")),
  "9#nameerror": () => picture(picLine(PIC_TAG, "soft") + picWord(25, 29, "?", "key", 19, "mv-pop")),
  "9#typeerror": () => picture(picLine("M6 15h15v18H6Z", "main", "", 3) + picDot(37, 24, 8.5, "main") + picLine("M22 40 32 8", "key", "mv-shake", 2.8)),
  "9#valueerror": () => picture(picWord(14, 33, "/", "main", 26) + picWord(34, 33, "0", "key", 26, "mv-shake")),
  "9#recursionerror": () => picture(picLine("M6 6h36v36H6Z", "soft", "mv-pop", 2.8) + picLine("M13 13h22v22H13Z", "soft", "mv-pop", 2.8) + picLine("M20 20h8v8h-8Z", "key", "mv-pop", 2.8)),
  "9#roboterror": () => `<span class="manual-picture"><img class="mv-shake" src="world-elements/daylight/logo-disappointed.svg" alt=""></span>`,

  "10#floor-and-walls": () => picture(picLine("M6 6h36v36H6ZM18 6v36M30 6v36M6 18h36M6 30h36", "soft", "", 2.2) + `<rect class="ink-main mv-pop" x="18" y="6" width="12" height="24"/>`),
  "10#paint": () => picture(picLine("M10 34V20a6 6 0 0 1 6-6h22", "key", "mv-draw", 9)),
  "10#items": () => picture(picLine("M24 6 39 15v18L24 42 9 33V15Z", "main") + picDot(24, 24, 5.5, "key", "mv-pop")),
  "10#the-robot": () => picture("", picRobot({ robot: "south" }, -.12, 1.24)),
  "10#goals": () => picture(picLine("M12 43V6", "main") + `<path class="ink-key mv-swing" d="M13.5 7h25l-7 8 7 8h-25Z"/>`),
};

const manualPicture = place => MANUAL_PICTURES[place]?.() ?? `<span class="manual-picture"></span>`;
