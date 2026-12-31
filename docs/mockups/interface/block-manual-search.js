// The search of the manual: what it looks into, read from the files of web/manual/ in the two
// languages, so that every window searches the real texts; what it finds, the names first, then the
// texts; and its results, under the field of block-manual.js.

const MANUAL_FILES = ["your-first-program", "commands", "indentation-and-blocks", "conditions", "loops", "variables", "functions", "conventions", "errors", "the-map"];

// The words of the interface around the results, in the two languages.
const MANUAL_SEARCH_WORDS = {
  en: { field: "Search the manual", manual: "Manual", texts: "In the explanations", count: count => `${count} ${count === 1 ? "result" : "results"}`,
    nothing: letters => `Nothing in the manual for “${letters}”.`, attempt: "Try the name of a command, such as <code>forward</code>, or a word such as <i>loop</i>." },
  fr: { field: "Rechercher", manual: "Manuel", texts: "Dans les explications", count: count => `${count} ${count === 1 ? "résultat" : "résultats"}`,
    nothing: letters => `Rien dans le manuel pour « ${letters} ».`, attempt: "Essaie le nom d’une commande, comme <code>forward</code>, ou un mot comme <i>boucle</i>." },
};

// ——— What the search looks into ———

// A text of the Markdown without its links nor its marks, its words of code kept between backticks.
const manualPlain = text => text.replace(/\{#[^}]*\}/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replaceAll("**", "").trim();

// The entry of 2. Commands that a name opens (`start_painting(couleur)`), the one section drawn in full.
const manualTarget = name => MANUAL_COMMANDS.flatMap(({ entries }) => entries)
  .find(({ names }) => names.some(one => one.split("(")[0] === name.replaceAll("`", "").split("(")[0]))?.id;

// The anchors of a heading, as its address names them: the one written after it (`{#move}`), a name of the
// language each (`front_is_clear()`), or its words joined.
const manualAnchors = heading => {
  const written = heading.match(/\{#([^}]*)\}/)?.[1];
  const names = /^(`[^`]*`\s*)+$/.test(heading) ? heading.match(/`[^`]*`/g) : [heading];
  return written ? [written] : names.map(name => name.toLowerCase().replace(/`|\([^)]*\)/g, "").replace(/[^\p{L}\d_]+/gu, "-").replace(/^-|-$/g, ""));
};

// What a file holds, in its order: its section (depth 0), its parts (1) and their entries (2), each with
// its names, the paragraphs and the lists it says; neither the code of its examples nor its tables, whose
// rows lead to the parts and to the entries that say the same.
function manualRead(markdown, number) {
  const items = [];
  let section, part;
  for (const line of markdown.replace(/^```[^]*?^```$/gm, "").split("\n")) {
    const heading = line.match(/^(#+) (.*)$/);
    if (heading) {
      const depth = heading[1].length - 1;
      const title = manualPlain(heading[2]);
      if (depth === 0) section = `${number}. ${title}`;
      if (depth === 1) part = title;
      // An entry of several names: a word of code each, one after the other.
      const names = depth === 0 ? [section] : depth === 2 && /^(`[^`]*`\s*)+$/.test(title) ? title.match(/`[^`]*`/g) : [title];
      items.push({ number, anchors: manualAnchors(heading[2]), depth, section, part, names, texts: [], target: number === 2 && depth === 2 ? manualTarget(names[0]) : undefined });
    } else if (line.trim() && !line.startsWith("|")) {
      items.at(-1).texts.push(manualPlain(line.replace(/^(-|\d+\.) /, "")));
    }
  }
  return items;
}

const MANUAL_INDEX = { en: [], fr: [] };
// The files themselves, by language, in the order of the sections: the drawer shows their texts.
const MANUAL_MARKDOWN = { en: [], fr: [] };
// The first section is named as the documentation of a package names its own (the owner, 2026-12-31, over *Your
// first program*); in French, *Premiers pas* is the first level. Its files take the name when
// the drawer is coded, and this goes.
const MANUAL_FIRST_TITLE = { en: "Getting started", fr: "Prise en main" };
const manualTextsLoaded = Promise.all(Object.keys(MANUAL_INDEX).map(language =>
  Promise.all(MANUAL_FILES.map((name, index) => fetch(`../../web/manual/${language}/${name}.md`)
    .then(answer => answer.ok ? answer.text() : "")
    .then(markdown => index === 0 ? markdown.replace(/^# .*/, `# ${MANUAL_FIRST_TITLE[language]}`) : markdown)
    .then(markdown => { MANUAL_MARKDOWN[language][index] = markdown; return manualRead(markdown, index + 1); })))
    .then(files => { MANUAL_INDEX[language] = files.flat(); })))
  // Opened as a file, the page says so (page.js) and finds nothing.
  .catch(() => {});

// ——— What it finds ———

// A text as the search compares it, as long as itself: in lowercase, without its accents, an underscore
// read as a space, the two apostrophes the same.
const manualFold = text => Array.from(text, letter => {
  const folded = letter.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace("_", " ").replace("’", "'").replace(/\s/, " ");
  return folded.length === letter.length ? folded : letter;
}).join("");

// The endings that a word loses to be looked for in the texts, so that `ramasser` finds *ramasse* and
// `boucles`, *boucle*; three letters stay at least, and under four what follows them in the text must be an
// ending too: *murs* finds *mur*, *this* never *third* (chosen by the owner on 2026-12-25, over the word as it
// is typed, which would miss `pick_up()` for *ramasser*).
const MANUAL_ENDINGS = { fr: ["yer", "ees", "ant", "er", "ir", "re", "es", "ez", "ee", "e", "s", "x"], en: ["ing", "ed", "es", "e", "s"] };
const manualStem = (word, language) => {
  const ending = MANUAL_ENDINGS[language].find(one => word.endsWith(one) && word.length - one.length >= 3);
  return ending ? word.slice(0, -ending.length) : word;
};

const manualHasLetters = word => /[\p{L}\d]/u.test(word);

// Where `word` starts the words of `text`, both folded: the letters they share. A sign (`%`) lies anywhere
// in the words of code.
function manualPlaces(text, word, language) {
  if (!manualHasLetters(word)) return [...text.matchAll(new RegExp(RegExp.escape?.(word) ?? word.replace(/[^\w\s]/g, "\\$&"), "g"))].map(({ index }) => [index, index + word.length]);
  const stem = manualStem(word, language);
  const places = [];
  for (let at = text.indexOf(stem); at >= 0; at = text.indexOf(stem, at + 1)) {
    if (at > 0 && manualHasLetters(text[at - 1])) continue;
    const rest = text.slice(at + stem.length).match(/^[\p{L}\d]*/u)[0];
    if (stem !== word && stem.length < 4 && !text.startsWith(word, at) && rest && !MANUAL_ENDINGS[language].includes(rest)) continue;
    let end = at + stem.length;
    while (end - at < word.length && text[end] === word[end - at]) end += 1;
    places.push([at, end]);
  }
  return places;
}

// The shortest stretch of `text`, its words of code between backticks, that holds a place of every word, as its places.
function manualNearest(text, words, language) {
  const folded = manualFold(text.replaceAll("`", ""));
  const code = text.split("`").map((piece, index) => index % 2 ? manualFold(piece) : " ".repeat(piece.length)).join("");
  const all = words.map(word => manualPlaces(manualHasLetters(word) ? folded : code, word, language));
  if (!all.length || all.some(places => !places.length)) return null;
  const spans = all.flat().map(([from]) => all.map(places => places.find(([start]) => start >= from)))
    .filter(found => found.every(Boolean));
  const length = found => Math.max(...found.map(([, end]) => end)) - Math.min(...found.map(([start]) => start));
  return spans.reduce((best, found) => !best || length(found) < length(best) ? found : best, null);
}

// The results of `query`: a name that holds every word typed, wherever it lies in it, side by side if it
// can; then, for the parts and the entries not found by a name, a paragraph that holds, at the start of
// its words, every word typed that the name lacks. A word of one or two letters is only looked for in the
// names: in the texts, `if` and `à` are everywhere.
function manualFind(query, language) {
  // The sign that ends a sentence (*tourner ?*) is left out, unless it is typed alone.
  const letters = query.normalize("NFC").trim();
  const typed = manualFold((letters.replace(/[\s.?!…]+$/, "") || letters).replace(/\s+/g, " "));
  const words = [...new Set(typed.split(" "))];
  const long = words.filter(word => word.length > 2 || !manualHasLetters(word));
  const found = [];
  for (const item of MANUAL_INDEX[language]) {
    const byName = item.names.flatMap(name => {
      const text = manualFold(name.replaceAll("`", ""));
      const at = text.indexOf(typed);
      if (at >= 0) return [{ ...item, name, marks: [[at, at + typed.length]] }];
      return words.every(word => text.includes(word)) ? [{ ...item, name, marks: words.map(word => [text.indexOf(word), text.indexOf(word) + word.length]) }] : [];
    });
    if (byName.length) { found.push(...byName); continue; }
    const name = item.names.join(", ");
    const heading = manualFold(name.replaceAll("`", ""));
    // Its names together: `red yellow` for *red, yellow, blue*, whose commas are never found.
    if (words.some(manualHasLetters) && words.every(word => heading.includes(word))) {
      found.push({ ...item, name, marks: words.map(word => [heading.indexOf(word), heading.indexOf(word) + word.length]) });
      continue;
    }
    if (!long.length) continue;
    const others = long.filter(word => !heading.includes(word));
    for (const text of item.texts) {
      const places = manualNearest(text, others.length ? others : long, language);
      if (!places) continue;
      found.push({ ...item, name, marks: long.filter(word => heading.includes(word)).map(word => [heading.indexOf(word), heading.indexOf(word) + word.length]), text, places });
      break;
    }
  }
  return { names: found.filter(({ text }) => !text), texts: found.filter(({ text }) => text) };
}

// ——— How it shows ———

// A text from its letter `from` to its letter `to`, its words of code (between backticks) in the font of
// the code, its `marks` on a translucent amber: one mark around the letters found, across words and code,
// so that two marks side by side never darken where their edges meet.
function manualMarked(text, marks, from = 0, to = Infinity) {
  const draw = (start, end) => {
    let offset = 0;
    return text.split("`").map((piece, index) => {
      const first = offset;
      offset += piece.length;
      const cut = piece.slice(Math.max(start, first) - first, Math.max(end - first, 0)).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
      return cut && index % 2 ? `<code>${cut}</code>` : cut;
    }).join("");
  };
  let html = "", at = from;
  for (const [start, end] of [...marks].sort(([a], [b]) => a - b)) {
    if (start < at) continue;
    html += `${draw(at, start)}<mark>${draw(start, end)}</mark>`;
    at = end;
  }
  return html + draw(at, to);
}

// How many letters a text found shows before the first ones found, when its sentence starts further.
const MANUAL_TEXT_LEAD = 24;

// The sentence of a text found, from its start, or from the words just before the letters found when they
// come too far in it; until its end, which the two lines of the result cut (chosen by the owner on
// 2026-12-25, over the name alone, one line, where `turn_left()` and `turn_right()` say the same, and the
// whole sentence, too long in a list).
function manualExcerpt({ text, places }) {
  const plain = text.replaceAll("`", "");
  const first = Math.min(...places.map(([start]) => start)), last = Math.max(...places.map(([, end]) => end));
  const sentence = [...plain.slice(0, first).matchAll(/[.!?] /g)].reduce((_, { index }) => index + 2, 0);
  const end = plain.slice(last).search(/[.!?]( |$)/);
  let from = sentence;
  if (first - sentence > MANUAL_TEXT_LEAD) {
    from = plain.indexOf(" ", first - MANUAL_TEXT_LEAD) + 1;
    if (from > first || from === 0) from = first;
  }
  return `${from > sentence ? "… " : ""}${manualMarked(text, places, from, end < 0 ? Infinity : last + end + 1)}`;
}

// Whether a name is a word of code alone, drawn in the font of the code.
const manualIsCode = name => /^`[^`]*`$/.test(name);

// The place that a result opens: its section, and its anchor for a part or an entry (`5#while`).
const manualResultPlace = ({ depth, number, anchors, name }) => depth === 0 ? `${number}`
  : `${number}#${anchors.find(anchor => anchor === manualAnchors(name)[0]) ?? anchors[0]}`;

// The results: their number, the names, then the texts, in the order of the manual, each under its place:
// the manual for a section, its section for a part, its section and its part for an entry (chosen by the
// owner on 2026-12-10, over the results drawn as the list of the sections, easier to read and to move in).
function manualResults(query, picked = 0, language = "en") {
  const words = MANUAL_SEARCH_WORDS[language];
  const { names, texts } = manualFind(query, language);
  if (!names.length && !texts.length) return `<div class="manual-none"><img src="world-elements/daylight/logo-disappointed.svg" height="52" alt=""><p>${words.nothing(query.trim())}</p><span>${words.attempt}</span></div>`;
  const placeOf = item => [[words.manual], [item.section], [item.section, item.part]][item.depth];
  let index = -1;
  const list = found => [...new Set(found.map(item => placeOf(item).join(" › ")))].map(place => {
    const here = found.filter(item => placeOf(item).join(" › ") === place);
    return `<div class="manual-place">${placeOf(here[0]).map(name => manualMarked(name, [])).join("<i> › </i>")}</div>${here.map(item => {
      index += 1;
      return `<a class="manual-result ${manualIsCode(item.name) ? "is-code" : ""} ${index === picked ? "is-chosen" : ""}" ${item.target ? `data-target="${item.target}"` : ""} data-place="${manualResultPlace(item)}">${manualMarked(item.name, item.marks)}${
        item.text ? `<span class="manual-excerpt">${manualExcerpt(item)}</span>` : ""}</a>`;
    }).join("")}`;
  }).join("");
  return `<div class="manual-count">${words.count(names.length + texts.length)}</div>${list(names)}${texts.length ? `<div class="manual-in-texts ${names.length ? "" : "is-first"}">${words.texts}</div>${list(texts)}` : ""}`;
}
