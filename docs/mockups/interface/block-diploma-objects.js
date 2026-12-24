// Three licences that are objects: the old one in paper, the badge around the neck, and the one on the road.

// The robot writes in the dotted lines by hand, and its stamp overlaps the photo.
DIPLOMA_LOOKS.paper = {
  title: "16 · The old one, in paper", says: "The licence of a grandparent: three panels of folded paper, filled in by hand, the photo stapled and stamped.",
  fonts: { title: "bricolage", name: "caveat" },
  draw(texts, name, font) {
    const hand = `font-family:'Caveat Brush'`;
    const written = (label, value) => `<div class="paper-line"><small>${label}</small><b style="${hand}">${value}</b></div>`;
    return drawing(floorOf({ cell: SHEET.height / 6, x: 32 }))
      + `<div class="paper">
        <div class="paper-panel">
          <h4>${texts.bug}</h4><ol>${texts.steps.map(step => `<li>${step}</li>`).join("")}</ol>
          <h4>${texts.categories}</h4><div class="paper-pictos">${PICTOGRAMS.map((_, index) => `<span>${pictogram(index)}<b>${"ABCDEFGHIJK"[index]}</b></span>`).join("")}</div>
        </div>
        <div class="paper-panel is-middle">
          ${logoOf(84)}<strong style="${lineStyle(texts.title, font.title, 34, 300)}">${texts.title}</strong><small>stepwise</small>
          <div class="paper-lines">${written(texts.number, numberOf(name))}${written(texts.since, texts.date)}${written(texts.vehicle, texts.robot)}${written(texts.must, texts.reads)}</div>
        </div>
        <div class="paper-panel is-photo">
          ${photoOf(236, "margin:0 auto;border:7px solid #fff;box-shadow:0 2px 8px #6b470055")}
          <svg class="paper-staple" viewBox="0 0 30 8"><path d="M2 6V2H28V6" fill="none" stroke="#8c96a4" stroke-width="2.5"/></svg>
          <svg class="paper-stamp" viewBox="0 0 160 160"><g fill="none" stroke="#2459d6" stroke-width="4"><path d="M80 6L144 43V117L80 154L16 117V43z"/><path d="M80 18L133.5 49V111L80 142L26.5 111V49z" stroke-width="2"/><rect x="50" y="46" width="60" height="50" rx="15"/><rect x="58" y="56" width="44" height="19" rx="9.5" fill="#2459d6" stroke="none"/><path d="M69 84q11 8 22 0" stroke-linecap="round"/></g><text x="80" y="122" text-anchor="middle" fill="#2459d6" style="font:700 17px 'Source Code Pro'">70 / 70</text></svg>
          <div class="paper-line is-name"><small>${texts.name}</small><b style="${lineStyle(name, font.name, 46, 296)}">${safeText(name)}</b></div>
          <div class="paper-line"><small>${texts.signature}</small><b></b></div>
        </div>
      </div>`
      + words(0, 742, SHEET.width, texts.small, "text-align:center;font-size:17px");
  },
};

DIPLOMA_LOOKS.badge = {
  title: "17 · The badge", says: "The pass of a pilot, held by a strap that is the paint of the robot; the photo is the largest of all, and the title takes the rest of the sheet.",
  fonts: { title: "lilita", name: "lilita" },
  draw: (texts, name, font) => drawing(`${floorOf({ cell: SHEET.height / 6, x: 32 })}${paintStroke("M132 -90L296 96L460 -90", 62)}`)
    + `<div class="badge"><i class="badge-hole"></i>
        <div class="badge-head">${logoOf(44)}<span>${texts.driver}</span></div>
        ${photoOf(266, "margin:0 auto")}
        <b class="badge-name" style="${lineStyle(name, font.name, 48, 372)}">${safeText(name)}</b>
        <p>${texts.date}</p><div class="lic-chips">${["repeat", "if", "while", "let"].map((word, index) => `<i><u>${"ABCD"[index]}</u>${word}</i>`).join("")}</div>
      </div>`
    + words(584, 138, 490, texts.title, `font:${fontOf(font.title)[1]} 92px/.98 '${fontOf(font.title)[0]}';text-wrap:wrap`)
    + words(584, 452, 470, texts.said, "font-size:23px") + words(584, 574, 470, texts.small, "color:var(--diploma-weak);font-size:19px")
    + brand("left:584px;top:664px") + `<div style="position:absolute;right:58px;top:628px">${seal(124)}</div>`,
};

// The signs of the road, which speak the language: 70, `break`, `if`, `repeat`.
DIPLOMA_LOOKS.road = {
  title: "18 · On the road", says: "The robot drives on a road, its paint behind it, under road signs that speak the language: 70 for the levels, a stop that says break.",
  fonts: { title: "baloo", name: "baloo" },
  draw(texts, name, font) {
    const sign = (x, y, face, word) => `<g transform="translate(${x} ${y})"><path d="M0 0V${610 - y}" stroke="#8c96a4" stroke-width="9"/>${face}${word ? `<text y="7" text-anchor="middle" fill="#fff" style="font:700 22px 'Source Code Pro'">${word}</text>` : ""}</g>`;
    const octagon = radius => Array.from({ length: 8 }, (_, index) => [Math.cos((index + 0.5) * Math.PI / 4), Math.sin((index + 0.5) * Math.PI / 4)].map(value => (value * radius).toFixed(1)).join(",")).join(" ");
    return drawing(`${floorOf({ cell: SHEET.height / 6, x: 32 })}
      <rect y="600" width="1123" height="194" fill="#444c5a"/><path d="M0 604H1123M0 790H1123" stroke="#fff" stroke-width="5"/><path d="M0 697H1123" stroke="#fff" stroke-width="7" stroke-dasharray="54 40"/>
      ${paintStroke("M-60 697H860", 56)}
      ${sign(850, 128, `<circle r="68" fill="#fff" stroke="${PAINTS.red}" stroke-width="19"/><text y="19" text-anchor="middle" fill="${INK}" style="font:800 54px Manrope">70</text>`)}
      ${sign(1016, 226, `<polygon points="${octagon(70)}" fill="${PAINTS.red}" stroke="#fff" stroke-width="6"/>`, "break")}
      ${sign(850, 400, `<path d="M0 -70L72 54H-72z" fill="#fff" stroke="${PAINTS.red}" stroke-width="15" stroke-linejoin="round"/><text y="38" text-anchor="middle" fill="${INK}" style="font:700 40px 'Source Code Pro'">if</text>`)}
      ${sign(1016, 452, `<circle r="64" fill="${PAINTS.blue}" stroke="#fff" stroke-width="6"/>`, "repeat")}
      ${picture("robot-shadow", 858, 703, 178, 90).replace("<image", '<image opacity=".3"')}${picture("robot", 864, 697, 178, 90)}${picture("eyes-lit", 864, 697, 178, 90)}`)
      + cardFront(texts, name, font, "zoom:.73;left:66px;top:88px")
      + words(66, 538, 700, texts.small, "font-size:19px");
  },
};
