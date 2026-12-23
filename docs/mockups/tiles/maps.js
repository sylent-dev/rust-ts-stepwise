// The maps of the page: levels of the game, their first map as in web/levels/, and one map with
// everything, to drive on.

const cellsOfPath = (color, path) => {
  const cells = new Map();
  const cell = ([x, y]) => {
    const key = `${x},${y}`;
    if (!cells.has(key)) cells.set(key, { x, y, color, passages: [] });
    return cells.get(key);
  };
  const join = (from, to) => {
    const side = `${to[0] - from[0]},${to[1] - from[1]}`;
    if (!cell(from).passages.includes(side)) cell(from).passages.push(side);
  };
  path.forEach((place, index) => {
    cell(place);
    if (index > 0) {
      join(path[index - 1], place);
      join(place, path[index - 1]);
    }
  });
  return [...cells.values()];
};

// A fresh map from its description: what the robot changes as it moves is copied.
function mapOf({ title, note = "", rows, robot, carrying = false, items = [], paints = [], goals = {} }) {
  const [x, y, facing] = robot ?? [];
  return {
    title, note, rows,
    robot: robot && { x, y, angle: ANGLES[facing] },
    carrying,
    items: new Set(items.map(String)),
    paint: new Map(paints.flatMap(({ color, path }) => cellsOfPath(color, path)).map(cell => [`${cell.x},${cell.y}`, cell])),
    goals: { ...goals, paints: (goals.paints ?? []).flatMap(({ color, path }) => cellsOfPath(color, path)) },
  };
}

const PLAYGROUND = {
  title: "The playground",
  rows: [
    "############",
    "#....####..#",
    "#.##.###...#",
    "#..........#",
    "##.##..##..#",
    "##.##..#####",
    "#......#####",
    "############",
  ],
  robot: [1, 1, "east"],
  items: [[2, 6]],
  paints: [{ color: "blue", path: [[8, 3], [9, 3], [9, 2], [9, 1]] }],
  goals: {
    paints: [
      { color: "red", path: [[1, 3], [2, 3], [3, 3], [4, 3]] },
      { color: "yellow", path: [[5, 4], [5, 5], [6, 5], [6, 4], [5, 4]] },
      { color: "blue", path: [[10, 4]] },
    ],
    itemsAt: [[4, 6]],
    robotAt: [10, 1],
  },
};

const LEVELS = [
  { title: "2. Around the corner", size: 64, rows: ["#######", "####..#", "####.##", "#....##", "#######"], robot: [1, 3, "east"], goals: { robotAt: [5, 1] } },
  {
    title: "17. Street lights", size: 62,
    rows: ["###.###.####", "###.###.####", "............", "#####.#.####", "#####.#.####"],
    robot: [0, 2, "east"],
    goals: { paints: [3, 5, 7].map(x => ({ color: "yellow", path: [[x, 2]] })) },
  },
  {
    title: "68. Escape the maze", size: 64,
    rows: ["...#...#.", "##.#.#.#.", ".#...#.#.", ".#####.#.", "...#...#.", ".#.#.###.", ".#......."],
    robot: [0, 0, "east"], paints: [{ color: "red", path: [[8, 6]] }], goals: { robotAt: [7, 6] },
  },
  {
    title: "39. Twice as high", size: 44,
    rows: [...Array(10).fill("##.#######"), "...#######"],
    robot: [0, 10, "east"], goals: { robotAt: [2, 6] },
  },
  {
    title: "26. Which side?", size: 54,
    rows: ["##########", "######.###", "######.###", "######.###", "..........", ...Array(4).fill("##########")],
    robot: [0, 4, "east"], items: [[6, 4]], goals: { itemsAt: [[6, 1]] },
  },
  {
    title: "48. Two sunny squares", size: 62,
    rows: Array(6).fill("............"),
    robot: [1, 1, "east"],
    goals: { paints: [1, 7].map(x => ({ color: "yellow", path: [
      [x, 1], [x + 1, 1], [x + 2, 1], [x + 3, 1], [x + 3, 2], [x + 3, 3], [x + 3, 4], [x + 2, 4], [x + 1, 4], [x, 4], [x, 3], [x, 2], [x, 1],
    ] })) },
  },
  {
    title: "14. On the red line", size: 64,
    rows: Array(6).fill("........"),
    robot: [0, 5, "east"],
    paints: [{ color: "red", path: [[0, 5], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [7, 4], [7, 3], [7, 2], [7, 1], [7, 0]] }],
    goals: { robotAt: [7, 0] },
  },
  {
    title: "29. Empty or full?", size: 47,
    rows: Array(3).fill("................"),
    robot: [0, 1, "east"], carrying: true, items: [[6, 1]], goals: { itemsAt: [[15, 1]] },
  },
];

// The same look with other colors as the chapters go by: a pair of colors for each part of the game.
const JOURNEY = [
  { level: 0, chapters: "1 and 2 · First steps, Repeat", wallColor: "slate", floorColor: "gray" },
  { level: 1, chapters: "3 to 5 · Paint, Decide, Combine", wallColor: "indigo", floorColor: "lilac" },
  { level: 4, chapters: "6 and 7 · Loop until, Carry", wallColor: "hedge", floorColor: "linen" },
  { level: 3, chapters: "8 and 9 · Remember, Calculate", wallColor: "clay", floorColor: "sand" },
  { level: 5, chapters: "10 · Functions", wallColor: "pine", floorColor: "ice" },
  { level: 2, chapters: "11 · Challenges", wallColor: "steel", floorColor: "night" },
];

// The small map of the gallery: a wall, a corridor, an open corner and one goal of each kind.
const SAMPLE = {
  title: "Sample",
  rows: ["########", "#...####", "#.#.##.#", "#......#", "####.#.#", "########"],
  robot: [1, 1, "east"],
  items: [[4, 4]],
  goals: { paints: [{ color: "yellow", path: [[2, 1], [3, 1], [3, 2], [3, 3]] }, { color: "red", path: [[1, 3], [2, 3]] }], itemsAt: [[6, 4]], robotAt: [6, 2] },
};
