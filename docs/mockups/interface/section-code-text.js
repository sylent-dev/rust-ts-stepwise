// Section: the code of a text in Manrope, on a chip, and a shortcut, each key on its cap (both decided on
// 2026-12-01, see Code in a message in docs/design-system.md). They show in the bubble of the goal, on
// the color of the panels, and the code in the details of the command menu, on the color of the bars:
// both themes side by side, each with its own tokens.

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

const CODE_TEXT_GARLAND = {
  title: "Garland",
  goal: appText("Paint the hall in stripes to the wall, from the cell in front of the robot: that cell yellow, the next blue, and so on. The hall has a different length on each map. `%` gives the remainder of a division, and `==` compares two values: `step % 2 == 0` is true when `step` is even."),
};
const CODE_TEXT_SQUARES = {
  title: "Small, medium, large",
  goal: appText("The program is written, its lines locked: it calls `square(2)`, `square(3)` and `square(4)`. Write the function above it, so that each call paints a yellow square of that side. `function square(side):` gives the function a parameter, `side`, and `-` subtracts."),
};
const CODE_TEXT_LINES = {
  title: "Mixed-up lines",
  goal: appText("Every line the robot needs is already written, in the wrong order. Put them back in order to bring it to the square: [[Alt+↑]] and [[Alt+↓]] move the line of the cursor."),
  commands: [["Move line up", appKeyLabel("Alt+↑")], ["Move line down", appKeyLabel("Alt+↓")]],
};
const CODE_TEXT_ELSE_IF = {
  name: "else if",
  text: appText("After an `if`: runs its block when the conditions above are `false` and its own is `true`."),
  example: ["else if left_is_clear():", "    turn_left()"],
};

const codeTextTheme = theme => `<div class="code-text-theme is-${theme}" style="${themeTokens(theme)}">
  <span class="goal-board-title">${INTERFACE_STYLES[theme].title}</span>
  <div class="app-window goal-board">${appGoal(CODE_TEXT_GARLAND)}</div>
  <div class="app-window goal-board">${appGoal(CODE_TEXT_SQUARES)}</div>
  <div class="app-window goal-board">${appGoal(CODE_TEXT_LINES)}</div>
  <div class="app-window commands-board">${appCommandMenu({ category: "Control", groups: [[null, ["if", "else if", "else", "while", "repeat", "break"]]], chosen: "else if", details: CODE_TEXT_ELSE_IF, left: 0, top: 0 })}</div>
</div>`;

SECTIONS.push(["Code and keys in a sentence", () => `
  <div class="code-text-themes">${codeTextTheme("night-desk")}${codeTextTheme("day-desk")}</div>`]);
