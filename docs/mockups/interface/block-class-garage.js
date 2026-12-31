// 9. The garage from above, in the world of the game: the robot comes in, turns, backs into its bay, the arch reads
// it, then the camera goes down to it and the report opens beside it.
const GARAGE_ROWS = [
  "################",
  "#..............#",
  "...............#",
  "...............#",
  "#..............#",
  "#..............#",
  "#..............#",
  "################",
];
const GARAGE_BAY = { x: 400, y: 368 };
const tyre = (x, y) => `<circle cx="${x}" cy="${y}" r="21" fill="${INK}"/><circle cx="${x}" cy="${y}" r="10" fill="#717782"/><circle cx="${x}" cy="${y}" r="4" fill="${INK}"/>`;
const cone = (x, y) => `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="4" fill="${INK}"/><circle cx="${x}" cy="${y}" r="8" fill="${PAINTS.yellow}"/><circle cx="${x}" cy="${y}" r="3.6" fill="#fff"/>`;
CLASS_LOOKS.garage = {
  scene() {
    const ground = groundOf(GARAGE_ROWS);
    const { x, y } = GARAGE_BAY;
    const furniture = `
      <ellipse cx="610" cy="262" rx="46" ry="26" fill="${INK}" opacity=".1"/><ellipse cx="640" cy="280" rx="20" ry="12" fill="${INK}" opacity=".1"/>
      <g><rect x="540" y="68" width="250" height="44" rx="4" fill="#9a7b4f"/><rect x="540" y="104" width="250" height="8" fill="#6f5734"/>
        <path d="M565 88h44M640 80l26 16M700 82v14M716 82v14M732 82v14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="760" cy="88" r="9" fill="${PAINTS.red}"/></g>
      ${tyre(880, 100)}${tyre(926, 104)}${tyre(904, 144)}
      <g><rect x="600" y="352" width="64" height="88" rx="8" fill="${PAINTS.red}"/><path d="M610 376h44M610 398h44M610 420h44" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>
      <g><rect x="800" y="350" width="140" height="78" rx="6" fill="#c3cad4"/><rect x="820" y="362" width="66" height="44" rx="5" fill="${INK}"/><path d="M828 384h12l6-12 8 22 6-10h18" fill="none" stroke="#3fc3ff" stroke-width="3"/><rect x="900" y="372" width="26" height="34" rx="3" fill="#fff"/></g>
      ${cone(292, 300)}${cone(508, 300)}`;
    const bay = `<path d="M0 192H${x}V${y - 80}" fill="none" stroke="${PAINTS.yellow}" stroke-width="12" stroke-dasharray="30 20"/>
      <rect x="${x - 76}" y="${y - 74}" width="152" height="150" rx="10" fill="${PAINTS.yellow}" fill-opacity=".16" stroke="${PAINTS.yellow}" stroke-width="7"/>`;
    return `<svg class="garage-scene" viewBox="0 0 1024 506" preserveAspectRatio="xMidYMid slice"><g class="camera">
      ${drawFloor(ground, KEPT)}${bay}${furniture}${wallsOf(ground)}
      ${topShadow()}${topRobot()}
      <g class="clamp is-left"><rect x="${x - 78}" y="${y - 26}" width="26" height="52" rx="6" fill="#717782" stroke="${INK}" stroke-width="4"/></g>
      <g class="clamp is-right"><rect x="${x + 52}" y="${y - 26}" width="26" height="52" rx="6" fill="#717782" stroke="${INK}" stroke-width="4"/></g>
      <g class="scan"><rect x="${x - 82}" y="0" width="164" height="10" rx="5" fill="#3fc3ff"/><rect x="${x - 82}" y="-60" width="164" height="60" fill="#3fc3ff" opacity=".18"/></g>
      ${[0, 1, 2].map(index => `<g transform="translate(${x + 78 + index * 16} ${y - 60 + index * 46})"><g class="bip-${index}"><text class="scene-sound">bip</text></g></g>`).join("")}
    </g></svg>`;
  },
  film: (() => {
    const lasts = 7400;
    const { x, y } = GARAGE_BAY;
    const drives = (selector, [dx, dy] = [0, 0]) => {
      const at = (left, top, turn) => ({ transform: `translate(${left + dx}px, ${top + dy}px) rotate(${turn}deg) scale(1.6)` });
      return [selector, [0, at(-90, 192, 90)], [900, at(-90, 192, 90), "cubic-bezier(.25, .5, .35, 1)"], [2300, at(x + 22, 192, 90), "ease-in-out"], [2520, at(x, 192, 90)],
        [2700, at(x, 192, 90), movePop], [3100, at(x, 192, 0)], [3350, at(x, 192, 0), "ease-in-out"], [4700, at(x, y + 4, 0), "ease-out"], [4850, at(x, y, 0)], [lasts, at(x, y, 0)]];
    };
    const closes = (side, from) => [`.clamp.is-${side}`, [0, { transform: `translateX(${from}px)` }], [4900, { transform: `translateX(${from}px)` }, "ease-in"], [5080, { transform: "none" }], [lasts, { transform: "none" }]];
    const scans = top => ({ transform: `translateY(${top}px)`, opacity: 1 });
    return { lasts, moves: [...doorOpens(lasts),
      drives(".robot"), drives(".robot-shade", [-4, 4]), closes("left", -30), closes("right", 30),
      popsAt(".bip-0", 3500, lasts), popsAt(".bip-1", 3950, lasts, 6), popsAt(".bip-2", 4400, lasts),
      [".scan", [0, { ...scans(y - 90), opacity: 0 }], [5200, { ...scans(y - 90), opacity: 0 }], [5260, scans(y - 90), "ease-in-out"], [5900, scans(y + 80), "ease-in-out"], [6440, scans(y - 90)], [6500, { ...scans(y - 90), opacity: 0 }], [lasts, { ...scans(y - 90), opacity: 0 }]],
      [".camera", [0, { transform: "translate(0px, 0px) scale(1)" }], [6400, { transform: "translate(0px, 0px) scale(1)" }, "cubic-bezier(.5, 0, .2, 1)"], [lasts, { transform: "translate(-1184px, -953px) scale(3.5)" }]],
      [".check-panel", [0, { transform: "translateX(110%)" }], [6700, { transform: "translateX(110%)" }, "cubic-bezier(.2, .7, .2, 1)"], [lasts, { transform: "none" }]],
    ] };
  })(),
};
