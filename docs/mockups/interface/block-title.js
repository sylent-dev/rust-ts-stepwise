// The title screen, at /: the name of Stepwise, large, and one button, Play as long as no level has
// been opened, then Continue; both lead to the home screen. The gear of the settings in the top right
// corner, as on the level screen, EN · FR beside it (step 31a), the signature at its bottom (step 27d), the
// version in the corner beside it (step 27j1), and nothing else, so that the screen stays as light as it can: the sandbox and the manual are on the home screen (decided on 2026-12-06,
// over a menu of a game under Play and two rows of links). Its scene is block-title-scene.js.

// `returning` shows Continue in place of Play, `settings` marks the gear as open, `banner` goes at the
// top of the screen and `overlay` over it. `scene` draws the screen as its scene starts, with the robot
// and the layer of its paint; the scene plays it (block-title-scene.js). `signed` marks
// the signature as under the pointer ("is-hovered").
function titleWindow({ returning = false, size = [1280, 720], banner = "", overlay = "", settings = false, scene = false, signed = "", journal = false } = {}) {
  return `<div class="app-window title-window ${scene ? "is-scene" : ""}" style="width:${size[0]}px;height:${size[1]}px">
    ${banner}
    <div class="title-stage">
      <div class="title-grid" aria-hidden="true"></div>
      <div class="title-center">
        <h1 class="title-name">${appWordmark(size[0] > 1600 ? 120 : 96)}</h1>
        <button type="button" class="goal-go title-play"><span>${returning ? "Continue" : "Play"}</span></button>
      </div>
      ${scene ? '<canvas class="title-paint" aria-hidden="true"></canvas><img class="title-robot" src="world-elements/daylight/robot.svg" alt=""><svg class="title-way" aria-hidden="true"><filter id="title-goo" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="7.55"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"/></filter><path/></svg>' : ""}
      <button type="button" class="app-gear title-gear ${settings ? "is-open" : ""}" title="Settings">${ICONS.gear(20)}</button>
      ${journal ? appJournalMark() : ""}
      ${titleLanguages()}
      ${titleSignature(signed)}
      ${titleVersion()}
    </div>
    ${overlay}
  </div>`;
}

// The choice of the language (step 31a), beside the gear (decided on 2026-12-20): the code of each
// language, the one chosen in the color of the text and in bold, the other in gray, a dot between
// them; each says its language in its own language to a screen reader and in its tip, so that a
// learner who doesn't read the one shown finds theirs. A click chooses the language: in the
// application, the page then reloads in it.
const TITLE_LANGUAGES = { en: ["EN", "English"], fr: ["FR", "Français"] };
function titleLanguages(current = "en") {
  return `<div class="title-languages" role="group" aria-label="Language">${Object.entries(TITLE_LANGUAGES).map(([key, [code, name]], index) =>
    `${index > 0 ? '<span aria-hidden="true">·</span>' : ""}<button type="button" lang="${key}" aria-label="${name}" title="${name}" aria-pressed="${key === current}">${code}</button>`).join("")}</div>`;
}
document.addEventListener("click", event => {
  const button = event.target.closest?.(".title-languages button");
  if (!button) return;
  button.parentElement.querySelectorAll("button").forEach(other => other.setAttribute("aria-pressed", other === button));
});

// The version, small and gray, told and not clicked; written in full (the owner, 2026-12-24, over v0.1.0).
const titleVersion = () => `<span class="title-version">Version ${VERSION}</span>`;

// The signature (step 27d): the wordmark of Sylent, the owner, from sylent.art, small and gray in the
// middle of the bottom of the screen, as a painter signs a canvas, the robot having just painted the
// name (decided on 2026-12-24, over the name in the corner, a line of links and the foot of the
// settings). It opens the panel About (block-about.js), and comes with Play at the end of the scene.
const titleSignature = (state = "") => `<button type="button" class="title-signature ${state}" title="About Stepwise" aria-label="Sylent, about Stepwise"><i aria-hidden="true"></i></button>`;
