// Open: what All levels does under the pointer, at the top of the section of the success panel.
// Its tone at rest is the tone of the header under the pointer, so it needs an effect of its own.
// Removed once decided, the effect chosen going into block-success.js and block-success.css.

// The path of the levels, drawn by the effect path alone: its stones, joined by dots.
const levelsHoverIcon = () => chosen.hover === "path"
  ? `<svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true"><path d="M3 11 8 4l5 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="1.2 2.4" stroke-linecap="round"/><circle cx="3" cy="11" r="2.2" fill="currentColor"/><circle cx="8" cy="4" r="2.2" fill="currentColor"/><circle cx="13" cy="10" r="2.2" fill="currentColor"/></svg>`
  : "";
const levelsHoverClass = () => `levels-hover-${chosen.hover}`;

const LEVELS_HOVERS = {
  tone: "<b>One tone further</b>: the tone of All levels goes one step further toward the text. Stay on this level takes the tone of All levels, and the two merge.",
  amber: "<b>An amber veil</b>: the soft amber of a value that has just changed, on both buttons, a hint of the main button above them. The two never merge.",
  line: "<b>An amber line</b>: the words underlined in amber, the paint of the main button, on both buttons, which keep their tone. The two never merge.",
  path: "<b>The path lights up</b>: the stones of the path of the levels, in the gray of a weak text, turn amber. Stay on this level takes the tone of All levels, and the two merge.",
};

const successHoverOpen = () => `
  <h3>Open: All levels under the pointer (the tab Hover)</h3>
  <p class="motion-intro">Without a line between them, <b>Stay on this level</b> keeps the tone of the header, and <b>All levels</b> takes the tone of the header under the pointer (decided on 2026-12-05). Under the pointer, it needs an effect of its own, and <b>Stay on this level</b> under the pointer, which took that tone, may need one too. ${LEVELS_HOVERS[chosen.hover]} Each button of the page also answers the real pointer.</p>
  <div class="page-row">
    <div class="page-slot"><span>At rest</span><div class="app-window success-board">${appSuccess(SUCCESS_SAMPLE)}</div></div>
    <div class="page-slot"><span>Stay on this level under the pointer</span><div class="app-window success-board">${appSuccess({ ...SUCCESS_SAMPLE, hovered: "stay" })}</div></div>
    <div class="page-slot"><span>All levels under the pointer</span><div class="app-window success-board">${appSuccess({ ...SUCCESS_SAMPLE, hovered: "levels" })}</div></div>
  </div>`;
