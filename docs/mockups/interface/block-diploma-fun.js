// Two looks for fun: a licence to drive the robot, and the end screen of an arcade game.

DIPLOMA_LOOKS.licence = {
  title: "11 · The licence", says: "For fun. Not a diploma: a licence to drive a robot, with its photo, its vehicle, and what the learner drives with.",
  fonts: { title: "bricolage", name: "bricolage" },
  draw(texts, name, font) {
    const { licence } = texts;
    const plain = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]+/g, "<").slice(0, 29);
    const field = (label, value) => `<div><small>${label}</small><b>${value}</b></div>`;
    const fontStyle = (key, size) => `font:${fontOf(key)[1]} ${size}px/1.1 '${fontOf(key)[0]}'`;
    return drawing(`${sheetFloor(SHEET.height / 6, 32, 0)}${paintStroke("M-70 660H1200", 118)}${paintStroke("M960 -70V200", 58, PAINTS.blue)}${paintStroke("M150 -70V120", 58, PAINTS.red)}`)
      + `<div class="licence">
        <div class="licence-head"><span style="${fontStyle(font.title, fittedSize(licence.title, font.title, 46, 640))}">${licence.title}</span><img src="world-elements/daylight/logo.svg" alt=""></div>
        <div class="licence-photo"><img src="world-elements/daylight/logo-graduate.svg" alt=""></div>
        <div class="licence-fields">
          <div class="is-wide"><small>${licence.name}</small><b style="${fontStyle(font.name, fittedSize(name, font.name, 50, 540))}">${safeText(name)}</b></div>
          ${field(licence.vehicle, licence.robot)}${field(licence.since, texts.date)}
          <div class="is-wide"><small>${licence.drives}</small><p>${["repeat", "if", "while", "let", "function"].map((word, index) => `<i><u>${"ABCDE"[index]}</u>${word}</i>`).join("")}</p></div>
        </div>
        <div class="licence-lines"><p>${`R<STEPWISE<<${plain.replaceAll("<", "&lt;")}`.replaceAll(/<(?!\/)/g, "&lt;")}${"&lt;".repeat(Math.max(0, 29 - plain.length))}</p><p>70&lt;LEVELS&lt;&lt;11&lt;CHAPTERS&lt;&lt;2027&lt;01&lt;21${"&lt;".repeat(6)}</p></div>
        <div class="licence-item"><img src="world-elements/daylight/item.svg" alt=""><span>70</span></div>
      </div>` + words(0, 742, SHEET.width, licence.small, "text-align:center;font-size:18px");
  },
};

// One small tile of the floor for each square of the letters: the font draws its signs on 8 × 8 squares,
// so that its size, 8 tiles, puts each square on a tile.
const ARCADE_ACCENTS = {
  "\u0301": [[4, -3], [3, -2]], "\u0300": [[2, -3], [3, -2]], "\u0302": [[3, -3], [2, -2], [4, -2]], "\u0308": [[1, -2], [5, -2]],
  "\u0303": [[2, -3], [1, -2], [3, -2], [5, -3], [4, -2]], "\u0327": [[3, 7], [2, 8]],
};
DIPLOMA_LOOKS.arcade = {
  title: "12 · End screen", says: "For fun. The end screen of an arcade game: the 16 small tiles of each cell are its pixels, and every square of the large letters fills one of them.",
  fonts: { title: "press", name: "press" },
  draw(texts, name, font) {
    const { arcade } = texts;
    const tile = 14;
    const id = `diploma-tiles-${sheetsDrawn += 1}`;
    const [family, weight] = fontOf(font.title);
    const [nameFamily, nameWeight] = fontOf(font.name);
    const text = (value, column, row, size, fill, style = `400 ${size}px 'Press Start 2P'`) => {
      const [x, y] = [column * tile, row * tile + size];
      const write = letters => `<text x="${x}" y="${y}" fill="${fill}" style="font:${style}">${safeText(letters)}</text>`;
      if (!style.includes("Press Start 2P")) return write(value);
      // This font makes a capital smaller to carry its accent: the letters stay whole, and the accent is
      // drawn over them, square by square.
      const signs = [...value].map(letter => [...letter.normalize("NFD")]);
      const square = size / 8;
      const marks = signs.map(([, accent], index) => (ARCADE_ACCENTS[accent] ?? []).map(([right, down]) =>
        `<rect x="${x + index * size + right * square}" y="${y - size + down * square}" width="${square}" height="${square}" fill="${fill}"/>`).join("")).join("");
      return write(signs.map(([letter]) => letter).join("")) + marks;
    };
    // The name on as many lines as it takes, as large as they allow.
    const upper = name.toUpperCase();
    const lay = room => upper.split(/\s+/).reduce((lines, word) => {
      if (lines.length && `${lines.at(-1)} ${word}`.length <= room) lines[lines.length - 1] += ` ${word}`;
      else lines.push(word);
      return lines;
    }, []);
    const size = [56, 42, 28, 21, 14].find(each => {
      const lines = lay(Math.floor(46 * tile / each));
      return lines.every(row => row.length * each <= 46 * tile) && lines.length * each * 1.5 <= 16 * tile;
    }) ?? 14;
    const lines = lay(Math.floor(46 * tile / size));
    const count = (label, value, column) => text(label, column, 45, 14, "#98a3b2") + text(value, column, 47, 21, "#fff");
    return `<div class="diploma-night"></div>` + drawing(`
      <pattern id="${id}" width="${8 * tile}" height="${8 * tile}" patternUnits="userSpaceOnUse">
        <path d="M0 0h${4 * tile}v${4 * tile}h${-4 * tile}zM${4 * tile} ${4 * tile}h${4 * tile}v${4 * tile}h${-4 * tile}z" fill="#fff" opacity=".045"/>
        <path d="${[1, 2, 3, 5, 6, 7].map(step => `M${step * tile} 0v${8 * tile}M0 ${step * tile}h${8 * tile}`).join("")}" stroke="#171b21" stroke-width="1.5" opacity=".5"/>
        <path d="M0 0v${8 * tile}M${4 * tile} 0v${8 * tile}M0 0h${8 * tile}M0 ${4 * tile}h${8 * tile}" stroke="#171b21" stroke-width="3" opacity=".6"/></pattern>
      <g transform="translate(1.5 5)">
        ${text(arcade.clear, 6, 3, 28, "#5fd0b0")}
        ${text(texts.title.toUpperCase(), 6, 10, 8 * tile, PAINTS.yellow, `${weight} ${8 * tile}px '${family}'`)}
        ${text(arcade.player, 6, 23, 21, "#3fc3ff")}
        ${lines.map((row, index) => text(row, 6, 26.5 + index * size * 1.5 / tile, size, "#fff", `${nameWeight} ${size}px '${nameFamily}'`)).join("")}
        ${count(arcade.levels, "70/70", 6)}${count(arcade.chapters, "11/11", 18)}${count(arcade.bugs, arcade.fixed, 32)}
        <image href="world-elements/daylight/logo-graduate-pixels.svg" x="${54 * tile}" y="${20 * tile}" width="${22 * tile}" height="${23 * tile}"/>
        <rect x="-10" y="-10" width="1143" height="814" fill="url(#${id})"/>
        ${text(`stepwise · ${texts.date}`, 6, 52, 14, "#98a3b2")}
      </g>`);
  },
};
