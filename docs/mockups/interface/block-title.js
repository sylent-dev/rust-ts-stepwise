// The title screen, at /: the name of Stepwise, large, and one button, Play as long as no level has
// been opened, then Continue; both lead to the home screen. Its scene comes at step 21h4, from the
// sketches of the owner. What else it holds is the open decision of the control "Title screen":
//   gear   — the gear of the settings alone, in a corner, as on the level screen;
//   menu   — a menu of a game under Play: Sandbox, Manual, Settings;
//   links  — the same three as a row of links under Play;
//   header — the three links of the header of the home screen, in the top right corner.

const TITLE_ITEMS = ["Sandbox", "Manual", "Settings"];

// The links of the corner and of the row, as the links of the header of the home screen.
const titleLinks = (className, settings) => `<nav class="${className}">${TITLE_ITEMS.map(item =>
  `<button type="button" class="app-menu ${settings && item === "Settings" ? "is-open" : ""}">${item}</button>`).join("")}</nav>`;

const TITLE_LAYOUTS = {
  gear: { corner: settings => `<button type="button" class="app-gear title-corner ${settings ? "is-open" : ""}" title="Settings">${ICONS.gear(20)}</button>`, under: () => "" },
  menu: { corner: () => "", under: settings => `<div class="title-menu">${TITLE_ITEMS.map(item =>
    `<button type="button" class="title-item ${settings && item === "Settings" ? "is-open" : ""}">${item}</button>`).join("")}</div>` },
  links: { corner: () => "", under: settings => titleLinks("title-links", settings) },
  header: { corner: settings => titleLinks("title-corner", settings), under: () => "" },
};

// `returning` shows Continue in place of Play, `settings` marks what opened the panel of the settings,
// `banner` goes at the top of the screen and `overlay` over it.
function titleWindow({ returning = false, size = [1280, 720], banner = "", overlay = "", settings = false } = {}) {
  const layout = TITLE_LAYOUTS[chosen.title];
  return `<div class="app-window title-window is-${chosen.title}" style="width:${size[0]}px;height:${size[1]}px">
    ${banner}
    <div class="title-stage">
      ${layout.corner(settings)}
      <div class="title-center">
        <h1 class="title-name">${appWordmark(size[0] > 1600 ? 120 : 96)}</h1>
        <button type="button" class="goal-go title-play"><span>${returning ? "Continue" : "Play"}</span></button>
        ${layout.under(settings)}
      </div>
    </div>
    ${overlay}
  </div>`;
}
