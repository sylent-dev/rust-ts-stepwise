// The banner of the storage refused: one line across the whole width, under the header of the home
// screen, of the level screen and of the sandbox. The manual, which has no header and saves nothing,
// shows none.
// × hides it until the next visit. Pale amber, without icon: the color says it is a warning.
const appStorageBanner = () => `<div class="app-banner" role="status">
  <span>Your progress cannot be saved in this browser and will be lost when you close or reload this page.</span>
  <button type="button" title="Hide until the next visit">${ICONS.close(14)}</button>
</div>`;

// A click on × hides the banner of its window, the screen taking back its place.
document.addEventListener("click", event => {
  const close = event.target.closest?.(".app-banner button");
  if (!close) return;
  const screen = close.closest(".app-window");
  close.closest(".app-banner").remove();
  screen.classList.remove("has-banner");
});
