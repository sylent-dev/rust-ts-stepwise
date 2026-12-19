// A text of the interface in Manrope, marked as locales/en/levels.ftl marks it: its code between backticks,
// on a chip of its own (see Code in a message in docs/design-system.md), and its commands between double
// asterisks, in bold. A text of a level names no keys (decided on 2026-12-18): the column New of its goal
// shows them (block-goal.js).

const appText = text => text
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/`([^`]+)`/g, '<code class="text-code">$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
