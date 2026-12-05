// Open: how the two other buttons of the success panel stand apart from each other, at the top of
// its section, compared in four temperatures: normal, high, explosive, and for fun. Removed once
// decided, the look chosen going into block-success.js.

// A level with a next level, and the last level of the game, which has none.
const LOOK_NEXT = { number: 42, level: "Garland", maps: "its 3 maps passed", used: ["let", "=", "while", "front_is_clear()", "forward()", "+", "if", "%", "==", "start_painting()", "blue", "else", "yellow", "stop_painting()"], lines: 9, steps: 61, next: "43. Blue dots" };
const LOOK_LAST = { number: 68, level: "Escape the maze", maps: "its 3 maps passed", used: ["while", "true", "if", "front_is()", "red", "break", "right_is_clear()", "turn_right()", "forward()", "else if", "front_is_clear()", "else", "turn_left()"], lines: 10, steps: 143 };

const ROBOT_IMG = '<img src="world-elements/daylight/robot.svg" alt="">';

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

const successLooksOpen = () => `
  <h3>Open: the two other buttons (the tab End for the last level)</h3>
  <p class="motion-intro"><b>Stay on this level</b> and <b>All levels</b> must read as two buttons. Twelve looks, three per temperature, the words on their chips (decided on 2026-12-05). The tab <b>End</b> shows the last level of the game, <i>Escape the maze</i>, which has no next level: <b>All levels</b> becomes the main button, <b>Stay on this level</b> the other one.</p>
  ${lookRows(BUTTON_LOOKS, key => appSuccess(chosen.ending === "last" ? LOOK_LAST : LOOK_NEXT, key))}`;
