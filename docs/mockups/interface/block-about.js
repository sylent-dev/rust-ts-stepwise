// The panel About, over a veil, as the one of the shortcuts: who made Stepwise, right under its title,
// and how it is shared. The signature of the title screen and the last row of the menu Help open it;
// Escape, × or a click on the veil closes it. Decided on 2026-12-24: its one link is the website of the
// owner, a trainer, its address written in full beside their name, and isn't underlined; no link to the
// source code nor to the licenses. Then the version, and the day this website was built, since the number
// changes with a release alone, and the website with each change (the owner, 2026-12-24).
const VERSION = "0.1.0";
const appAbout = () => `<div class="app-veil"><div class="app-popup app-about">
  <div class="app-shortcuts-head"><b>About Stepwise</b><button type="button" title="Close">${ICONS.close(16)}</button></div>
  <p class="about-author">Made by <b>Sylent</b> · <a href="https://www.sylent.art/" target="_blank" rel="noopener">www.sylent.art</a></p>
  <p>The program is free software, and the levels and the drawings are shared under Creative Commons. No warranty.</p>
  <p class="about-version">Version ${VERSION} · 24 December 2026</p>
</div></div>`;

// Every title screen of the page is live: its signature opens the panel over its own window.
document.addEventListener("click", event => {
  const signature = event.target.closest?.(".title-signature");
  if (signature) signature.closest(".app-window").insertAdjacentHTML("beforeend", appAbout());
  const veil = event.target.closest?.(".title-window .app-veil");
  if (veil?.querySelector(".app-about") && (event.target === veil || event.target.closest(".app-shortcuts-head button"))) veil.remove();
});
