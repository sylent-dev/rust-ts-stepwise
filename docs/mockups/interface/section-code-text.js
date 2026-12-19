// Section: the code of a text in Manrope, on a chip, and the keys of a command, each on its cap, in the
// column New of a goal (both decided on 2026-12-01, see Code in a message in docs/design-system.md; a text
// names no keys since 2026-12-18). They show in the bubble of the goal, on the color of the panels, the
// code in the details of the command menu, on the color of the bars, and in a paragraph of the manual, on
// its chip too, at 0.96 em rather than 0.92 (both decided on 2026-12-09): both themes side by side, each
// with its own tokens.

// The tokens of a theme as declarations on an element: the blocks of web/src/lib/styles/colors.css, the
// shared one first, whose tokens made of others (--chosen) are worked out again with the theme, then its
// own, so that both themes stand side by side whatever the tab Style says.
function themeTokens(theme) {
  const declarations = [];
  const walk = sheet => {
    for (const rule of sheet.cssRules) {
      if (rule.styleSheet) walk(rule.styleSheet);
      else if ([":root", `:root[data-theme=${theme}]`].includes(rule.selectorText?.replace(/["']/g, ""))) {
        for (const name of rule.style) declarations.push(`${name}:${rule.style.getPropertyValue(name)}`);
      }
    }
  };
  for (const sheet of document.styleSheets) walk(sheet);
  return declarations.join(";");
}

const CODE_TEXT_FLAG = {
  title: "The flag",
  goal: appText("Write the function `stripe(color, length)`, so that each call paints a stripe of that color and length."),
};
const CODE_TEXT_SQUARES = {
  title: "Small, medium, large",
  goal: appText("Write the function `square(side)`, so that each call paints a yellow square of that side."),
};
// A goal without code, and the keys of the command that its level brings, on their caps in the column New.
const CODE_TEXT_KEYS = {
  title: "Blue dots",
  goal: appText("Paint every third cell of the hall blue, up to the wall: the hall has a different length on each map."),
  commands: [["Toggle breakpoint", "F9"]],
};
const CODE_TEXT_ELSE_IF = {
  name: "else if",
  text: appText("After an `if`: runs its block when the conditions above are `false` and its own is `true`."),
  example: ["else if left_is_clear():", "    turn_left()"],
};

const CODE_TEXT_MANUAL = "Each line holds one instruction. Here, <code>forward()</code> moves the robot one cell forward, and <code>turn_right()</code> turns it a quarter turn to its right, on its cell. Both are <a>commands</a>: the next section lists them all.";

const codeTextTheme = theme => `<div class="code-text-theme is-${theme}" style="${themeTokens(theme)}">
  <span class="goal-board-title">${INTERFACE_STYLES[theme].title}</span>
  <div class="app-window code-text-manual"><article class="manual-text"><h2>One instruction per line</h2><p>${CODE_TEXT_MANUAL}</p></article></div>
  <div class="app-window goal-board">${appGoal(CODE_TEXT_FLAG)}</div>
  <div class="app-window goal-board">${appGoal(CODE_TEXT_SQUARES)}</div>
  <div class="app-window goal-board">${appGoal(CODE_TEXT_KEYS)}</div>
  <div class="app-window commands-board">${appCommandMenu({ category: "Control", groups: [[null, ["if", "else if", "else", "while", "repeat", "break"]]], chosen: "else if", details: CODE_TEXT_ELSE_IF, left: 0, top: 0 })}</div>
</div>`;

SECTIONS.push(["Code in a sentence, keys on their caps", () => `
  <div class="code-text-themes">${codeTextTheme("night-desk")}${codeTextTheme("day-desk")}</div>`]);
