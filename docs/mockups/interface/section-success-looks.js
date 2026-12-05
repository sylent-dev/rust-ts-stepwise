// Open: the looks of the success panel, at the top of its section. Every word that the program
// uses is listed (decided on 2026-12-05); how they look, and how the two other buttons stand apart
// from each other, are compared here in four temperatures: normal, high, explosive, and for fun.
// Removed once decided, the look chosen going into block-success.js.

// The levels of the samples, the words that their solutions use, in the order the program first
// writes them, and the words that each level brings (its column New).
const LOOK_SAMPLES = {
  red: { number: 9, level: "Red carpet", used: ["start_painting()", "red", "repeat", "forward()", "stop_painting()"], brought: ["start_painting()", "stop_painting()", "red"], lines: 6, steps: 14, next: "10. Sunny square" },
  garland: { number: 42, level: "Garland", maps: "its 3 maps passed", used: ["let", "=", "while", "front_is_clear()", "forward()", "+", "if", "%", "==", "start_painting()", "blue", "else", "yellow", "stop_painting()"], brought: ["%", "=="], lines: 9, steps: 61, next: "43. Blue dots" },
  longer: { number: 62, level: "The longer side", maps: "its 3 maps passed", used: ["function", "let", "=", "while", "front_is_clear()", "forward()", "+", "return", "turn_left()", "parameters", "repeat", "if", ">", "else if", "==", "start_painting()", "red", "stop_painting()"], brought: [], lines: 24, steps: 97, next: "63. Cinnamon roll" },
};
// The last level of the game, which has no next level.
const LOOK_LAST = { number: 68, level: "Escape the maze", maps: "its 3 maps passed", used: ["while", "true", "if", "front_is()", "red", "break", "right_is_clear()", "turn_right()", "forward()", "else if", "front_is_clear()", "else", "turn_left()"], brought: [], lines: 10, steps: 143 };

const USED_COMMENT = "<span># You used</span>";
const usedWord = (word, extra = "") => `<i class="is-${usedKind(word)}${extra}">${word}</i>`;
const usedWords = (used, extra) => used.map(word => usedWord(word, extra)).join("");
// The index of each word, for what comes one after another.
const usedIndexed = used => used.map((word, index) => `<i class="is-${usedKind(word)}" style="--i:${index}">${word}</i>`).join("");

// The kinds of words, for the looks that sort them.
const USED_KINDS = [["keyword", "Keywords"], ["function", "Functions"], ["value", "Values"], ["plain", "Signs"]];
const PAINTS = { red: "var(--paint-red)", yellow: "var(--paint-yellow)", blue: "var(--paint-blue)" };
const ROBOT_IMG = '<img src="world-elements/daylight/robot.svg" alt="">';

// A drawing above each word of the inventory: the robot for its functions, a drop of paint for a
// color, the sign itself, braces for a keyword.
const inventoryGlyph = word => {
  const kind = usedKind(word);
  if (kind === "function") return `<b class="inv-robot">${ROBOT_IMG}</b>`;
  if (word in PAINTS) return `<b class="inv-paint" style="background:${PAINTS[word]}"></b>`;
  if (kind === "plain" && word !== "parameters") return `<b class="inv-sign">${word}</b>`;
  return '<b class="inv-brace">{ }</b>';
};

// The lines of a piece of the editor: the comment, then the words, at most about 40 characters a line.
const editorLines = used => {
  const lines = [[]];
  for (const word of used) {
    const line = lines[lines.length - 1];
    if (line.join(" ").length + word.length > 40) lines.push([word]);
    else line.push(word);
  }
  return lines;
};

const USED_LOOKS = {
  plain: { tier: "Normal", label: "Colored words", text: "The first drawing: the words of the editor, in its colors, on the tint of the bubble of the goal.",
    draw: used => `<div class="used-code">${USED_COMMENT}<div>${usedWords(used)}</div></div>` },
  chips: { tier: "Normal", label: "Chips", text: "Each word on its chip, in the colors of the editor and the size of the code, as a word in a sentence.",
    draw: used => `<div class="used-code used-chips">${USED_COMMENT}<div>${usedWords(used)}</div></div>` },
  dark: { tier: "Normal", label: "Chips of the column New", text: "The dark of the column New, and its chips without colors: the bubble of the goal and the success panel say the words alike.",
    draw: used => `<div class="used-code used-dark">${USED_COMMENT}<div>${usedWords(used)}</div></div>` },

  lit: { tier: "High", label: "The new ones lit", text: "Chips, those the level brought ringed in the cyan of New, first: what the learner has just learned stands out.",
    draw: (used, brought) => {
      const fresh = used.filter(word => brought.includes(word));
      return `<div class="used-code used-chips used-lit">${USED_COMMENT}<div>${usedWords(fresh, " is-new")}${usedWords(used.filter(word => !fresh.includes(word)))}</div></div>`;
    } },
  editor: { tier: "High", label: "A piece of the editor", text: "The words as a few lines of code, numbered, on the tone of the editor, the comment on the lit line.",
    draw: used => `<div class="used-editor"><div class="is-lit"><b>1</b><span class="is-comment"># You used</span></div>${editorLines(used).map((line, index) =>
      `<div><b>${index + 2}</b><span>${usedWords(line)}</span></div>`).join("")}</div>` },
  kinds: { tier: "High", label: "By kind", text: "Every word, sorted: the keywords, the functions, the values, the signs, each kind on its line.",
    draw: used => `<div class="used-code used-chips used-kinds">${USED_COMMENT}${USED_KINDS.map(([kind, name]) => {
      const words = used.filter(word => usedKind(word) === kind);
      return words.length === 0 ? "" : `<p><small>${name}</small><span>${usedWords(words)}</span></p>`;
    }).join("")}</div>` },

  stickers: { tier: "Explosive", label: "Stickers", text: "Each word a sticker, a little askew, its edge in its color; they are stuck one after another once the head has landed.",
    draw: used => `<div class="used-code used-stickers">${USED_COMMENT}<div>${usedIndexed(used)}</div></div>` },
  stones: { tier: "Explosive", label: "The trail of the robot", text: "The words as stones of the home screen, joined by the amber dots of the path, the robot at the end of it.",
    draw: used => `<div class="used-code used-stones">${USED_COMMENT}<div>${usedWords(used)}<em>${ROBOT_IMG}</em></div></div>` },
  falling: { tier: "Explosive", label: "They fall in", text: "The words fall from the top, one after another, and land with the squash of the head.",
    draw: used => `<div class="used-code used-chips used-falling">${USED_COMMENT}<div>${usedIndexed(used)}</div></div>` },

  inventory: { tier: "Fun", label: "Inventory", text: "The slots of an inventory: the robot over its functions, a drop over a color, the sign itself, braces over a keyword.",
    draw: used => `<div class="used-code used-inventory">${USED_COMMENT}<div>${used.map(word =>
      `<i class="is-${usedKind(word)}">${inventoryGlyph(word)}<span>${word}</span></i>`).join("")}</div></div>` },
  receipt: { tier: "Fun", label: "The receipt", text: "A receipt of the robot's shop: each word on its line, its kind at the end, the lines and the steps as the total.",
    draw: (used, brought, panel) => `<div class="used-receipt"><div class="receipt-paper"><p class="receipt-head">STEPWISE ROBOT CO.<br>LEVEL ${panel.number} · ${panel.level.toUpperCase()}</p><ul>${used.map(word =>
      `<li><span>${word}</span><small>${USED_KINDS.find(([kind]) => kind === usedKind(word))[1].toLowerCase().replace(/s$/, "")}</small></li>`).join("")}</ul><p class="receipt-total"><span>${panel.lines} LINES</span><span>${panel.steps} STEPS</span></p><p class="receipt-head">THANK YOU, COME AGAIN!</p></div></div>` },
  says: { tier: "Fun", label: "The robot says it", text: "The robot thanks the learner in a bubble of its own, as it says the title in the bubble of the goal: the words it learned.",
    draw: used => `<div class="used-says"><img src="../../web/static/favicon.svg" alt=""><p><span>You taught me</span> ${used.map(word => usedWord(word)).join(" ")}</p></div>` },
};

// The bottom of the panel: the main button, then the two others. The last level of the game has no
// next level: All levels is the main button, Stay on this level the other.
const stayIcon = ICONS.arrowLeft(14);
const levelsIcon = `<svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true"><path d="M3 11 8 4l5 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="1.2 2.4" stroke-linecap="round"/><circle cx="3" cy="11" r="2.2" fill="currentColor"/><circle cx="8" cy="4" r="2.2" fill="currentColor"/><circle cx="13" cy="10" r="2.2" fill="currentColor"/></svg>`;
const mainText = next => next ? `Next level: ${next}` : "All levels";
const keyCap = key => `<kbd class="text-key">${key}</kbd>`;
const mainButton = (next, inner = `<span>${mainText(next)}</span>`) => `<button type="button" class="goal-go">${inner}</button>`;
const otherNames = next => next ? ["Stay on this level", "All levels"] : ["Stay on this level"];
const otherIcon = name => name === "All levels" ? levelsIcon : stayIcon;

// The little drawings of the cards: a few lines of code, and the path of the levels.
const cardCode = '<span class="card-code"><i style="width:60%"></i><i style="width:80%;margin-left:10px"></i><i style="width:45%;margin-left:10px"></i></span>';
const cardPath = `<span class="card-path"><i></i><i></i><i class="is-here">${ROBOT_IMG}</i><i></i></span>`;

const BUTTON_LOOKS = {
  divider: { tier: "Normal", label: "A line between", text: "The band of the first drawing, a thin line between the two.",
    draw: next => `${mainButton(next)}<div class="success-others others-divider">${otherNames(next).map(name => `<button type="button">${name}</button>`).join("")}</div>` },
  chips: { tier: "Normal", label: "Two buttons", text: "Two buttons of the application, apart, on the band under the main button.",
    draw: next => `${mainButton(next)}<div class="others-chips">${otherNames(next).map(name => `<button type="button" class="app-chip">${name}</button>`).join("")}</div>` },
  icons: { tier: "Normal", label: "Icons", text: "The line between, and an icon each: an arrow back to the code, the stones of the path of the levels.",
    draw: next => `${mainButton(next)}<div class="success-others others-divider others-icons">${otherNames(next).map(name => `<button type="button">${otherIcon(name)}${name}</button>`).join("")}</div>` },

  keys: { tier: "High", label: "Their keys", text: "Each button with its key on its cap: Enter for the main one, Escape to stay. The learner sees how to go on without the mouse.",
    draw: next => `${mainButton(next, `<span>${mainText(next)}</span> ${keyCap("Enter")}`)}<div class="success-others others-divider others-keys">${otherNames(next).map(name =>
      `<button type="button">${name}${name.startsWith("Stay") ? ` ${keyCap("Esc")}` : ""}</button>`).join("")}</div>` },
  links: { tier: "High", label: "Two links", text: "Two links on the panel, above the main button, which stays alone along the bottom.",
    draw: next => `<div class="others-links">${otherNames(next).map(name => `<button type="button">${name}</button>`).join('<span aria-hidden="true">·</span>')}</div>${mainButton(next)}` },
  slate: { tier: "High", label: "Slate", text: "The slate of the links of the bubble of the goal, two slabs with a gap of the panel between them.",
    draw: next => `${mainButton(next)}<div class="others-slate">${otherNames(next).map(name => `<button type="button">${name}</button>`).join("")}</div>` },

  row: { tier: "Explosive", label: "Three in a row", text: "One row at the bottom: Stay on the left, the main button wide in the middle, All levels on the right.",
    draw: next => `<div class="others-row">${next ? `<button type="button">${stayIcon}<span>Stay</span></button>${mainButton(next)}<button type="button"><span>All levels</span>${levelsIcon}</button>` : `<button type="button">${stayIcon}<span>Stay</span></button>${mainButton(next)}`}</div>` },
  cards: { tier: "Explosive", label: "Two cards", text: "Two cards over the main button, each drawing where it leads: the code, the path of the levels. A card rises under the pointer.",
    draw: next => `<div class="others-cards">${otherNames(next).map(name => `<button type="button">${name === "All levels" ? cardPath : cardCode}<span>${name}</span></button>`).join("")}</div>${mainButton(next)}` },
  menu: { tier: "Explosive", label: "A menu", text: "The main button, then the others as rows of a menu of the header: their icon, their name, their key.",
    draw: next => `${mainButton(next)}<div class="others-menu">${otherNames(next).map(name =>
      `<button type="button">${otherIcon(name)}<span>${name}</span>${name.startsWith("Stay") ? "<kbd>Esc</kbd>" : ICONS.chevron(13)}</button>`).join("")}</div>` },

  arcade: { tier: "Fun", label: "Continue?", text: "The screen of an old console game: the choices one under the other, a blinking arrow on the chosen one, Press Enter.",
    draw: next => `<div class="others-arcade"><p>CONTINUE?</p>${[mainText(next), ...otherNames(next)].map((name, index) =>
      `<button type="button" class="${index === 0 ? "is-chosen" : ""}"><b>▶</b>${name}</button>`).join("")}<small>PRESS ENTER</small></div>` },
  signpost: { tier: "Fun", label: "Signpost", text: "A signpost at a crossing: the next level to the right, the code back to the left, the levels up the post.",
    draw: next => `<div class="others-signpost"><i class="post"></i>${next ? `<button type="button" class="sign is-up">All levels</button>` : ""}<button type="button" class="sign is-left">Stay on this level</button><button type="button" class="sign is-right${next ? "" : " is-levels"}">${next ? `Next level: ${next}` : "All levels"}</button></div>` },
  replies: { tier: "Fun", label: "Answer the robot", text: "The robot asks what now, and the learner answers with one of three replies, as in a chat.",
    draw: next => `<div class="others-replies"><p><img src="../../web/static/favicon.svg" alt=""><span>What now?</span></p><div>${[mainText(next), ...otherNames(next)].map((name, index) =>
      `<button type="button" class="${index === 0 ? "is-main" : ""}">${name}</button>`).join("")}</div></div>` },
};

const LOOK_TIERS = ["Normal", "High", "Explosive", "Fun"];

// One row per temperature, three panels each.
const lookRows = (looks, panelOf) => LOOK_TIERS.map(tier => `<h4 class="look-tier">${tier}</h4><div class="page-row">${Object.entries(looks)
  .filter(([, look]) => look.tier === tier).map(([key, look], index) =>
    `<div class="page-slot look-slot"><span><b>${look.label}</b> · ${look.text}</span><div class="app-window success-board">${panelOf(key)}</div></div>`).join("")}</div>`).join("");

const successLooksOpen = () => {
  const sample = LOOK_SAMPLES[chosen.sample];
  const ending = chosen.ending === "last" ? LOOK_LAST : sample;
  return `
  <h3>Open: the look of the words (the tab Level for the sample)</h3>
  <p class="motion-intro">Every word that the program uses, in the order it first writes them (decided on 2026-12-05). Twelve looks, three per temperature. The tab <b>Level</b> changes the level of every sample: <i>Red carpet</i> (5 words, all new on it), <i>Garland</i> (14, <code>%</code> and <code>==</code> new) and <i>The longer side</i> (18, the most of the game). <b>Replay the appearance</b> plays the panels again.</p>
  <button type="button" class="page-replay" onclick="replaySuccess()">Replay the appearance</button>
  ${lookRows(USED_LOOKS, key => appSuccess(sample, { words: key }))}
  <h3>Open: the two other buttons (the tab End for the last level)</h3>
  <p class="motion-intro"><b>Stay on this level</b> and <b>All levels</b> must read as two buttons. Twelve looks, three per temperature, each with the words as they are drawn now. The tab <b>End</b> shows the last level of the game, <i>Escape the maze</i>, which has no next level: <b>All levels</b> becomes the main button, <b>Stay on this level</b> the other one.</p>
  ${lookRows(BUTTON_LOOKS, key => appSuccess(ending, { buttons: key }))}`;
};
