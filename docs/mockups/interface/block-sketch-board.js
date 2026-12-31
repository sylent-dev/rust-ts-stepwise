// The board game of the storyboard, the style that the owner works on (43): the scene is a small slab of the map on
// a table, and the sun comes in through the door and between the slats of its shutter. The same board is drawn as the
// game, as a manga (37) and with a pen (48). Its sliders are read here.
const BOARD = { size: [136, 116], middle: [0, 4], radius: 7 };
const boardSlab = () => ({ axis: "y", from: -.2 - Number(chosen.boardthick), to: -.2, outline: BOARD, color: "#f4f6f8" });
// The shutter of the board stops lower than the others, and lets the light through between its slats.
const SHUTTER = { low: 18, count: 5, pitch: 3.4, slat: 2 };
const shutterSlats = Array.from({ length: SHUTTER.count }, (_, index) => SHUTTER.low + index * SHUTTER.pitch);

// Where the sun, behind the garage, lays a point on the floor: `boardsun` is how far, for each unit of height.
const SUN_ASIDE = .55;
const sunlit = ([x, y, z]) => [x + y * SUN_ASIDE, 0, z + y * Number(chosen.boardsun)];
const outlineOf = points => {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[2] - b[2]);
  const half = all => all.reduce((kept, point) => {
    while (kept.length > 1 && (kept.at(-1)[0] - kept.at(-2)[0]) * (point[2] - kept.at(-2)[2]) - (kept.at(-1)[2] - kept.at(-2)[2]) * (point[0] - kept.at(-2)[0]) <= 0) kept.pop();
    return [...kept, point];
  }, []).slice(0, -1);
  return [...half(sorted), ...half(sorted.reverse())];
};
const shadeOf = (view, part) => {
  const flat = Array.isArray(part.outline) ? part.outline : roundedOutline(part.outline);
  const placed = { x: ([a, b], c) => [c, b, a], y: ([a, b], c) => [a, c, b], z: ([a, b], c) => [a, b, c] }[part.axis];
  return `${view.pathOf(outlineOf([part.from, part.to].flatMap(end => flat.map(point => sunlit(placed(point, end))))))}Z`;
};
// What the garage does to the sun: the shade of its wall, and the light that comes through the door and the slits.
const garageSun = view => {
  const { z, half, left, top, high } = garageOf(view.style);
  const rect = (from, to, low, up) => `${view.pathOf([[from, low, z], [to, low, z], [to, up, z], [from, up, z]].map(sunlit))}Z`;
  return { wall: rect(-left, left, 0, high), light: rect(-half, half, 0, SHUTTER.low) + shutterSlats.map(y => rect(-half, half, y + SHUTTER.slat, Math.min(top, y + SHUTTER.pitch))).join("") };
};

// A name of its own for each clip: the pictures share one page.
let boardClips = 0;
// What is under the scene. A style gives `ground`, what is around the board; `under`, how the shadow of the board is
// laid on the table; `lines`, the color of the grid; `sun` and `shade`, the light of the door and what it leaves dark.
const boardBack = (view, mood, { hasGarage, casts = [] }) => {
  const { ground, under, lines, sun, shade, edge = "" } = view.style.board;
  const clip = `board-top-${boardClips += 1}`;
  const top = `${view.pathOf(roundedOutline(BOARD).map(([x, z]) => [x, 0, z]))}Z`;
  const foot = (grow, [x, z]) => `${view.pathOf(roundedOutline({ ...BOARD, size: BOARD.size.map(size => size + grow) }).map(([a, b]) => [a + x, -Number(chosen.boardthick) - .2, b + z]))}Z`;
  const robot = Object.entries(JSON.parse(DRAWINGS["robot-solid"]).parts).filter(([name]) => ["trackLeft", "trackRight", "body", "visor"].includes(name)).map(([, part]) => part);
  const { wall, light } = garageSun(view);
  const cells = Array.from({ length: 9 }, (_, index) => (index - 4) * 16);
  return `${ground(mood)}${under(foot)}${view.solid(boardSlab(), undefined, `style="stroke-width: var(--board-line)"`)}
    <clipPath id="${clip}"><path d="${top}"/></clipPath><g clip-path="url(#${clip})">
      ${hasGarage ? `<path d="${light}" fill="${sun}"/>` : ""}
      ${cells.map(at => view.line([[-70, 0, at + 4], [70, 0, at + 4]], lines, at % 64 ? 1 : 2) + view.line([[at, 0, -60], [at, 0, 66]], lines, at % 64 ? 1 : 2)).join("")}
      <g ${shade.more ?? ""}>${hasGarage ? `<path d="${wall}${light}" fill="${shade.fill}" fill-rule="evenodd"/>` : ""}<path d="${[...robot, ...casts].map(part => shadeOf(view, part)).join("")}" fill="${shade.fill}"/></g>
      ${view.shadow(shade.contact, shade.contactMore ?? "", 2)}
    </g>${edge}`;
};
const boardOf = (style, board, more = {}) => ({ ...style, far: 620, near: .78, high: 30, wide: { zoom: 1.68, at: [0, 6, 2], shift: [0, 6] }, line: 5, slab: true, whole: "", front: undefined, outside: "", board, back: boardBack, ...more });

// A shadow that fades: a tight one where the board touches the table, a wide one around.
const softUnder = color => foot => `<g fill="${color}"><path d="${foot(2, [3, 4])}" opacity=".3" filter="url(#board-near)"/><path d="${foot(8, [9, 12])}" opacity=".34" filter="url(#board-wide)"/></g>`;
// The same shadow, printed: its strength becomes the size of the dots, or the width of the lines.
const printedUnder = pattern => foot => `<g filter="url(#board-print)"><g opacity=".72"><path d="${foot(10, [8, 11])}" filter="url(#board-wide)"/></g>${`<rect x="-20" y="-20" width="440" height="300" fill="url(#${pattern})"/>`}</g>`;
const softShade = { fill: INK, more: `opacity=".17" filter="url(#board-sun)"`, contact: INK, contactMore: `opacity=".3" filter="url(#board-contact)"` };

SKETCH_STYLES.board = boardOf(SKETCH_STYLES.lively, { ground: () => wholeRect("#ffcf5c"), under: softUnder("#8a5200"), lines: "#d0d8e2", sun: "#fff3c4", shade: softShade }, { wall: "#e3e8ee" });
SKETCH_STYLES.boardwhite = boardOf(SKETCH_STYLES.lively, { ...SKETCH_STYLES.board.board, ground: () => wholeRect("#ffffff"), under: softUnder("#4a5a78") }, { wall: "#e3e8ee" });
const mangaBoard = { under: printedUnder("board-dots"), lines: "#b9b9c0", sun: "#fff", shade: { fill: "url(#tone-light)", contact: "url(#tone-shadow)" } };
SKETCH_STYLES.boardmanga = boardOf(SKETCH_STYLES.manga, { ...mangaBoard, ground: () => wholeRect("#ffffff") }, { wall: "#ffffff", ridge: "#fff" });
SKETCH_STYLES.boardmangaamber = boardOf(SKETCH_STYLES.manga, { ...mangaBoard, ground: () => wholeRect(PAINTS.yellow) }, { wall: "#ffffff" });
SKETCH_STYLES.boardpen = boardOf(SKETCH_STYLES.pen, { ground: () => wholeRect("#f7f3e8"), under: printedUnder("board-hatch"), lines: "#c3bdae", sun: "#fffdf6", shade: { fill: "url(#hatch-sun)", contact: "url(#hatch-shadow)" } }, { whole: "pen-hand", line: 3 });

// The patterns of the board. `boardsoft` is how far its shadow fades.
const boardDefinitions = () => {
  const blur = (name, size) => `<filter id="${name}" filterUnits="userSpaceOnUse" x="-120" y="-120" width="640" height="500"><feGaussianBlur stdDeviation="${size}"/></filter>`;
  const soft = Number(chosen.boardsoft);
  return `<svg width="0" height="0" style="position: absolute" aria-hidden="true"><defs>${blur("board-near", soft * .28)}${blur("board-wide", soft)}${blur("board-sun", .9)}${blur("board-contact", 3)}
    <radialGradient id="board-dot"><stop offset="0" stop-opacity=".7"/><stop offset="1" stop-opacity="0"/></radialGradient>
    <linearGradient id="board-line" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-opacity="0"/><stop offset=".5" stop-opacity=".7"/><stop offset="1" stop-opacity="0"/></linearGradient>
    <pattern id="board-dots" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="2.5" cy="2.5" r="3.2" fill="url(#board-dot)"/></pattern>
    <pattern id="board-hatch" width="4.4" height="4.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-52)"><rect width="4.4" height="4.4" fill="url(#board-line)"/></pattern>
    ${hatchPattern("hatch-sun", 3.6, .8, "#17161a", [18])}
    <filter id="board-print" filterUnits="userSpaceOnUse" x="0" y="0" width="${SKETCH.width}" height="${SKETCH.height}" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .05  0 0 0 0 .05  0 0 0 0 .06  0 0 0 16 -11.6"/></filter>
  </defs></svg>`;
};
// A slider that changes the shape of the board draws at once the blocks on the screen, so that they follow the hand,
// and the others when it stops.
let boardsWaiting = 0;
let boardsResting = 0;
const redrawBoards = () => {
  const blocks = [...document.getElementById("boards").children];
  const isOnScreen = block => { const { top, bottom } = block.getBoundingClientRect(); return bottom > 0 && top < innerHeight; };
  const draw = wanted => blocks.forEach((block, index) => { if (wanted(block)) block.innerHTML = BOARD_BLOCKS[index](); });
  cancelAnimationFrame(boardsWaiting);
  clearTimeout(boardsResting);
  boardsWaiting = requestAnimationFrame(() => {
    document.getElementById("board-definitions").innerHTML = boardDefinitions();
    draw(isOnScreen);
  });
  boardsResting = setTimeout(() => draw(block => !isOnScreen(block)), 300);
};
