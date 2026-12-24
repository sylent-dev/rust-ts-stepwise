// Section, open: where the title screen says the version (asked by the owner on 2026-12-24, after the
// first demo), chosen with the tabs Version at the top of the page.
SECTIONS.push(["To decide: the version on the title screen", () => `
  <p class="motion-intro">The tabs <b>Version</b>, at the top of the page, move it: <b>1</b>, the bottom right corner; <b>2</b>, beside <b>EN · FR</b>; <b>3</b>, under the signature. It is a text, not a button; the panel <i>About Stepwise</i>, beside it here, says it too, with the day the website was built.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the title screen</span>${titleWindow({ returning: true })}</div>
    <div class="page-slot"><span>1280 × 720, the panel About, opened from the title screen</span>${titleWindow({ returning: true, overlay: appAbout() })}</div>
  </div>`]);
