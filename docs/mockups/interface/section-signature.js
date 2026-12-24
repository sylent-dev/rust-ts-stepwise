// Section, still open: the signature at the bottom of the title screen (step 27d), whose height is
// tuned with the slider of page.js, and the panel About that it opens, whose words are a draft.
const signatureSlot = (text, content) => `<div class="page-slot"><span>${text}</span>${content}</div>`;

SECTIONS.push(["Signature (step 27d, to decide)", () => `
  <p class="motion-intro">The wordmark of Sylent, in the middle of the bottom of the title screen: hover it, then click it. The slider <b>Height of the signature</b>, at the top of the page, changes it everywhere. The same panel opens from the last row of the menu <b>Help</b>. The words of the panel are a draft: they are decided next.</p>
  <div class="page-row">
    ${signatureSlot("1280 × 720, live: hover the signature, then click it", titleWindow({ returning: true }))}
    ${signatureSlot("1280 × 720, the signature under the pointer", titleWindow({ returning: true, signed: "is-hovered" }))}
    ${signatureSlot("1280 × 720, the last row of the menu Help, on a level", readyWindow({ header: { menu: "Help" }, overlay: appMenu("Help", { hovered: 6 }) }))}
    ${signatureSlot("1280 × 720, the panel it opens", readyWindow({ overlay: appAbout() }))}
    ${signatureSlot("1920 × 1080", titleWindow({ returning: true, size: [1920, 1080] }))}
  </div>`]);
