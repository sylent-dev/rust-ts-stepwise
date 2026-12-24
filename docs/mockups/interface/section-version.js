// Section, open: the font of the version on the title screen (asked by the owner on 2026-12-24), chosen with
// the lists at the top of the page: the three fonts that Stepwise already carries, the weights and the
// sizes of its design tokens.
SECTIONS.push(["To decide: the font of the version", () => `
  <p class="motion-intro">The lists <b>Version</b>, at the top of the page, change the version at once, in the bottom right corner of the title screen: its font, its weight and its size. The fonts are the three of Stepwise: another one would be a file to download on every visit, for a single line.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, the title screen: the version in the bottom right corner</span>${titleWindow({ returning: true })}</div>
  </div>`]);
