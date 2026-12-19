// A text of the interface in Manrope, marked as locales/en/levels.ftl marks it: its code between backticks,
// on a chip of its own (see Code in a message in docs/design-system.md), and its commands between double
// asterisks, in bold. A text names no keys (decided on 2026-12-18): the keys of a command stand each on its
// cap, a + between two of them, under the command in the column New of a goal (block-goal.js), the
// application drawing them from the row of the command, the mock-up writing them.
const appKeyCaps = keys => `<span class="text-keys">${keys.split("+").map(key => `<kbd class="text-key">${appKeyLabel(key)}</kbd>`).join('<span class="text-key-plus">+</span>')}</span>`;

const appText = text => text
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/`([^`]+)`/g, '<code class="text-code">$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
