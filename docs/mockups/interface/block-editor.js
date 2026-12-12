// The colors of the code: a small highlighter for the samples of the mock-up.
const CODE_KEYWORDS = new Set(["function", "let", "while", "repeat", "if", "else", "return", "break", "not", "and", "or"]);
const CODE_VALUES = new Set(["red", "yellow", "blue", "true", "false"]);

function highlightCode(line) {
  return line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/(#.*$)|(&lt;|"(?:[^"\\]|\\.)*")|\b(\d+)\b|\b([a-z_][a-z0-9_]*)\b(\()?/g,
    (match, comment, text, number, word, call) => {
      if (comment) return `<span class="code-comment">${comment}</span>`;
      if (text === "&lt;") return text;
      if (text) return `<span class="code-string">${text}</span>`;
      if (number) return `<span class="code-number">${number}</span>`;
      if (CODE_KEYWORDS.has(word)) return `<span class="code-keyword">${word}</span>${call ?? ""}`;
      if (CODE_VALUES.has(word)) return `<span class="code-value">${word}</span>${call ?? ""}`;
      return call ? `<span class="code-function">${word}</span>(` : word;
    });
}

// The three controls. `main` is the first one (run, pause or resume), `stepOff` greys Step while the
// program runs, `pale` is their look while the learner types, `tip` the index of the control hovered.
// Their shortcuts are in keys.js.
const CONTROL_MAIN = { run: ["play", "Run"], pause: ["pause", "Pause"], resume: ["play", "Resume"] };

function appControls({ main = "run", stepOff = false, pale = false, tip } = {}) {
  const [icon, name] = CONTROL_MAIN[main];
  const controls = [
    { icon, name, key: KEYS.run, kind: "is-main" },
    { icon: "step", name: "Step", key: KEYS.step, kind: stepOff ? "is-off" : "" },
    { icon: "reset", name: "Reset", key: KEYS.reset, kind: "", help: "Puts the map back. Your code stays." },
  ];
  return `<div class="app-controls ${pale ? "is-pale" : ""}">${controls.map((control, index) =>
    `<button type="button" class="app-control ${control.kind} ${index === tip ? "is-hovered" : ""}">${ICONS[control.icon](20)}<span class="app-tip"><b>${control.name}</b><kbd>${control.key}</kbd>${control.help ? `<small>${control.help}</small>` : ""}</span></button>`).join("")}</div>`;
}

// `next` is the line of the next step, `error` the line of an error while running, `breakpoints` the
// lines with a breakpoint. `underlines` lists { line, col, length, kind }: an error, or "long" for the
// dots past the 80th column; `hint` is the message shown on hover, { line, col, title, help, family,
// manual }, `manual` naming the place of the manual that its link opens (step 22e3).
// `controls` gives appControls. `state` and `tone` give the status bar (paused, failed, flash, passed),
// `errors` the number of errors, `steps` its counter, `cursor` its position. `selected` lists the lines
// selected and `caret` the place of the text cursor, { line, col }. `matches` lists the two
// parentheses of the pair that the cursor touches, { line, col }. `locked` lists the locked lines of
// the starting code, a padlock beside each (step 24c), `lit` the lines whose padlock lights up, and
// `start` numbers the first line shown.
// The bubble of an underline under the pointer: its sentences, after the family of an error, then the link
// of an error or of the advice of a long line to the manual.
const appHoverNote = (hint, style = "") => `<div class="app-popup app-hover-note" style="${style}">${appErrorWithManual(
  hint.family ? appErrorSentences(hint.title, hint.help, hint.family) : `<b>${hint.title}</b>${hint.help ? `<br>${hint.help}` : ""}`, hint.manual, hint.hover)}</div>`;
function appEditor({ lines, next, error, breakpoints = [], underlines = [], hint, controls, state, tone = "", errors, steps, cursor, selected = [], caret, matches = [], locked = [], lit = [], start = 1 }) {
  const row = (text, index) => {
    const number = index + start;
    const dot = breakpoints.includes(number) ? '<span class="app-breakpoint"></span>' : "";
    // A breakpoint stands beside the arrow of the next step, and beside the cross of an error
    // (decided on 2026-11-24, step 19a: a click in the margin of that line is seen).
    const mark = number === next ? dot + ICONS.next(13) : number === error ? dot + ICONS.close(13) : dot;
    const both = dot !== "" && (number === next || number === error);
    const kind = number === next ? "is-next" : number === error ? "is-error" : "";
    const marks = underlines.filter(underline => underline.line === number).map(underline =>
      `<span class="app-underline is-${underline.kind ?? "error"}" style="left:calc(14px + ${underline.col - 1}ch);width:${underline.length}ch"></span>`).join("");
    const note = hint?.line === number ? appHoverNote(hint, `left:calc(14px + ${hint.col - 1}ch)`) : "";
    const selection = selected.includes(number) ? `<span class="app-selection" style="width:${text.length + 1}ch"></span>` : "";
    const textCursor = caret?.line === number ? `<span class="app-caret" style="left:calc(14px + ${caret.col - 1}ch)"></span>` : "";
    const pair = matches.filter(match => match.line === number).map(match =>
      `<span class="app-match" style="left:calc(var(--space-12) + ${match.col - 1}ch)"></span>`).join("");
    const padlock = locked.includes(number) ? `<span class="app-padlock ${lit.includes(number) ? "is-lit" : ""}">${ICONS.padlock(14)}</span>` : "";
    return `<div class="app-line ${kind}"><div class="app-margin"><span class="app-mark ${both ? "has-both" : ""}">${mark}</span><span class="app-number">${number}</span>${padlock}</div><div class="app-text">${selection}${pair}${highlightCode(text)}${marks}${note}${textCursor}</div></div>`;
  };
  return `<div class="app-editor ${locked.length ? "has-locked" : ""}">
    <div class="app-code">
      <div class="app-ruler"></div>
      ${lines.map(row).join("")}
      ${appControls(controls)}
    </div>
    <div class="app-status ${tone ? `is-${tone}` : ""}">
      <b>${state}</b>
      ${errors ? `<span class="app-status-errors">${errors}</span>` : ""}
      <span class="app-steps">${steps} steps</span>
      <div class="app-speed"><span>Speed</span>${[1, 2, 3, 4, 5].map(speed => `<i class="${speed <= 3 ? "is-on" : ""}"></i>`).join("")}</div>
      <span class="app-cursor">${cursor}</span>
    </div>
  </div>`;
}
