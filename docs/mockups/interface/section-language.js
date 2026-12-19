// Section: the choice of the language, open (step 31a). The roadmap gives its two places (the owner,
// 2026-12-06): EN · FR in a corner of the title screen, and a row of the settings. The language of the
// browser is chosen by default; a change reloads the page, in every tab of Stepwise.

SECTIONS.push(["Choice of the language (open)", () => `
  <p class="motion-intro">Open: where <b>EN · FR</b> stands on the title screen, the tab <b>EN · FR on the title screen</b> at the top of the page. The code chosen in the color of the text and in bold, the other in gray; each says its language in its own language in its tip and to a screen reader (<i>English</i>, <i>Français</i>). Click <b>FR</b>: in the application, the page reloads in French. The settings get a row <b>Language</b>, first, its two segments named in their own language.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the title screen, at rest</span>${titleWindow({ language: true })}</div>
    <div class="page-slot"><span>1280 × 720, the settings opened from the title screen: the row Language</span>${titleWindow({ language: true, settings: true, overlay: appSettings({ language: true }) })}</div>
  </div>`]);
