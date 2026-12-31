// 5. Painted by the robot: it writes each number on the floor of a map, one stroke for each digit. The walls
// bumped into are the exception: their number is built with walls, and the robot runs into it.

// Each digit, 3 cells by 5, as the path of the robot that paints it: its cells, in order.
const DIGIT_PATHS = {
  0: "00 10 20 21 22 23 24 14 04 03 02 01 00", 1: "00 10 11 12 13 14", 2: "00 10 20 21 22 12 02 03 04 14 24",
  3: "00 10 20 21 22 12 22 23 24 14 04", 4: "00 01 02 12 22 21 20 21 22 23 24", 5: "20 10 00 01 02 12 22 23 24 14 04",
  6: "20 10 00 01 02 03 04 14 24 23 22 12 02", 7: "00 10 20 21 22 23 24", 8: "22 21 20 10 00 01 02 12 22 23 24 14 04 03 02",
  9: "22 12 02 01 00 10 20 21 22 23 24 14 04",
};
const PAINTED_MAP = { width: 24, height: 9 };
// The digits of a number, each at its place on the map, one more cell between the thousands.
function digitsOnMap(value) {
  const digits = [...String(value)];
  const gapAfter = index => digits.length > 3 && index === digits.length - 4 ? 2 : 1;
  const width = digits.reduce((sum, _, index) => sum + 3 + (index < digits.length - 1 ? gapAfter(index) : 0), 0);
  let left = Math.ceil((PAINTED_MAP.width - width) / 2);
  return digits.map((digit, index) => {
    const cells = DIGIT_PATHS[digit].split(" ").map(([x, y]) => ({ x: left + Number(x), y: 2 + Number(y) }));
    left += 3 + gapAfter(index);
    return { cells, color: ["red", "yellow", "blue"][index % 3] };
  });
}
const paintedFrame = layers => `<div class="app-map painted-map" style="--columns:${PAINTED_MAP.width};--rows:${PAINTED_MAP.height}">${layers}</div>`;
const paintedFloor = () => groundLayer(PAINTED_MAP.width, PAINTED_MAP.height, drawFloor(groundOf(Array(PAINTED_MAP.height).fill(".".repeat(PAINTED_MAP.width))), KEPT));
// The strokes of the first `count` moves of the robot.
function paintedStrokes(digits, count = Infinity) {
  const cells = new Map();
  let left = count;
  for (const { cells: path, color } of digits) {
    path.slice(0, Math.max(left, 0)).forEach(({ x, y }, index) => {
      const cell = cells.get(`${x},${y}`) ?? { x, y, holds: { paint: color, around: [] } };
      cells.set(`${x},${y}`, cell);
      if (index === 0) return;
      const [dx, dy] = [x - path[index - 1].x, y - path[index - 1].y];
      cell.holds.around.push(dx > 0 ? "w" : dx < 0 ? "e" : dy > 0 ? "n" : "s");
      cells.get(`${path[index - 1].x},${path[index - 1].y}`).holds.around.push(dx > 0 ? "e" : dx < 0 ? "w" : dy > 0 ? "s" : "n");
    });
    left -= path.length;
  }
  return strokesOf([...cells.values()]);
}
// The number of the walls, each digit built with walls.
const paintedWalls = digits => digits.map(({ cells }, index) => {
  const rows = Array.from({ length: PAINTED_MAP.height }, (_, y) => Array.from({ length: PAINTED_MAP.width }, (_, x) => cells.some(cell => cell.x === x && cell.y === y) ? "#" : ".").join(""));
  return `<div class="painted-wall" style="--late:${index * .16}s">${groundLayer(PAINTED_MAP.width, PAINTED_MAP.height, wallsOf(groundOf(rows)))}</div>`;
}).join("");

let painting;
CLASS_LOOKS.painted = {
  stops: CLASS_NUMBERS.length * 2,
  draw({ at, shown }) {
    const number = CLASS_NUMBERS[at];
    const isWalls = number.key === "walls";
    const digits = digitsOnMap(number.value);
    const robot = `<div class="painted-robot ${shown && isWalls ? "is-bumping" : ""}"><div>${drawingOf("robot")}</div></div>`;
    const map = !shown ? robot : isWalls ? paintedWalls(digits) + robot + `<div class="painted-bonk">BONK !</div>`
      : `<svg class="painted-strokes" viewBox="0 0 ${PAINTED_MAP.width * CELL} ${PAINTED_MAP.height * CELL}">${paintedStrokes(digits)}</svg>${robot}`;
    return `<div class="painted">${paintedFrame(paintedFloor() + map)}
      <div class="painted-side">${classHead(shown ? number.emotion : "curious")}
        <p class="class-said">${shown ? `<b>${inFrench(number.name ? `${number.name} ! ` : `${classDigits(number.value)} ${number.label}. `)}</b>` : ""}${inFrench(shown ? number.says : number.asks)}</p>
        ${at === CLASS_NUMBERS.length - 1 && shown ? "" : `<button type="button" class="app-primary" data-class="next">${shown ? "Suivant" : "À toi, robot !"}</button>`}</div>
    </div>`;
  },
  // The robot paints: a cell at a time, faster for a longer number, the whole in about two seconds and a half.
  play(screen, { at, shown }) {
    clearTimeout(painting);
    const strokes = screen.querySelector(".painted-strokes");
    if (!shown || !strokes || classStill()) return;
    const digits = digitsOnMap(CLASS_NUMBERS[at].value);
    const path = digits.flatMap(({ cells }) => cells);
    const robot = screen.querySelector(".painted-robot");
    const pace = 2600 / path.length;
    robot.style.setProperty("--pace", `${pace}ms`);
    let angle = 90;
    const move = count => {
      if (!strokes.isConnected) return;
      const { x, y } = path[Math.min(count, path.length - 1)];
      const from = path[count - 1];
      if (from && count < path.length && (x !== from.x || y !== from.y)) {
        const wanted = Math.atan2(y - from.y, x - from.x) * 180 / Math.PI + 90;
        angle += ((wanted - angle) % 360 + 540) % 360 - 180;
      }
      robot.style.setProperty("--x", count >= path.length ? PAINTED_MAP.width - 2 : x);
      robot.style.setProperty("--y", count >= path.length ? PAINTED_MAP.height - 2 : y);
      robot.style.setProperty("--angle", `${angle}deg`);
      strokes.innerHTML = paintedStrokes(digits, count);
      if (count <= path.length) painting = setTimeout(() => move(count + 1), pace);
    };
    move(0);
  },
};
