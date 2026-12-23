// The robot of the playground, driven with the keys, to see the tiles as a player does: it rolls,
// paints, carries an item, and bumps into the walls.

const KEYS = { ArrowUp: [0, -1, 0], ArrowRight: [1, 0, 90], ArrowDown: [0, 1, 180], ArrowLeft: [-1, 0, 270] };
const BRUSHES = { 1: "red", 2: "yellow", 3: "blue", 0: undefined };

const playground = { map: mapOf(PLAYGROUND), brush: undefined, moving: false };

const partOf = name => document.querySelector(`#playground [data-part="${name}"]`);

function repaint() {
  const { map } = playground;
  partOf("paint").innerHTML = drawPaint(map.paint);
  partOf("to-paint").innerHTML = drawAllToPaint(map.goals, map.paint, style(), "playground");
  partOf("items").innerHTML = [...map.items].map(key => elementImage("item", ...key.split(",").map(Number))).join("");
  partOf("carried").innerHTML = map.carrying ? carriedItem : "";
  document.getElementById("brush").textContent = playground.brush ? `Brush: ${playground.brush}` : "Brush up";
}

// The cell of the robot takes the color of its brush, and the passage it came by is painted.
function paintCell(from) {
  const { map, brush } = playground;
  if (!brush) return;
  const { x, y } = map.robot;
  const cellAt = (cx, cy) => map.paint.get(`${cx},${cy}`);
  const here = { x, y, color: brush, passages: cellAt(x, y)?.passages ?? [] };
  map.paint.set(`${x},${y}`, here);
  const before = from && cellAt(from.x, from.y);
  if (!before) return;
  const side = `${from.x - x},${from.y - y}`;
  const back = `${x - from.x},${y - from.y}`;
  if (!here.passages.includes(side)) here.passages.push(side);
  if (!before.passages.includes(back)) before.passages.push(back);
}

function drive(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const { map } = playground;
  const { robot } = map;
  const key = `${robot.x},${robot.y}`;
  if (event.key in BRUSHES) {
    playground.brush = BRUSHES[event.key];
    paintCell();
    repaint();
  } else if (event.key === " ") {
    if (map.carrying && !map.items.has(key)) {
      map.items.add(key);
      map.carrying = false;
    } else if (!map.carrying && map.items.delete(key)) {
      map.carrying = true;
    }
    repaint();
  } else if (event.key.toLowerCase() === "r") {
    Object.assign(playground, { map: mapOf(PLAYGROUND), brush: undefined });
    renderPlayground();
  } else if (KEYS[event.key]) {
    // A key held down moves on once the robot has arrived.
    if (!playground.moving) roll(KEYS[event.key]);
  } else {
    return;
  }
  event.preventDefault();
}

function roll([dx, dy, heading]) {
  const { map } = playground;
  const { robot } = map;
  const element = partOf("robot");
  // The shortest way round, so that a turn never goes the long way.
  robot.angle += ((heading - robot.angle) % 360 + 540) % 360 - 180;
  const [x, y] = [robot.x + dx, robot.y + dy];
  const wall = map.rows[y]?.[x] !== ".";
  playground.moving = true;
  if (wall) {
    element.style.transform = robotPlace({ x: robot.x + dx * 0.17, y: robot.y + dy * 0.17, angle: robot.angle });
    setTimeout(() => {
      partOf("robot").style.transform = robotPlace(robot);
      playground.moving = false;
    }, 130);
    return;
  }
  const from = { x: robot.x, y: robot.y };
  Object.assign(robot, { x, y });
  element.style.transform = robotPlace(robot);
  setTimeout(() => {
    paintCell(from);
    repaint();
    playground.moving = false;
  }, 210);
}
