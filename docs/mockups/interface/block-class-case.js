// 12. The diagnostic case: the garage in the dark, the robot comes in with its lights on, the cable of the case plugs
// into it, and the screen of the case becomes the whole report, its numbers on an odometer that rolls.
const odometer = value => `<span class="odometer">${[...classDigits(value)].map((sign, index) => /\d/.test(sign)
  ? `<i><u style="--digit:${sign};--late:${index * .08}s">${"0123456789".split("").map(digit => `<s>${digit}</s>`).join("")}</u></i>` : `<em></em>`).join("")}</span>`;
const CASE_LINES = ["Câble branché", "20 journaux lus", "9 points à contrôler"];
CLASS_LOOKS.case = {
  figures: odometer,
  scene: () => `<svg class="case-scene" viewBox="0 0 1280 632" preserveAspectRatio="xMidYMid slice">
      <defs><radialGradient id="case-light"><stop offset="0" stop-color="#3fc3ff" stop-opacity=".42"/><stop offset="1" stop-color="#3fc3ff" stop-opacity="0"/></radialGradient><linearGradient id="case-beam"><stop offset="0" stop-color="#ffd25e" stop-opacity=".5"/><stop offset="1" stop-color="#ffd25e" stop-opacity="0"/></linearGradient></defs>
      <rect width="1280" height="632" fill="#12161c"/><path d="${Array.from({ length: 20 }, (_, index) => `M${index * 72} 0V632`).join("")}${Array.from({ length: 10 }, (_, index) => `M0 ${index * 72}H1280`).join("")}" stroke="#ffffff10" stroke-width="2"/>
      <circle cx="262" cy="316" r="330" fill="url(#case-light)"/>
      <g><path d="M1000 372v-20q0-14 14-14h72q14 0 14 14v20" fill="none" stroke="#7d8798" stroke-width="12"/><rect x="902" y="370" width="296" height="182" rx="18" fill="${PAINTS.red}"/></g>
      <path class="case-cable" d="M262 400 C262 560 470 600 640 560 S800 470 900 470" fill="none" stroke="${PAINTS.yellow}" stroke-width="10" stroke-linecap="round" pathLength="1"/>
      <g class="case-plug"><rect x="244" y="394" width="36" height="30" rx="6" fill="${PAINTS.yellow}"/></g>
      <g class="case-lights"><path d="M0 0 L420 -130 V130Z" fill="url(#case-beam)"/></g>
      ${topRobot()}
      <g class="case-wire"><g transform="translate(-32 -32)">${DRAWINGS.robot}${topMarks()}</g></g>
      <g transform="translate(330 470)"><g class="case-click"><text class="scene-sound is-large">clic !</text></g></g>
    </svg>
    <div class="case-boot">${CASE_LINES.map((line, index) => `<p class="boot-${index}">${line}</p>`).join("")}</div>`,
  film: (() => {
    const lasts = 7000;
    const parks = (left, turn) => ({ transform: `translate(${left}px, 316px) rotate(${turn}deg) scale(4)` });
    const [far, near] = [{ transform: "translate(-200px, 316px) rotate(90deg) scale(4)", opacity: 1 }, { transform: "translate(262px, 316px) rotate(90deg) scale(4)", opacity: 1 }];
    const says = (index, at) => [`.boot-${index}`, [0, { opacity: 0 }], [at, { opacity: 0 }], [at + 60, { opacity: 1 }], [6100, { opacity: 1 }], [6300, { opacity: 0 }], [lasts, { opacity: 0 }]];
    const small = { clipPath: "inset(62% 10% 12% 54% round 14px)" };
    return { lasts, moves: [...doorOpens(lasts),
      [".robot", [0, far], [900, far, "cubic-bezier(.2, .6, .3, 1)"], [2300, near], [2500, near, movePop], [2900, { ...parks(262, 0), opacity: 1 }], [4300, { ...parks(262, 0), opacity: 1 }], [4900, { ...parks(262, 0), opacity: 0 }], [lasts, { ...parks(262, 0), opacity: 0 }]],
      [".case-lights", [0, { transform: "translate(-160px, 316px)", opacity: 1 }], [900, { transform: "translate(-160px, 316px)", opacity: 1 }, "cubic-bezier(.2, .6, .3, 1)"], [2300, { transform: "translate(302px, 316px)", opacity: 1 }], [2500, { transform: "translate(302px, 316px)", opacity: 1 }], [2620, { transform: "translate(302px, 316px)", opacity: 0 }], [lasts, { transform: "translate(302px, 316px)", opacity: 0 }]],
      [".case-cable", [0, { strokeDashoffset: "-1" }], [2700, { strokeDashoffset: "-1" }, "ease-in-out"], [3700, { strokeDashoffset: "0" }], [lasts, { strokeDashoffset: "0" }]],
      [".case-plug", [0, { opacity: 0 }], [3690, { opacity: 0 }], [3700, { opacity: 1 }], [lasts, { opacity: 1 }]],
      popsAt(".case-click", 3700, lasts),
      [".case-wire", [0, { opacity: 0 }], [4300, { opacity: 0 }], [4900, { opacity: 1 }], [lasts, { opacity: 1 }]],
      says(0, 4000), says(1, 4700), says(2, 5400),
      [".check-panel", [0, { ...small, color: "transparent" }], [6200, { ...small }, "cubic-bezier(.5, 0, .2, 1)"], [lasts, { clipPath: "inset(0% 0% 0% 0% round 14px)" }]],
      [".check-panel > *", [0, { opacity: 0 }], [6700, { opacity: 0 }], [lasts, { opacity: 1 }]],
    ] };
  })(),
};
