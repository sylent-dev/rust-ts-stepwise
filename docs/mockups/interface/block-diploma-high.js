// Two looks at a high temperature: the way of the robot through the sheet, and fresh paint that runs.

// The robot comes in at the top, turns twice as on the map, and changes its paint in the turns.
DIPLOMA_LOOKS.way = {
  title: "7 · The way", says: "High temperature. The robot crosses the whole sheet and turns twice; each row of its way carries a text, in the three paints of the game, which meet in the middle of a cell as on the map.",
  fonts: { title: "lilita", name: "lilita" },
  draw(texts, name, font) {
    const cell = SHEET.height / 3;
    const [left, right] = [991 - 3 * cell, 991];
    const [first, second, third] = [cell / 2, 1.5 * cell, 2.5 * cell];
    const width = 134;
    const flat = path => `<path d="${path}" fill="none" stroke-width="${width}" stroke-linejoin="round" stroke="`;
    return drawing(`${sheetFloor(cell, right - cell / 2, 0)}
      ${flat(`M${left} ${second + cell / 2 - 1}V${third}H${right}`)}${PAINTS.blue}"/>
      ${flat(`M${right} ${first + cell / 2 - 1}V${second}H${left}V${second + cell / 2}`)}${PAINTS.yellow}"/>
      ${flat(`M-70 ${first}H${right}V${first + cell / 2}`)}${PAINTS.red}"/>
      ${line(texts.title, { font: font.title, size: 104, x: 64, middle: first, fill: "#fff" })}
      ${line(name, { font: font.name, size: 82, room: 750, x: left - 26, middle: second })}
      ${graduate(right, third - 8, 250)}`)
      + words(left - 26, third - 36, 640, texts.said, "font-size:24px;color:#fff") + brand(64, cell - 14, "font-size:26px")
      + words(left + 100, 2 * cell - 16, 330, texts.date, "color:var(--diploma-weak)");
  },
};

// A pot of yellow poured over the sheet, which runs down in drips, as the ink of the title screen.
DIPLOMA_LOOKS.fresh = {
  title: "8 · Fresh paint", says: "High temperature. A whole pot of yellow, which runs as the ink of the title screen, and the name as large as it can be.",
  fonts: { title: "bagel", name: "bagel" },
  draw(texts, name, font) {
    const drips = [[38, 80, 24], [92, 34, 18], [212, 46, 22], [262, 104, 17], [392, 28, 24], [505, 60, 19], [560, 112, 25], [648, 44, 18], [716, 232, 28], [768, 92, 17], [850, 30, 22], [968, 26, 20], [1040, 52, 18], [1088, 196, 24]];
    const edge = 446;
    return drawing(`${sheetFloor(SHEET.height / 6, 0, 0)}
      ${runny(`<g fill="${PAINTS.yellow}" stroke="${PAINTS.yellow}" stroke-linecap="round"><rect x="-60" y="-60" width="1243" height="${edge + 60}" stroke="none"/>${drips.map(([x, length, thick]) =>
        `<path d="M${x} ${edge - 40}V${edge + length}" stroke-width="${thick}"/><circle cx="${x}" cy="${edge + length}" r="${thick * 0.72}" stroke="none"/><ellipse cx="${x}" cy="${edge}" rx="${thick * 1.7}" ry="13" stroke="none"/>`).join("")}</g>`)}
      ${line(texts.title, { font: font.title, size: 62, x: 60, middle: 150, fill: "#fff" })}
      ${line(name, { font: font.name, size: 190, room: 1003, x: 60, middle: 296 })}
      ${graduate(934, 640, 236)}`)
      + brand(60, 52) + words(60, 600, 560, texts.said, "font-size:24px") + words(60, 686, 500, texts.date, "color:var(--diploma-weak)");
  },
};
