// The title screen, at /: the name of Stepwise, large, and one button, Play as long as no level has
// been opened, then Continue; both lead to the home screen. The gear of the settings in the top right
// corner, as on the level screen, and nothing else, so that the screen stays as light as it can: the
// sandbox and the manual are on the home screen (decided on 2026-12-06, over a menu of a game under
// Play and two rows of links). Its scene comes at step 21h4, from the sketches of the owner.

// `returning` shows Continue in place of Play, `settings` marks the gear as open, `banner` goes at the
// top of the screen and `overlay` over it.
function titleWindow({ returning = false, size = [1280, 720], banner = "", overlay = "", settings = false } = {}) {
  return `<div class="app-window title-window" style="width:${size[0]}px;height:${size[1]}px">
    ${banner}
    <div class="title-stage">
      <button type="button" class="app-gear title-gear ${settings ? "is-open" : ""}" title="Settings">${ICONS.gear(20)}</button>
      <div class="title-center">
        <h1 class="title-name">${appWordmark(size[0] > 1600 ? 120 : 96)}</h1>
        <button type="button" class="goal-go title-play"><span>${returning ? "Continue" : "Play"}</span></button>
      </div>
    </div>
    ${overlay}
  </div>`;
}
