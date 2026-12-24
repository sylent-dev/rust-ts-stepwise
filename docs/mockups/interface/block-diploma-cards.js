// Three licences that are cards: the one the owner chose, straight; a whole sheet; and one to cut out.

// The front of the card, 960 × 605 pixels, in the proportions of a card of a wallet (85.6 × 54 mm).
const cardFront = (texts, name, font, style = "") => `<div class="lic-card" style="${style}">
  <div class="lic-head"><span style="${lineStyle(texts.title, font.title, 50, 760)}">${texts.title}</span>${logoOf(60)}</div>
  ${photoOf(232, "position:absolute;left:40px;top:142px")}
  <div class="lic-fields" style="left:312px;top:136px;width:608px">
    ${nameField(texts, name, font.name, 58, 600)}
    ${field(texts.since, texts.date)}${field(texts.until, texts.next)}
    ${field(texts.vehicle, texts.robot)}${field(texts.number, numberOf(name))}
    <div class="lic-field is-wide"><small>${texts.drives}</small><p class="lic-chips">${wordChips()}</p></div>
  </div>
  <div class="lic-machine">${machineLines(name)}</div>
  <div style="position:absolute;right:40px;bottom:14px">${seal(116)}</div>
</div>`;

// Its back: the chapters as the categories of vehicles, and what to do in case of a bug.
const cardBack = (texts, font, style = "") => `<div class="lic-card is-back" style="${style}">
  <div class="lic-head"><span style="${lineStyle(texts.categories, font.title, 40, 760)}">${texts.categories}</span>${logoOf(50)}</div>
  <ol class="lic-table">${texts.chapters.map((chapter, index) => `<li><b>${"ABCDEFGHIJK"[index]}</b>${pictogram(index)}<span>${chapter}</span></li>`).join("")}</ol>
  <div class="lic-bug"><b>${texts.bug}</b>${texts.steps.map((step, index) => `<span><u>${index + 1}</u>${step}</span>`).join("")}</div>
</div>`;

DIPLOMA_LOOKS.straight = {
  title: "13 · The card, straight", says: "The licence you chose, straight, larger, with the photo of the learner; the robot stays in the header.",
  fonts: { title: "bricolage", name: "bricolage" },
  draw: (texts, name, font) => drawing(`${floorOf({ cell: SHEET.height / 6, x: 32 })}${paintStroke("M-70 350H1200", 112)}`)
    + cardFront(texts, name, font, "left:81.5px;top:62px") + words(0, 706, SHEET.width, texts.small, "text-align:center;font-size:20px"),
};

// The sheet itself is the card, with its numbered fields and its categories, as the licences of cars.
DIPLOMA_LOOKS.sheet = {
  title: "14 · The whole sheet", says: "The sheet is the licence: numbered fields as on a real one, and the eleven chapters as the categories of vehicles, each with its small drawing.",
  fonts: { title: "fredoka", name: "fredoka" },
  draw(texts, name, font) {
    const numbered = (index, label, value) => `<div class="lic-field"><em>${index}</em><small>${label}</small><b>${value}</b></div>`;
    return drawing(floorOf({ cell: 88, x: 34, y: 30, base: "#fff6df", ink: "#8a5a00" }))
      + `<div class="lic-band"><span style="${lineStyle(texts.title, font.title, 58, 860)}">${texts.title}</span>${logoOf(78)}</div>
      ${photoOf(254, "position:absolute;left:52px;top:158px;border:6px solid #fff;box-shadow:0 3px 12px #8a5a0040")}
      <div class="lic-fields is-numbered" style="left:352px;top:152px;width:716px">
        <div class="lic-field is-name"><em>1</em><small>${texts.name}</small><b style="${lineStyle(name, font.name, 72, 672)}">${safeText(name)}</b></div>
        ${numbered(2, texts.since, texts.date)}${numbered(3, texts.until, texts.next)}
        ${numbered(4, texts.vehicle, texts.robot)}${numbered(5, texts.by, texts.issuer)}
        ${numbered(6, texts.must, texts.reads)}${numbered(7, texts.number, numberOf(name))}
      </div>
      <ol class="lic-categories">${texts.chapters.map((chapter, index) => `<li><b>${"ABCDEFGHIJK"[index]}</b>${pictogram(index)}<span>${chapter}</span><code>${DIPLOMA_WORDS[index]}</code></li>`).join("")}</ol>`
      + words(0, 752, SHEET.width, texts.small, "text-align:center;font-size:16px;color:#6b4700");
  },
};

DIPLOMA_LOOKS.pocket = {
  title: "15 · For the pocket", says: "The card large, to show, and the same one in its real size, front and back, to cut out, to fold and to keep in a wallet.",
  fonts: { title: "bricolage", name: "bricolage" },
  draw(texts, name, font) {
    const real = 323.5 / 960; // 85.6 mm
    return drawing(`${floorOf({ cell: SHEET.height / 6, x: 32 })}${paintStroke("M-70 262H1200", 96)}`)
      + cardFront(texts, name, font, "zoom:.76;left:60px;top:46px")
      + `<ol class="lic-pocket"><li class="is-title" style="${lineStyle(texts.pocketTitle, font.title, 34, 250)}">${texts.pocketTitle}</li>${texts.pocket.map((step, index) => `<li><u>${index + 1}</u>${step}</li>`).join("")}</ol>
      <div class="lic-cut"><svg viewBox="0 0 28 20" aria-hidden="true"><circle cx="5" cy="5" r="3.5"/><circle cx="5" cy="15" r="3.5"/><path d="M8 7L26 17M8 13L26 3"/></svg><i></i>
        ${cardFront(texts, name, font, `zoom:${real};left:0;top:0;border-radius:0`)}${cardBack(texts, font, `zoom:${real};left:960px;top:0;border-radius:0`)}</div>`
      + brand("left:832px;top:92px") + words(832, 340, 250, texts.said, "font-size:20px;text-wrap:wrap") + words(760, 700, 330, texts.small, "font-size:16px");
  },
};
