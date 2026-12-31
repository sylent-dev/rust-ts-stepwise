// 10. The lift, the garage seen from its side: the robot waits at the door, sounds its horn, rolls in, stops with
// its nose down, and the lift raises it, to a height of its own for each point.
const LIFT = { robot: 1.55, ground: 540, at: 1000 };
const LIFT_HEIGHTS = { programs: 120, steps: 120, cells: 205, hints: 40, manual: 80, stopped: 205, hardest: 160, star: 100, walls: 60 };
// The same parts as from above, in the frame of robot-side.svg (200 by 150).
const SIDE_MARKS = {
  programs: `<rect x="37" y="34" width="56" height="38" rx="8"/>`,
  steps: `<circle cx="79" cy="119" r="13"/><circle cx="121" cy="119" r="13"/>`,
  cells: `<rect x="6" y="86" width="188" height="58" rx="29"/>`,
  hints: `<path class="mark-beam" d="M160 42 L330 4 V104 L160 55Z"/><circle cx="154" cy="48" r="12"/>`,
  manual: `<path d="M44 38 Q55 34 65 38 Q75 34 86 38 V66 Q75 62 65 66 Q55 62 44 66Z M65 38 V66"/>`,
  stopped: `<circle cx="37" cy="115" r="18"/><circle cx="163" cy="115" r="18"/>`,
  hardest: `<rect x="-6" y="4" width="212" height="146" rx="26"/>`,
  star: `<path d="M65 34 L88 72 H42Z M65 47 V58 M65 65 V65.4"/>`,
  walls: `<rect x="167" y="62" width="21" height="28" rx="8"/><path d="M196 62 L206 54 M199 76 H212 M196 90 L206 98"/>`,
};
CLASS_LOOKS.lift = {
  scene() {
    const { ground, at, robot } = LIFT;
    const lamp = x => `<path d="M${x} 0V46" stroke="${INK}" stroke-width="5"/><path d="M${x - 44} 74 L${x - 20} 46 H${x + 20} L${x + 44} 74Z" fill="${INK}"/><path class="lamp-light" d="M${x - 40} 76 H${x + 40} L${x + 190} ${ground} H${x - 190}Z" fill="#ffd25e" opacity=".16"/>`;
    return `<svg class="lift-scene" viewBox="0 0 1280 632" preserveAspectRatio="xMidYMid slice"><g class="camera">
      <rect x="-40" width="720" height="${ground}" fill="#bcd4f5"/><circle cx="170" cy="120" r="46" fill="${PAINTS.yellow}"/>
      <path d="M0 ${ground} V430 Q90 380 190 430 T400 424 T680 420 V${ground}Z" fill="#8fbf9f"/>
      <rect x="640" width="2000" height="${ground}" fill="#dfe4ea"/><rect x="640" y="330" width="2000" height="${ground - 330}" fill="#c9d0d9"/><rect x="640" y="322" width="2000" height="10" fill="#aab4c1"/>
      <g fill="#fff" stroke="#aab4c1" stroke-width="6"><rect x="1330" y="110" width="190" height="130" rx="6"/><path d="M1425 110V240M1330 175H1520"/></g>
      <g><rect x="1260" y="292" width="330" height="14" fill="#6f5734"/>${[1300, 1366, 1432, 1498].map(x => `<circle cx="${x + 20}" cy="262" r="29" fill="${INK}"/><circle cx="${x + 20}" cy="262" r="13" fill="#d5dbe3"/>`).join("")}</g>
      <g><rect x="700" y="130" width="150" height="110" rx="6" fill="#9a7b4f"/><path d="M724 152v64M750 152v44M776 152v64M802 152v34M828 152v58" stroke="${INK}" stroke-width="8" stroke-linecap="round"/></g>
      ${lamp(at)}${lamp(1420)}
      <rect x="-40" y="${ground}" width="2700" height="140" fill="#444c5a"/><path d="M-40 ${ground + 4}H2660" stroke="${INK}" stroke-width="8"/><path d="M-20 ${ground + 52}H640" stroke="#fff" stroke-width="7" stroke-dasharray="54 40" opacity=".7"/>
      <g class="lift-door"><rect x="622" y="262" width="22" height="${ground - 262}" fill="#98a3b2" stroke="${INK}" stroke-width="4"/>${Array.from({ length: 9 }, (_, index) => `<path d="M622 ${290 + index * 28}h22" stroke="${INK}" stroke-width="3"/>`).join("")}</g>
      <g><rect x="612" width="42" height="262" fill="${INK}"/><rect x="560" y="196" width="196" height="54" rx="6" fill="${PAINTS.yellow}" stroke="${INK}" stroke-width="5"/><text x="658" y="231" class="lift-sign">Contrôle technique</text>
        <circle cx="590" cy="300" r="15" fill="${INK}"/><circle class="lift-red" cx="590" cy="300" r="10" fill="${PAINTS.red}"/><circle class="lift-green" cx="590" cy="300" r="10" fill="#5fd0b0"/></g>
      <g class="lift-arms"><path d="M${at - 150} ${ground} L${at + 150} ${ground - 200} M${at + 150} ${ground} L${at - 150} ${ground - 200}" stroke="${PAINTS.yellow}" stroke-width="16"/><circle cx="${at}" cy="${ground - 100}" r="11" fill="${INK}"/></g>
      <g class="lift-raised"><rect x="${at - 190}" y="${ground - 14}" width="380" height="18" rx="5" fill="${INK}"/>
        <g class="lift-robot"><g transform="translate(${-100 * robot} ${-143 * robot}) scale(${robot})"><g class="robot-body">${DRAWINGS["robot-side"]}</g>${Object.entries(SIDE_MARKS).map(([key, shapes]) => `<g class="mark of-${key}">${shapes}</g>`).join("")}</g></g></g>
      <g transform="translate(300 296)"><g class="horn"><text class="scene-sound is-large">tut tut !</text></g></g>
    </g></svg>`;
  },
  show(stage, key) { stage.style.setProperty("--lift", `${LIFT_HEIGHTS[key] ?? 120}`); },
  film: (() => {
    const lasts = 8600;
    const { ground, at } = LIFT;
    const rolls = (left, nose = 0, up = -14) => ({ transform: `translate(${left}px, ${ground + up}px) rotate(${nose}deg)` });
    const lifts = height => ({ transform: `translateY(${-height}px)` });
    const looks = (left, top, scale) => ({ transform: `translate(${left}px, ${top}px) scale(${scale})` });
    return { lasts, moves: [...doorOpens(lasts),
      [".lift-robot", [0, rolls(-190, 0, 0)], [900, rolls(-190, 0, 0), "cubic-bezier(.3, .4, .4, 1)"], [2100, rolls(400, 0, 0), "ease-out"], [2220, rolls(408, 2.4, 0), "ease-in-out"], [2420, rolls(404, 0, 0)],
        [3700, rolls(404, 0, 0), "cubic-bezier(.4, 0, .6, .9)"], [4900, rolls(at - 250, 0, 0)], [5020, rolls(at - 170, -5, -8)], [5140, rolls(at - 90, 0, -14), "ease-out"], [5500, rolls(at + 10, 3.4), "ease-in-out"], [5760, rolls(at)], [lasts, rolls(at)]],
      [".lift-robot .wheel", [0, { transform: "rotate(-900deg)" }], [900, { transform: "rotate(-900deg)" }, "cubic-bezier(.3, .4, .4, 1)"], [2100, { transform: "rotate(-420deg)" }], [3700, { transform: "rotate(-420deg)" }, "ease-in-out"], [5500, { transform: "rotate(0deg)" }], [lasts, { transform: "rotate(0deg)" }]],
      popsAt(".horn", 2500, lasts, -6),
      [".lift-door", [0, { transform: "none" }], [2950, { transform: "none" }, "ease-in-out"], [3650, { transform: "translateY(-300px)" }], [lasts, { transform: "translateY(-300px)" }]],
      [".lift-green", [0, { opacity: 0 }], [2940, { opacity: 0 }], [2960, { opacity: 1 }], [lasts, { opacity: 1 }]],
      [".lift-raised", [0, lifts(0)], [6000, lifts(0), "ease-in-out"], [7300, lifts(120)], [lasts, lifts(120)]],
      [".lift-arms", [0, { transform: "scaleY(.02)" }], [6000, { transform: "scaleY(.02)" }, "ease-in-out"], [7300, { transform: "scaleY(.6)" }], [lasts, { transform: "scaleY(.6)" }]],
      [".camera", [0, looks(0, 0, 1)], [3700, looks(0, 0, 1), "ease-in-out"], [5500, looks(-560, 0, 1)], [7200, looks(-560, 0, 1), "ease-in-out"], [8100, looks(-728, 0, 1)], [lasts, looks(-728, 0, 1)]],
      [".check-panel", [0, { transform: "translateY(-112%)" }], [7500, { transform: "translateY(-112%)" }, "cubic-bezier(.3, 1.3, .5, 1)"], [lasts, { transform: "none" }]],
    ] };
  })(),
};
