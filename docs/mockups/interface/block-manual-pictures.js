// The pictures of the list of the manual in its drawer (step 27l, open): one per section, a square of 48 units.
// The same outline around each, so that they share one width and one height, and no robot (the owner,
// 2026-12-31). Its inks, grays at rest (chosen by the owner on 2026-12-30): `main` the drawing, `soft` what
// comes second, `key` the piece that says the idea; the outline has its own.

// `ink`: one of the three (block-manual-pictures.css). A drawing stands between 11 and 37, in the middle.
const picBar = (x, y, width, ink) => `<rect class="ink-${ink}" x="${x}" y="${y}" width="${width}" height="4" rx="2"/>`;
const picLine = (path, ink, width = 3.6) => `<path class="is-line ink-${ink}" stroke-width="${width}" d="${path}"/>`;
const picDot = (x, y, radius, ink) => `<circle class="ink-${ink}" cx="${x}" cy="${y}" r="${radius}"/>`;
const picWord = (words, size) => `<text x="24" y="${24 + size * .32}" font-size="${size}">${words}</text>`;

const picture = body => `<span class="manual-picture"><svg viewBox="0 0 48 48" aria-hidden="true">${body}<rect class="picture-outline" x="2" y="2" width="44" height="44"/></svg></span>`;

const MANUAL_SECTION_PICTURES = {
  // A program: its lines, one after the other.
  1: () => picture([[13, 16], [22, 10], [31, 13]].map(([y, width]) => picDot(13.5, y + 2, 2.3, "key") + picBar(20, y, width, "main")).join("")),
  2: () => picture(picLine("M19.5 14l10 10-10 10", "key", 4.4)),
  3: () => picture(picBar(11, 13, 14, "main") + picBar(17, 22, 14, "main") + picBar(23, 31, 14, "key")),
  // A fork, the branch taken.
  4: () => picture(picLine("M17 24c7 0 5 8.5 12 8.5h7.5", "soft") + picLine("M11 24h6c7 0 5-8.5 12-8.5h7.5", "key")),
  5: () => picture(picLine("M33.4 22.7A10 10 0 1 1 28.2 17", "main") + picLine("M25.6 11.9 28.5 17.2 22.9 19", "key")),
  6: () => picture(picWord('<tspan class="ink-main">x</tspan><tspan class="ink-key">=</tspan>', 21)),
  7: () => picture(picWord('<tspan class="ink-main">f</tspan><tspan class="ink-key">()</tspan>', 18)),
  8: () => picture(picBar(11, 13, 17, "main") + picBar(11, 22, 9, "main") + picBar(11, 31, 9, "main") + picLine("M25 28.5l4.2 4.2L37 23", "key", 4)),
  9: () => picture(picLine("M24 13.5v11.5", "key", 4.6) + picDot(24, 33.5, 2.7, "key")),
  // The outline is the one of the map: its cells, and one that holds something.
  10: () => picture(`<path class="is-line ink-soft" stroke-width="2" d="M17 4.5v39M31 4.5v39M4.5 17h39M4.5 31h39"/><rect class="ink-key" x="18" y="18" width="12" height="12"/>`),
};
