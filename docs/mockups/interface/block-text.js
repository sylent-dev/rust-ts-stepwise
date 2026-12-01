// A text of the interface in Manrope, marked as locales/en/levels.ftl marks it: its code between backticks,
// on a chip of its own (see Code in a message in docs/design-system.md), its commands between double
// asterisks, in bold, and a shortcut between double brackets, each key on its cap, a + between two of them
// (the application names the shortcut by its command and draws its keys; the mock-up writes the keys).
const appKeyCaps = keys => `<span class="text-keys">${keys.split("+").map(key => `<kbd class="text-key">${appKeyLabel(key)}</kbd>`).join('<span class="text-key-plus">+</span>')}</span>`;

const appText = text => text
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/`([^`]+)`/g, '<code class="text-code">$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  .replace(/\[\[([^\]]+)\]\]/g, (match, keys) => appKeyCaps(keys));
