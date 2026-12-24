// Two licences from other worlds: the card of a club, at night, and the one of a game of the eighties.

DIPLOMA_LOOKS.night = {
  title: "19 · The night card", says: "The serious one, almost: a dark card with amber letters, the 16 tiles of a cell shining on it, and a large 70 behind.",
  fonts: { title: "unbounded", name: "unbounded" },
  draw: (texts, name, font) => drawing(floorOf({ cell: SHEET.height / 6, x: 32, base: "#171b21", ink: "#ffffff", strength: 0.6 }))
    + `<div class="lic-card is-night" style="left:81.5px;top:62px">
      ${drawing(`${floorOf({ cell: 121, base: "#222935", ink: "#ffb300", strength: 1.25 })}<text x="948" y="556" text-anchor="end" fill="#ffb300" opacity=".13" style="font:600 430px Fredoka">70</text>`, "0 0 960 605")}
      <div class="lic-head"><span style="${lineStyle(texts.title, font.title, 38, 740)}">${texts.title}</span>${logoOf(60)}</div>
      ${photoOf(252, "position:absolute;left:44px;top:146px;box-shadow:0 0 0 3px #ffb300")}
      <div class="lic-fields" style="left:344px;top:142px;width:580px">
        ${nameField(texts, name, font.name, 46, 572)}
        ${field(texts.since, texts.date)}${field(texts.until, texts.next)}
        ${field(texts.vehicle, texts.robot)}${field(texts.number, numberOf(name))}
        <div class="lic-field is-wide"><small>${texts.must}</small><b>${texts.reads}</b></div>
      </div>
      <div class="lic-night-foot"><p class="lic-chips">${wordChips()}</p></div>
    </div>` + words(0, 706, SHEET.width, texts.small, "text-align:center;font-size:19px;color:#98a3b2"),
};

DIPLOMA_LOOKS.game = {
  title: "20 · Driver 1", says: "The card of a driver in a game of the eighties: everything in squares, with its bars of skills.",
  fonts: { title: "press", name: "press" },
  draw: (texts, name, font) => drawing(floorOf({ cell: 112, x: 2, y: 5, base: "#2f3743", ink: "#ffffff", strength: 0.9 }))
    + `<div class="game">
      <div class="game-head"><span style="${lineStyle(texts.title, font.title, 34, 760)}">${texts.title}</span>${logoOf(54)}</div>
      ${photoOf(284, "position:absolute;left:42px;top:142px;border-radius:0;box-shadow:0 0 0 7px var(--diploma-ink)")}
      <div class="game-fields">
        <small>${texts.driver} 1</small><b style="${lineStyle(name, font.name, 42, 560)}">${safeText(name)}</b>
        ${texts.stats.map(([label, count]) => `<div class="game-stat"><span>${label}</span><i>${Array.from({ length: count }, (_, index) => `<u${index < 10 ? "" : ' class="is-more"'}></u>`).join("")}</i></div>`).join("")}
        <div class="game-stat"><span>${texts.bugs}</span><strong>${texts.many}</strong></div>
      </div>
      <div class="game-foot"><span>70/70</span><span>${texts.date}</span></div>
    </div>` + words(0, 738, SHEET.width, texts.small, "text-align:center;font:400 13px 'Press Start 2P';color:#c3cad3"),
};
