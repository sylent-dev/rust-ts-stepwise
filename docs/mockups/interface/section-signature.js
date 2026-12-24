// Section, still open: the signature (step 27d), where Stepwise says who made it. The four places are
// compared with the tabs `signature` of page.js; the words of the panel About are a draft, decided
// after its place.

const SIGNATURE_SOURCE = "https://github.com/sylent-dev/rust-ts-stepwise";
const signatureLink = (label, address) => `<a class="signature-link" href="${address}" target="_blank" rel="noopener">${label}</a>`;

// The name in the corner of the title screen, as a painter signs a canvas; it opens the panel About.
const signatureMark = (hovered = false) => `<button type="button" class="signature-mark ${hovered ? "is-hovered" : ""}" title="About Stepwise">Sylent</button>`;

// The same words on one line, at the bottom of the title screen or of the settings.
const signatureLine = place => `<p class="signature-line ${place}">Made by ${signatureLink("Sylent", "https://sylent.art/")}, with Claude<span aria-hidden="true">·</span>${signatureLink("Source code", SIGNATURE_SOURCE)}</p>`;

// The panel About, over a veil, as the one of the shortcuts.
const signatureAbout = () => `<div class="app-veil"><div class="app-popup signature-about">
  <div class="app-shortcuts-head"><b>About Stepwise</b><button type="button" title="Close">${ICONS.close(16)}</button></div>
  <p>Made by ${signatureLink("Sylent", "https://sylent.art/")}, with Claude.</p>
  <p class="is-weak">The program is free software, and the levels and the drawings are shared under Creative Commons. No warranty.</p>
  <p class="signature-links">${signatureLink("Source code", SIGNATURE_SOURCE)}${signatureLink("Licenses", `${SIGNATURE_SOURCE}#license`)}</p>
</div></div>`;

const signatureHelpMenu = () => appDropdown(MENU_LEFT.Help, [...appMenuRows("Help"), null, ["About Stepwise"]], 6);

const signatureSlot = (text, content) => `<div class="page-slot"><span>${text}</span>${content}</div>`;
const signatureTitle = options => titleWindow({ returning: true, ...options });

// What each place shows, the window to look at first.
const SIGNATURE_PLACES = {
  1: () => [
    signatureSlot("Live: hover the name in the bottom right corner, then click it", signatureTitle({ signature: signatureMark() })),
    signatureSlot("The name under the pointer", signatureTitle({ signature: signatureMark(true) })),
    signatureSlot("The same panel from the menu Help, on a level", readyWindow({ header: { menu: "Help" }, overlay: signatureHelpMenu() })),
    signatureSlot("The panel, on a level", readyWindow({ overlay: signatureAbout() })),
  ],
  2: () => [
    signatureSlot("A line at the bottom of the title screen, its two links in sight", signatureTitle({ signature: signatureLine("is-title") })),
  ],
  3: () => [
    signatureSlot("The title screen, as it is today", signatureTitle()),
    signatureSlot("The line at the foot of the settings, which open from every screen", signatureTitle({ settings: true, overlay: signatureSettings() })),
  ],
  4: () => [
    signatureSlot("The title screen, as it is today", signatureTitle()),
    signatureSlot("The last row of the menu Help, on a level", readyWindow({ header: { menu: "Help" }, overlay: signatureHelpMenu() })),
    signatureSlot("The panel it opens", readyWindow({ overlay: signatureAbout() })),
  ],
};

// The settings with the line at their foot, after Clear all progress.
function signatureSettings() {
  const panel = document.createElement("template");
  panel.innerHTML = appSettings();
  panel.content.querySelector(".app-settings").insertAdjacentHTML("beforeend", signatureLine("is-settings"));
  return panel.innerHTML;
}

SECTIONS.push(["Signature (step 27d, to decide)", () => `
  <p class="motion-intro">Who made Stepwise, and the link to its source code: where they stand. The tabs <b>Signature</b>, at the top of the page, change the place. The words of the panel are a draft: they are decided next.</p>
  <div class="page-row">${SIGNATURE_PLACES[chosen.signature]().join("")}</div>`]);

// The live window: the name opens the panel over its own window, × or the veil closes it.
document.addEventListener("click", event => {
  const mark = event.target.closest?.(".signature-mark");
  if (mark) mark.closest(".app-window").insertAdjacentHTML("beforeend", signatureAbout());
  const veil = event.target.closest?.(".title-window .app-veil");
  if (veil?.querySelector(".signature-about") && (event.target === veil || event.target.closest(".app-shortcuts-head button"))) veil.remove();
});
