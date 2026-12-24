// Two looks at an explosive temperature: the caps in the air, and the name painted on a real map.

// A splash of paint: threads thrown around a pool, which the filter flows together.
function splash(x, y, radius, color, seed, thickness = 1) {
  const threads = Array.from({ length: 17 }, (_, index) => {
    const angle = (index + titleRandom(seed + index) * 0.8) / 17 * 2 * Math.PI;
    const away = radius * (0.78 + titleRandom(seed + index + 40) * 0.72);
    const thick = radius * (0.07 + titleRandom(seed + index + 80) * 0.13) * thickness;
    const [endX, endY] = [x + Math.cos(angle) * away, y + Math.sin(angle) * away];
    const [dropX, dropY] = [x + Math.cos(angle) * away * 1.24, y + Math.sin(angle) * away * 1.24];
    return `<path d="M${x} ${y}L${endX} ${endY}" stroke-width="${thick}"/><circle cx="${endX}" cy="${endY}" r="${thick}" stroke="none"/>${index % 3 ? "" : `<circle cx="${dropX}" cy="${dropY}" r="${thick * 0.8 + 5}" stroke="none"/>`}`;
  }).join("");
  return runny(`<g fill="${color}" stroke="${color}" stroke-linecap="round"><circle cx="${x}" cy="${y}" r="${radius * 0.74}" stroke="none"/>${threads}</g>`, 6);
}

// The letters of a word, each hopping on its own.
function hoppingLetters(text, { font, size, middle, x, fill, edge }) {
  const [family, weight] = fontOf(font);
  const gap = size * 0.05;
  const widths = [...text].map(letter => measureLine(letter, font, size).width + gap);
  const { capital } = measureLine(text, font, size);
  let left = x - widths.reduce((sum, width) => sum + width, 0) / 2;
  return [...text].map((letter, index) => {
    const center = left + widths[index] / 2;
    left += widths[index];
    const hop = (index % 2 ? 1 : -1) * (6 + titleRandom(index + 5) * 14);
    return `<text x="${center}" y="${middle + capital / 2 + hop}" text-anchor="middle" transform="rotate(${(titleRandom(index + 21) - 0.5) * 20} ${center} ${middle})" fill="${fill}" stroke="${edge}" stroke-width="${size * 0.13}" stroke-linejoin="round" paint-order="stroke" style="font:${weight} ${size}px '${family}'">${letter}</text>`;
  }).join("");
}

DIPLOMA_LOOKS.toss = {
  title: "9 · Caps in the air", says: "Explosive. The end of the school year: the robot throws its cap, the paints of the game splash everywhere, and the name rides a wave of paint.",
  fonts: { title: "titan", name: "titan" },
  draw(texts, name, font) {
    const caps = [[96, 92, 92, -24], [262, 250, 74, 18], [350, 78, 60, -12], [778, 92, 70, 22], [896, 268, 92, -16], [1040, 104, 104, 14], [66, 372, 64, 30], [1064, 430, 70, -28]];
    const wave = "M96 634C300 540 430 700 610 634S930 560 1030 622";
    const size = Math.min(62, fittedSize(name, font.name, 62, 800));
    const [family, weight] = fontOf(font.name);
    const id = `diploma-wave-${sheetsDrawn += 1}`;
    return drawing(`${sheetFloor(SHEET.height / 6, 32, 0)}
      ${splash(214, 176, 128, PAINTS.blue, 11)}${splash(930, 200, 142, PAINTS.red, 57)}${splash(1010, 706, 92, PAINTS.blue, 131)}${splash(92, 716, 88, PAINTS.red, 173)}
      ${splash(561, 262, 258, PAINTS.yellow, 3, 0.55)}
      ${caps.map(([x, y, width, turn]) => picture("graduation-cap", x, y, width, turn, width * 38 / 72)).join("")}
      ${picture("logo", 561, 302, 226, -7)}
      ${picture("graduation-cap", 604, 84, 206, 15, 206 * 38 / 72)}
      ${hoppingLetters(texts.title.toUpperCase(), { font: font.title, size: 122, middle: 482, x: 561, fill: "#fff", edge: INK })}
      <path id="${id}" d="${wave}" fill="none" stroke="${INK}" stroke-width="92" stroke-linecap="round"/>
      <text dy="${measureLine(name, font.name, size).capital / 2}" text-anchor="middle" fill="${PAINTS.yellow}" style="font:${weight} ${size}px '${family}'"><textPath href="#${id}" startOffset="50%">${safeText(name)}</textPath></text>`)
      + words(241, 704, 640, `${texts.said}<br><span style="color:var(--diploma-weak)">${texts.date}</span>`, "font-size:18px;line-height:1.4;text-align:center") + brand(904, 742, "font-size:24px;padding:8px 14px;border-radius:12px;background:var(--floor)");
  },
};

// The letters that the robot paints, on five rows of cells: the ways of its brush, from cell to cell.
const PAINTED_LETTERS = {
  A: "0,4 0,0 2,0 2,4|0,2 2,2", B: "0,4 0,0 1,0 1,2|0,2 2,2 2,4 0,4", C: "2,0 0,0 0,4 2,4", D: "1,0 0,0 0,4 1,4|1,0 1,1 2,1 2,3 1,3 1,4", E: "2,0 0,0 0,4 2,4|0,2 1,2",
  F: "2,0 0,0 0,4|0,2 1,2", G: "2,0 0,0 0,4 2,4 2,2 1,2", H: "0,0 0,4|2,0 2,4|0,2 2,2", I: "0,0 0,4", J: "2,0 2,4 0,4 0,3", K: "0,0 0,4|0,2 1,2|1,2 1,1 2,1 2,0|1,2 1,3 2,3 2,4",
  L: "0,0 0,4 2,4", M: "0,4 0,0 4,0 4,4|2,0 2,3", N: "0,0 0,4|0,1 1,1 1,2 2,2 2,3 3,3|3,0 3,4", O: "0,0 2,0 2,4 0,4 0,0", P: "0,4 0,0 2,0 2,2 0,2", Q: "0,0 2,0 2,3 0,3 0,0|1,3 1,4 2,4",
  R: "0,4 0,0 2,0 2,2 0,2|1,2 1,3 2,3 2,4", S: "2,0 0,0 0,2 2,2 2,4 0,4", T: "0,0 2,0|1,0 1,4", U: "0,0 0,4 2,4 2,0", V: "0,0 0,3 2,3 2,0|1,3 1,4", W: "0,0 0,4 4,4 4,0|2,1 2,4",
  X: "0,0 0,1 2,1 2,0|1,1 1,3|0,4 0,3 2,3 2,4", Y: "0,0 0,2 2,2 2,0|1,2 1,4", Z: "0,0 2,0 2,1 1,1 1,3 0,3 0,4 2,4", "-": "0,2 1,2", "'": "0,0 0,1", "’": "0,0 0,1",
};
// An accent, over the letter or under it: the sign that a decomposed letter carries.
const PAINTED_ACCENTS = { "\u0301": "1,-2 2,-2", "\u0300": "0,-2 1,-2", "\u0302": "0,-2 2,-2", "\u0308": "0,-2|2,-2", "\u0303": "0,-2 2,-2", "\u0327": "1,6" };

const cellsBetween = way => {
  const corners = way.split(" ").map(corner => corner.split(",").map(Number));
  return corners.slice(1).reduce((cells, [x, y]) => {
    let [atX, atY] = cells.at(-1);
    const added = [];
    while (atX !== x || atY !== y) { atX += Math.sign(x - atX); atY += Math.sign(y - atY); added.push([atX, atY]); }
    return [...cells, ...added];
  }, [corners[0]]);
};

DIPLOMA_LOOKS.level = {
  title: "10 · Your name is a level", says: "Explosive. A real map with its walls: the robot has painted the name, cell by cell, with the paints and the turns of the game. Type your own name above.",
  fonts: { title: "fredoka", name: "fredoka" },
  draw(texts, name, font) {
    // Each word on a line of its own, short ones together.
    const spelled = word => [...word.normalize("NFD").toUpperCase()].reduce((letters, sign) => {
      if (PAINTED_ACCENTS[sign]) letters.at(-1)?.accents.push(sign);
      else if (PAINTED_LETTERS[sign]) letters.push({ sign, accents: [] });
      return letters;
    }, []);
    const widthOf = letter => 1 + Math.max(...PAINTED_LETTERS[letter.sign].split(/[ |]/).map(cell => Number(cell.split(",")[0])));
    const lineWidth = letters => letters.reduce((sum, letter) => sum + widthOf(letter) + 1, -1);
    const separate = name.split(/\s+/).map(spelled).filter(letters => letters.length);
    const lines = separate.reduce((rows, word) => {
      const last = rows.at(-1);
      if (last && (last.width + word.length * 4 <= 27)) { last.words.push(word); last.width += 2 + lineWidth(word); }
      else rows.push({ words: [word], width: lineWidth(word) });
      return rows;
    }, []);
    const longest = Math.max(...lines.map(({ width }) => width), 12);
    // Seven rows for a line and its accents, the walls, four cells for the title and four for the texts.
    const cell = Math.min(SHEET.width / (longest + 5), (SHEET.height - 250) / (lines.length * 7 + 1), 36);
    const [columns, rows] = [Math.ceil(SHEET.width / cell), Math.ceil(SHEET.height / cell)];
    const grid = Array.from({ length: rows }, (_, y) => Array.from({ length: columns }, (_, x) => x === 0 || y === 0 || x === columns - 1 || y === rows - 1 ? "#" : "."));
    const links = [];
    const colors = ["y", "b", "r"];
    // In the middle of the room between the title and the texts.
    const above = Math.round((136 + (500 - lines.length * 7 * cell) / 2) / cell) + 2;
    let painted = 0;
    let end = [2, 2];
    lines.forEach(({ words: lineWords, width }, row) => {
      let x = Math.floor((columns - width) / 2);
      const y = above + row * 7;
      lineWords.forEach((word, index) => {
        if (index) x += 1;
        for (const letter of word) {
          const ways = [...PAINTED_LETTERS[letter.sign].split("|"), ...letter.accents.flatMap(accent => PAINTED_ACCENTS[accent].split("|"))];
          for (const way of ways) {
            const cells = cellsBetween(way).map(([atX, atY]) => [x + atX, y + atY]);
            for (const [atX, atY] of cells) if (grid[atY]?.[atX] === ".") grid[atY][atX] = colors[painted % 3];
            links.push(...pathLinks(...cells.map(at => at.join(","))));
          }
          painted += 1;
          x += widthOf(letter) + 1;
        }
      });
      end = [Math.min(x, columns - 2), y + 4];
    });
    const map = appMap(grid.map(row => row.join("")), { [end.join(",")]: { robot: "east", lit: "success" } }, cell, links);
    return `<div class="diploma-level" style="left:${(SHEET.width - columns * cell) / 2}px;top:${(SHEET.height - rows * cell) / 2}px">${map}</div>`
      + drawing(`${line(texts.title, { font: font.title, size: 66, x: 84, middle: 92 })}${graduate(1000, 108, 124)}`)
      + words(84, 640, 700, texts.said, "font-size:22px") + words(84, 712, 400, texts.date, "font-size:18px;color:var(--diploma-weak)") + brand(884, 700, "font-size:26px");
  },
};
