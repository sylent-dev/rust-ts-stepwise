// Open: the manual in a narrow window, from 800 pixels wide, where the other screens show their
// message (step 22c4b). Three ways for a window under about 900 pixels, the control "Narrow manual"
// at the top of the page; under 1024 pixels, the three agree: the name of an entry goes above it, as
// in the drawer, its example keeping its map beside its code.

// Under this width, a window of the manual is narrow: what changes there depends on the variant.
const MANUAL_NARROW_UNDER = 900;

// The rail of a folded column: ☰ unfolds the column over the text. Hidden in the other variants.
const MANUAL_FOLD_ICON = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const manualUnfold = () => `<button type="button" class="manual-unfold" title="Sections">${MANUAL_FOLD_ICON}</button>`;

document.addEventListener("click", event => {
  const side = event.target.closest?.(".manual-window.is-narrow .manual-side");
  if (!side) {
    // A click on the text folds the column again.
    event.target.closest?.(".manual-window")?.querySelector(".manual-side.is-unfolded")?.classList.remove("is-unfolded");
    return;
  }
  if (event.target.closest(".manual-unfold") || (!side.classList.contains("is-unfolded") && event.target.closest(".manual-search"))) {
    side.classList.add("is-unfolded");
    if (event.target.closest(".manual-search")) side.querySelector(".manual-search input")?.focus();
  } else if (event.target.closest(".manual-section, .manual-category")) side.classList.remove("is-unfolded");
});

SECTIONS.push(["Open: the manual in a narrow window", () => `
  <div class="page-row">
    <div class="page-slot"><span>1024 × 720, 2. Commands: the same in every variant, the name above its entry, the map beside the code</span>${manualWindow({ size: [1024, 720] })}</div>
    <div class="page-slot"><span>800 × 600, 2. Commands, opened from a level: the control Narrow manual, at the top of the page, compares three ways; scroll, play an example</span>${manualWindow({ size: [800, 600] })}</div>
    <div class="page-slot"><span>800 × 600, 9. Errors: scroll to an example with an error, its console across its width</span>${manualWindow({ size: [800, 600], open: 9 })}</div>
  </div>`]);
