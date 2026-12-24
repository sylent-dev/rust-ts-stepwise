// Two calm looks: the stroke at the real proportions of the map, and a sheet with everything in its middle.

// The look the owner chose first (2026-12-24), to compare with the new ones.
DIPLOMA_LOOKS.stroke = {
  title: "2 · The stroke", says: "The one you chose, without its last sentence.",
  fonts: { title: "fredoka", name: "fredoka" },
  draw: (texts, name, font) => drawing(`${sheetFloor(56, 1, 5)}
      ${line(texts.title, { font: font.title, size: 92, x: 64, middle: 200 })}
      ${paintStroke("M-70 356H944", 132)}
      ${line(name, { font: font.name, size: 68, room: 740, x: 64, middle: 356 })}
      ${graduate(944, 356, 262)}`)
    + brand(64, 60) + words(64, 468, 640, texts.said, "font-size:25px") + words(64, 566, 600, texts.date, "color:var(--diploma-weak)"),
};

// Three rows of cells: the stroke is as wide for its cell as on the map, and the robot as large.
DIPLOMA_LOOKS.zoom = {
  title: "5 · The map, close", says: "Calm. The floor seen from very close, three cells high: the stroke has the proportions of the real one, and the 16 tiles of a cell show well.",
  fonts: { title: "fredoka", name: "fredoka" },
  draw(texts, name, font) {
    const cell = SHEET.height / 3;
    return drawing(`${sheetFloor(cell, 14, 0)}
      ${line(texts.title, { font: font.title, size: 116, x: 72, middle: 160 })}
      ${paintStroke("M-70 397H940", cell * STROKE / CELL)}
      ${line(name, { font: font.name, size: 66, room: 720, x: 74, middle: 397 })}
      ${graduate(940, 397, 268)}`)
      + words(74, 512, 680, texts.said, "font-size:26px") + words(74, 604, 500, texts.date, "color:var(--diploma-weak)") + brand(74, 696);
  },
};

// Everything in the middle, as a diploma is, the stroke as long as the name.
DIPLOMA_LOOKS.centered = {
  title: "6 · In the middle", says: "Calm. The most classic: the robot at the top, everything in the middle, and a stroke as long as the name.",
  fonts: { title: "baloo", name: "baloo" },
  draw(texts, name, font) {
    const half = Math.min(measureLine(name, font.name, 72).width, 800) / 2;
    return drawing(`${sheetFloor(SHEET.height / 6, SHEET.width / 2, 0)}
      ${graduate(561.5, 160, 210)}
      ${line(texts.title, { font: font.title, size: 96, x: 561.5, middle: 318, anchor: "middle" })}
      ${paintStroke(`M${561.5 - half} 449H${561.5 + half}`, 118)}
      ${line(name, { font: font.name, size: 72, room: 800, x: 561.5, middle: 449, anchor: "middle" })}`)
      + words(211, 542, 700, texts.said, "font-size:24px;text-align:center") + words(211, 630, 700, texts.date, "text-align:center;color:var(--diploma-weak)")
      + brand(0, 706, "width:100%;justify-content:center;font-size:24px");
  },
};
