// The panel About, over a veil, as the one of the shortcuts: who made Stepwise, its license and its
// source code. The signature of the title screen and the last row of the menu Help open it; Escape, ×
// or a click on the veil closes it. Its words are a draft (step 27d).

const ABOUT_SOURCE = "https://github.com/sylent-dev/rust-ts-stepwise";
const aboutLink = (label, address) => `<a class="about-link" href="${address}" target="_blank" rel="noopener">${label}</a>`;

const appAbout = () => `<div class="app-veil"><div class="app-popup app-about">
  <div class="app-shortcuts-head"><b>About Stepwise</b><button type="button" title="Close">${ICONS.close(16)}</button></div>
  <p>Made by ${aboutLink("Sylent", "https://sylent.art/")}, with Claude.</p>
  <p class="is-weak">The program is free software, and the levels and the drawings are shared under Creative Commons. No warranty.</p>
  <p class="about-links">${aboutLink("Source code", ABOUT_SOURCE)}${aboutLink("Licenses", `${ABOUT_SOURCE}#license`)}</p>
</div></div>`;

// Every title screen of the page is live: its signature opens the panel over its own window.
document.addEventListener("click", event => {
  const signature = event.target.closest?.(".title-signature");
  if (signature) signature.closest(".app-window").insertAdjacentHTML("beforeend", appAbout());
  const veil = event.target.closest?.(".title-window .app-veil");
  if (veil?.querySelector(".app-about") && (event.target === veil || event.target.closest(".app-shortcuts-head button"))) veil.remove();
});
