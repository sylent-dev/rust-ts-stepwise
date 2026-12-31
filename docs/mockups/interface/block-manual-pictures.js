// The pictures of the list of the manual in its drawer (step 27l, open): one per section, a square of 48 units.
// Three inks alone, grays at rest (chosen by the owner on 2026-12-30): `main` the drawing, `soft` what comes
// second, `key` the piece that says the idea.

// `ink`: one of the three (block-manual-pictures.css).
const picBar = (x, y, width, ink) => `<rect class="ink-${ink}" x="${x}" y="${y}" width="${width}" height="5" rx="2.5"/>`;
const picLine = (path, ink, width = 3.2) => `<path class="is-line ink-${ink}" stroke-width="${width}" d="${path}"/>`;
const picDot = (x, y, radius, ink) => `<circle class="ink-${ink}" cx="${x}" cy="${y}" r="${radius}"/>`;
const picWord = (x, y, text, ink, size = 16) => `<text class="ink-${ink}" x="${x}" y="${y}" font-size="${size}">${text}</text>`;

const picture = (body, world = "") => `<span class="manual-picture"><svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>${world}</span>`;
// The robot, a part of the square alone, `left` its place in it.
const picRobot = (cell, left = 0, size = 1) => `<span class="picture-robot" style="--at:${left};--part:${size}"><span class="app-cell">${cellStanding(cell)}</span></span>`;

const MANUAL_SECTION_PICTURES = {
  1: () => picture([[10, 24], [22, 16], [34, 21]].map(([y, width], index) => picWord(9, y + 5.5, index + 1, "soft", 11) + picBar(17, y - 1, width, "main")).join("")),
  2: () => picture(picLine("M38 14l9 10-9 10", "key"), picRobot({ robot: "east" }, -.17)),
  3: () => picture(picLine("M7.5 18v23M17.5 30v11", "soft", 2) + picBar(5, 8, 20, "main") + picBar(15, 20, 20, "main") + picBar(25, 32, 18, "main")),
  // A fork of the program, the branch taken.
  4: () => picture(picLine("M5 24H16", "soft") + picLine("M16 24C27 24 24 37 34 37H42", "soft") + picLine("M16 24C27 24 24 11 34 11H42", "key")),
  5: () => picture(picLine("M38.1 18.9A15 15 0 1 1 30.3 10.4", "main", 3.8) + picLine("M26.6 3.2 30.6 10.6 22.8 13", "key", 3.8)),
  6: () => picture(picLine("M8 19v19a2 2 0 0 0 2 2h28a2 2 0 0 0 2-2V19", "main") + picWord(24, 33, "3", "main", 22)),
  7: () => picture(picWord(24, 31, "f()", "main", 21)),
  8: () => picture(picBar(4, 8, 24, "main") + picBar(4, 21.5, 15, "main") + picBar(4, 35, 20, "main") + picLine("M27 28l6 6 11-14", "key", 4)),
  9: () => picture(picLine("M24 7 43 40H5Z", "main") + picLine("M24 19v8.5", "key", 4) + picDot(24, 34, 2.4, "key")),
  10: () => picture(picLine("M6 6h36v36H6ZM18 6v36M30 6v36M6 18h36M6 30h36", "soft", 2.2) + `<rect class="ink-main" x="18" y="6" width="12" height="24"/>`),
};
