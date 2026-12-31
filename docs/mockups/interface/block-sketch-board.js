// The board game of the storyboard, the style that the owner works on (43): the scene is a small slab of the map on
// a table, and the sun comes in through the door and between the slats of its shutter. The same board is drawn as the
// game, as a manga (37) and with a pen (48). Its sliders are read here.
const BOARD = { size: [136, 116], middle: [0, 4], radius: 7 };
const boardSlab = () => ({ axis: "y", from: -.2 - Number(chosen.boardthick), to: -.2, outline: BOARD, color: "#f4f6f8" });
// A name of its own for each clip: the pictures share one page.
let boardClips = 0;
const BOARD_CELLS = Array.from({ length: 9 }, (_, index) => (index - 4) * 16);
// What is under the scene. A style gives `ground`, what is around the board; `under`, how the shadow of the board is
// laid on the table; `lines`, the color of the grid; `sun`, the floor in the light, and `shade`, what the sun leaves
// dark, in one ray (printed) or in many (soft).
const boardBack = (view, mood, { hasGarage, casts = [] }) => {
  const { ground, under, lines, sun, shade } = view.style.board;
  const clip = `board-top-${boardClips += 1}`;
  const top = `${view.pathOf(roundedOutline(BOARD).map(([x, z]) => [x, 0, z]))}Z`;
  const foot = (grow, [x, z]) => `${view.pathOf(roundedOutline({ ...BOARD, size: BOARD.size.map(size => size + grow) }).map(([a, b]) => [a + x, -Number(chosen.boardthick) - .2, b + z]))}Z`;
  const { parts } = robotSolid();
  const { rays = 1, whole = 1 } = shade;
  const shades = sunShades({ solids: [...ROBOT_SHADES.map(name => parts[name]), ...casts].map(pointsOf), garage: hasGarage && { ...garageOf(view.style), low: SHUTTER.low }, rays });
  return `${ground(mood)}${under(foot)}${view.solid(boardSlab(), undefined, `style="stroke-width: var(--board-line)"`)}
    <clipPath id="${clip}"><path d="${top}"/></clipPath><g clip-path="url(#${clip})"><path d="${top}" fill="${sun}"/>
      ${BOARD_CELLS.map(at => view.line([[-70, 0, at + 4], [70, 0, at + 4]], lines, at % 64 ? 1 : 2) + view.line([[at, 0, -60], [at, 0, 66]], lines, at % 64 ? 1 : 2)).join("")}
      ${shades.map(shapes => `<path d="${shapes.map(points => `${view.pathOf(points)}Z`).join("")}" fill="${shade.fill}" fill-opacity="${rayShare(whole, rays).toFixed(4)}"/>`).join("")}
      ${view.shadow(shade.contact, shade.contactMore ?? "", 2)}
    </g>`;
};
const boardOf = (style, board, more = {}) => ({ ...style, far: 620, near: .78, high: 30, wide: { zoom: 1.68, at: [0, 6, 2], shift: [0, 6] }, line: 5, slab: true, whole: "", front: undefined, outside: "", board, back: boardBack, ...more });

// A shadow that fades: a tight one where the board touches the table, a wide one around.
const softUnder = color => foot => `<g fill="${color}"><path d="${foot(2, [3, 4])}" opacity=".3" filter="url(#board-near)"/><path d="${foot(8, [9, 12])}" opacity=".34" filter="url(#board-wide)"/></g>`;
// The same shadow, printed: its strength becomes the size of the dots, or the width of the lines.
const printedUnder = pattern => foot => `<g filter="url(#board-print)"><g opacity=".72"><path d="${foot(10, [8, 11])}" filter="url(#board-wide)"/></g>${`<rect x="-20" y="-20" width="440" height="300" fill="url(#${pattern})"/>`}</g>`;
const softShade = { fill: "#1f54b8", rays: 8, whole: .13, contact: INK, contactMore: `opacity=".28" filter="url(#board-contact)"` };
const SUNNY_FLOOR = "#fffcf2";

SKETCH_STYLES.board = boardOf(SKETCH_STYLES.lively, { ground: () => wholeRect("#ffcf5c"), under: softUnder("#8a5200"), lines: "#d0d8e2", sun: SUNNY_FLOOR, shade: softShade }, { wall: "#e3e8ee" });
SKETCH_STYLES.boardwhite = boardOf(SKETCH_STYLES.lively, { ...SKETCH_STYLES.board.board, ground: () => wholeRect("#ffffff"), under: softUnder("#4a5a78") }, { wall: "#e3e8ee" });
const mangaBoard = { under: printedUnder("board-dots"), lines: "#b9b9c0", sun: "#fff", shade: { fill: "url(#tone-light)", contact: "url(#tone-shadow)" } };
SKETCH_STYLES.boardmanga = boardOf(SKETCH_STYLES.manga, { ...mangaBoard, ground: () => wholeRect("#ffffff") }, { wall: "#ffffff", ridge: "#fff" });
SKETCH_STYLES.boardmangaamber = boardOf(SKETCH_STYLES.manga, { ...mangaBoard, ground: () => wholeRect(PAINTS.yellow) }, { wall: "#ffffff" });
SKETCH_STYLES.boardpen = boardOf(SKETCH_STYLES.pen, { ground: () => wholeRect("#f7f3e8"), under: printedUnder("board-hatch"), lines: "#c3bdae", sun: "#fffdf6", shade: { fill: "url(#hatch-sun)", contact: "url(#hatch-shadow)" } }, { whole: "pen-hand", line: 3 });

// The patterns of the board. `boardsoft` is how far its shadow fades.
const boardDefinitions = () => {
  const blur = (name, size) => `<filter id="${name}" filterUnits="userSpaceOnUse" x="-120" y="-120" width="640" height="500"><feGaussianBlur stdDeviation="${size}"/></filter>`;
  const soft = Number(chosen.boardsoft);
  return `<svg width="0" height="0" style="position: absolute" aria-hidden="true"><defs>${blur("board-near", soft * .28)}${blur("board-wide", soft)}${blur("board-contact", 3)}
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
