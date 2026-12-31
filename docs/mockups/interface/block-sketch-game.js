// The first family of the storyboard: the robot of the levels, in volume.
SKETCH_STYLES.game = {
  ink: INK, line: 6, far: 190, ridge: "#222935", wall: "#c3cad4",
  paint: (color, light) => ({ fill: mix(color, INK, tierOf(light, [.55, .1], [0, .12, .26])) }),
  back: view => `<rect width="400" height="260" fill="#f4f6f8"/>${view.grid("#d9e0e9")}${view.shadow(INK, `opacity=".16"`)}`,
  eye: (view, place, mood, way) => isLine(mood) ? eyeLines(view, place, mood, way, "#3fc3ff", 5) : view.face(view.oval(place, ...(mood === "wow" ? [3.7, 3.9] : [3, 3])), "#3fc3ff"),
};
// With eyes that look, and lines that run to the action.
SKETCH_STYLES.lively = {
  ...SKETCH_STYLES.game,
  far: 130,
  back: (view, mood) => SKETCH_STYLES.game.back(view, mood) + (mood === "action" ? rushing({ count: 56, inner: 128, wide: .018, color: index => index % 3 ? "#b9c5d3" : PAINTS.yellow }) : ""),
  eye: lookingEye({ iris: "#3fc3ff", pupil: INK }),
};
// The garage at night: two lamps, an amber one and a blue one, and the lights of the robot.
SKETCH_STYLES.night = {
  ...SKETCH_STYLES.lively,
  ink: "#06080c", line: 5.5, ridge: "#06080c", wall: "#2b3648", door: "#1c2430", outside: "#2459d6", star: PAINTS.yellow,
  paint: (color, light) => {
    const base = mix(color, "#0f1626", isDark(color) ? .3 : .34);
    return { fill: light > .55 ? mix(base, "#ffc44d", .34) : light > .1 ? base : mix(base, "#1f4fe0", .62) };
  },
  back: (view, mood) => `${wholeRect("#121824")}${view.grid("#33415a", .8, 2.2)}<ellipse cx="120" cy="215" rx="190" ry="60" fill="#ffb300" opacity=".26" filter="url(#wide-blur)"/><ellipse cx="330" cy="200" rx="130" ry="60" fill="#2459d6" opacity=".55" filter="url(#wide-blur)"/>
    ${mood === "action" ? `<g filter="url(#glow)" opacity=".85">${rushing({ count: 30, inner: 150, wide: .008, color: index => index % 2 ? "#ffb300" : "#4d86ff" })}</g>` : ""}${view.shadow("#000", `opacity=".6"`)}`,
  eye: (view, place, mood, way) => `<g filter="url(#glow)">${lookingEye({ iris: "#5fd2ff", pupil: "#0b1b33" })(view, place, mood, way)}</g>`,
  sign: "#ffb300",
};
// Cut paper: sheets laid on each other, without ink, in the three paints of the game.
SKETCH_STYLES.paper = {
  ...SKETCH_STYLES.lively,
  ink: "#222935", line: 0, far: 210, ridge: "#6b7587", wall: "#f0dcc0", door: "#e4533f", outside: "#8fc9ea", star: PAINTS.yellow, filter: () => "paper-lift", whole: "paper-cut",
  paint: (color, light) => {
    const base = { "#ffffff": "#fffaf0", "#3a4250": "#33415c", "#2b3342": "#28344d", "#c3cad4": "#d9d3c7", "#d5dbe3": "#ffb300", "#7d8798": "#e4533f", "#444c5a": "#2459d6" }[color] ?? color;
    return { fill: mix(base, "#5a3d2b", tierOf(light, [.55, .1], [0, .1, .22])) };
  },
  back: (view, mood) => `${wholeRect(mood === "action" ? "#f6c445" : "#f7ecd8")}${mood === "action" ? `<g filter="url(#paper-lift)">${rushing({ count: 16, inner: 96, wide: .085, color: index => ["#e4533f", "#fffaf0", "#2459d6"][index % 3] })}</g>` : `<g filter="url(#paper-lift)"><circle cx="318" cy="74" r="50" fill="#ffb300"/></g>`}
    <g filter="url(#paper-lift)"><path d="M-10 ${Math.max(118, view.horizon())}Q90 ${Math.max(104, view.horizon() - 14)} 210 ${Math.max(116, view.horizon())}T410 ${Math.max(112, view.horizon() - 4)}V270H-10Z" fill="#efe3cb"/></g>${view.grid("#d9c8a6", 0, 2.2)}${view.shadow("#5a3d2b", `opacity=".25"`)}`,
  eye: (view, place, mood, way) => `<g filter="url(#paper-lift)">${lookingEye({ iris: "#4cbcf0", pupil: "#28344d" })(view, place, mood, way)}</g>`,
};
