// The pictures of the list of the manual in its drawer (step 27l, open): one per section, a square of 48 units.
// The same outline around each, so that they share one width and one height, and no robot (the owner,
// 2026-12-31). Its inks, grays at rest (chosen by the owner on 2026-12-30): `main` the drawing, `soft` what
// comes second, `key` the piece that says the idea; the outline has its own.

// `ink`: one of the three (block-manual-pictures.css). A drawing stands between 11 and 37, in the middle.
const picBar = (x, y, width, ink) => `<rect class="ink-${ink}" x="${x}" y="${y}" width="${width}" height="4" rx="2"/>`;
const picLine = (path, ink, width = 3.6) => `<path class="is-line ink-${ink}" stroke-width="${width}" d="${path}"/>`;
const picDot = (x, y, radius, ink) => `<circle class="ink-${ink}" cx="${x}" cy="${y}" r="${radius}"/>`;

const picture = body => `<span class="manual-picture"><svg viewBox="0 0 48 48" aria-hidden="true">${body}<rect class="picture-outline" x="2" y="2" width="44" height="44"/></svg></span>`;

// Two pictures are open, a group of tabs each: a variable, which holds a value (a box or a drawer, the owner,
// 2026-12-31, over `x=`), and a function (over `f()`).
const MANUAL_VARIABLE_PICTURES = {
  box: { title: "An open box, a value in it", draw: () => picture(picLine("M14.5 22h19v12a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2ZM14.5 22 10 27.5M33.5 22l4.5 5.5", "main") + `<rect class="ink-key" x="19.5" y="11.5" width="9" height="8.5" rx="1.5"/>`) },
  parcel: { title: "A closed box and its tape", draw: () => picture(picLine("M12 18.5 15 12h18l3 6.5V34a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2ZM12 18.5h24", "main", 3.2) + picLine("M24 13v11", "key", 4)) },
  drawer: { title: "An open drawer", draw: () => picture(picLine("M11 25h26v9a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2Z", "main") + picLine("M14 24 17 14h14l3 10", "main", 3) + picLine("M21 30.5h6", "key", 3.8)) },
  chest: { title: "A chest of drawers", draw: () => picture(picLine("M12 14a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2ZM12 24h24", "main", 3.2) + picLine("M22 18h4M22 30h4", "key", 3.8)) },
};
const MANUAL_FUNCTION_PICTURES = {
  piece: { title: "A piece used again and again", draw: () => picture(picLine("M12.5 18.5h5.9a3.6 3.6 0 1 1 6.6 0h5.5v5.6a3.6 3.6 0 1 1 0 6.6V36h-18v-5.3a3.6 3.6 0 1 0 0-6.6Z", "key", 3.2)) },
  machine: { title: "A machine: something goes in, something comes out", draw: () => picture(picLine("M17 17a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H19a2 2 0 0 1-2-2Z", "main") + picLine("M9 24h3.5M35.5 24H39", "key") ) },
  sign: { title: "The sign of the functions, as in a spreadsheet", draw: () => picture(picLine("M31.5 13.6c-4.2-2-7 .2-7.8 4.6l-2.4 12.4c-.8 4.4-3.2 6-6.8 4.2", "key", 3.8) + picLine("M17.5 22.5h11.5", "main", 3.6)) },
  shortcut: { title: "One word that stands for several lines", draw: () => picture(picBar(11, 22, 9, "key") + picLine("M25 13h-1a2 2 0 0 0-2 2v18a2 2 0 0 0 2 2h1", "soft", 2.6) + picBar(28, 13, 9, "main") + picBar(28, 22, 9, "main") + picBar(28, 31, 9, "main")) },
};

const MANUAL_SECTION_PICTURES = {
  // A program: its lines, one after the other.
  1: () => picture([[13, 16], [22, 10], [31, 13]].map(([y, width]) => picDot(13.5, y + 2, 2.3, "key") + picBar(20, y, width, "main")).join("")),
  2: () => picture(picLine("M19.5 14l10 10-10 10", "key", 4.4)),
  3: () => picture(picBar(11, 13, 14, "main") + picBar(17, 22, 14, "main") + picBar(23, 31, 14, "key")),
  // A fork, the branch taken.
  4: () => picture(picLine("M17 24c7 0 5 8.5 12 8.5h7.5", "soft") + picLine("M11 24h6c7 0 5-8.5 12-8.5h7.5", "key")),
  5: () => picture(picLine("M33.4 22.7A10 10 0 1 1 28.2 17", "main") + picLine("M25.6 11.9 28.5 17.2 22.9 19", "key")),
  6: () => MANUAL_VARIABLE_PICTURES[chosen.variable].draw(),
  7: () => MANUAL_FUNCTION_PICTURES[chosen.function].draw(),
  8: () => picture(picBar(11, 13, 17, "main") + picBar(11, 22, 9, "main") + picBar(11, 31, 9, "main") + picLine("M25 28.5l4.2 4.2L37 23", "key", 4)),
  9: () => picture(picLine("M24 13.5v11.5", "key", 4.6) + picDot(24, 33.5, 2.7, "key")),
  // The outline is the one of the map: its cells, and one that holds something.
  10: () => picture(`<path class="is-line ink-soft" stroke-width="2" d="M17 4.5v39M31 4.5v39M4.5 17h39M4.5 31h39"/><rect class="ink-key" x="18" y="18" width="12" height="12"/>`),
};
