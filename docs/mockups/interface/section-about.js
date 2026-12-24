// Section: the panel About Stepwise (step 27d), from the signature of the title screen and from the
// last row of the menu Help.
SECTIONS.push(["About Stepwise", () => `
  <p class="motion-intro">Who made Stepwise, the address of their website and how it is shared. It opens from the wordmark of Sylent, at the bottom of the title screen, and from the last row of the menu <b>Help</b>. It rises 10 pixels as it fades in, in 200 milliseconds, and its veil with it, where the other panels are there at once.</p>
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, live: hover the wordmark at the bottom, then click it</span>${titleWindow({ returning: true })}</div>
    <div class="page-slot"><span>1280 × 720, the wordmark under the pointer: 14 pixels high rather than 12, in the color of the text</span>${titleWindow({ returning: true, signed: "is-hovered" })}</div>
    <div class="page-slot"><span>1280 × 720, the last row of the menu Help, on a level</span>${readyWindow({ header: { menu: "Help" }, overlay: appMenu("Help", { hovered: 6 }) })}</div>
    <div class="page-slot"><span>1280 × 720, the panel it opens</span>${readyWindow({ overlay: appAbout() })}</div>
  </div>`]);
