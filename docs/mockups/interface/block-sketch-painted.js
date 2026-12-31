// The third family of the storyboard: pictures painted by hand, in the spirit of the great Japanese animated films:
// wide skies, gouache, a soft light, nature that comes in everywhere. Only the manner is taken: no character nor
// place of a film.
const paintedCloud = (x, y, size, salt, [lit, body, shade]) => [[.05, .17, 1, shade], [0, 0, 1, body], [-.05, -.1, .8, lit]].map(([right, down, scale, color]) => Array.from({ length: 11 }, (_, index) => {
  const hill = Math.sin(Math.PI * (index + .5) / 11);
  return `<circle cx="${(x + (index - 5) * size * .2 + right * size).toFixed(1)}" cy="${(y - hill * size * (.3 + .34 * chance(index, salt)) + down * size).toFixed(1)}" r="${(size * scale * (.13 + .2 * hill + .06 * chance(index, salt + 1))).toFixed(1)}" fill="${color}"/>`;
}).join("")).join("");
const paintedTree = (x, y, size, salt, [lit, body, shade]) => [[0, .12, 1, shade], [0, 0, .94, body], [-.12, -.16, .66, lit]].map(([right, down, scale, color]) => Array.from({ length: 9 }, (_, index) => {
  const [angle, far] = [index / 9 * 2 * Math.PI, size * .42 * (.5 + chance(index, salt) * .7)];
  return `<circle cx="${(x + far * Math.cos(angle) + right * size).toFixed(1)}" cy="${(y - size * .5 + far * .8 * Math.sin(angle) + down * size).toFixed(1)}" r="${(size * scale * .34).toFixed(1)}" fill="${color}"/>`;
}).join("")).join("");
const paintedGrass = (count, top, colors, salt, high = 20) => Array.from({ length: count }, (_, index) => {
  const [x, y, up, lean] = [chance(index, salt) * 410 - 5, top + chance(index, salt + 1) * (268 - top), high * (.5 + chance(index, salt + 2)), (chance(index, salt + 3) - .35) * 14];
  return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(lean * .2).toFixed(1)} ${(-up * .6).toFixed(1)} ${lean.toFixed(1)} ${(-up).toFixed(1)}" fill="none" stroke="${colors[index % colors.length]}" stroke-width="${(1.4 + chance(index, salt + 4) * 1.6).toFixed(1)}" stroke-linecap="round"/>`;
}).join("");
const paintedFlowers = (count, top, colors, salt) => Array.from({ length: count }, (_, index) => `<circle cx="${(chance(index, salt) * 400).toFixed(1)}" cy="${(top + chance(index, salt + 1) * (252 - top)).toFixed(1)}" r="${(1.3 + chance(index, salt + 2) * 1.5).toFixed(1)}" fill="${colors[index % colors.length]}"/>`).join("");
const paintedHill = (y, up, color, salt) => `<path d="M-10 ${y}${Array.from({ length: 6 }, (_, index) => `Q${(index * 70 + 25).toFixed(0)} ${(y - up * (.4 + chance(index, salt))).toFixed(1)} ${(index + 1) * 70} ${(y - up * .3 * chance(index, salt + 1)).toFixed(1)}`).join("")}V${y + 60}H-10Z" fill="${color}"/>`;
// The robot in gouache: a warm light, a cool shade, a brown line, softer than the ink of the game.
const gouache = ({ lamp, shade, warmth = .16, depth = .3, colors = {} }) => (color, light) => {
  const base = { "#ffffff": "#fbf5e4", "#3a4250": "#59656a", "#2b3342": "#3f4c55", "#c3cad4": "#cfd2c4", "#d5dbe3": "#c4cfc8", "#7d8798": "#8a8f88", "#444c5a": "#8c9484", [PAINTS.yellow]: "#efb340", ...colors }[color] ?? color;
  return { fill: light > .5 ? mix(base, lamp, warmth) : light > .08 ? mix(base, shade, depth * .35) : mix(base, shade, depth) };
};
const softEye = lookingEye({ iris: "#7fd0ea", pupil: "#26343f", wide: 3.6, high: 3.9, line: 4.5, more: (view, [x, y, z]) => view.face(view.oval([x + 1.2, y - 1.6, z], .6, .6), "#fff", `opacity=".85"`) });
const PAINTED = {
  ink: "#4b3a30", line: 3, far: 165, low: .42, whole: "gouache", eye: softEye, star: "#ffe9a3",
  say: ({ text, size = 34, ...at }) => textAt(at, size * .8, "Fredoka", `font-weight="500" fill="#4b3a30" stroke="#fdf6e3" stroke-width="7" stroke-linejoin="round" paint-order="stroke"`, text),
};
// A summer morning: the garage is in a meadow, under big clouds.
SKETCH_STYLES.meadow = {
  ...PAINTED,
  ridge: "#3f4a4d", house: true, wall: "#f0e4c9", door: "#c25f4e", outside: "#5b4a45", sign: "#f3c24a",
  paint: gouache({ lamp: "#fff3c9", shade: "#5f83a8" }),
  back: (view, mood) => {
    const y = Math.min(170, Math.max(34, view.horizon()));
    return `${wholeRect("url(#meadow-sky)")}${paintedCloud(92, y - 14, 120, 60, ["#ffffff", "#f6f8fb", "#bcd0e6"])}${paintedCloud(322, y - 4, 98, 64, ["#ffffff", "#f3f6fa", "#b3c9e2"])}
      ${paintedHill(y + 3, 26, "#8fb7a5", 70)}${paintedHill(y + 6, 13, "#6fa57a", 72)}${paintedTree(36, y + 7, 30, 74, ["#8cc06a", "#5f9c55", "#3f7a4b"])}${paintedTree(64, y + 7, 20, 76, ["#8cc06a", "#5f9c55", "#3f7a4b"])}${paintedTree(372, y + 8, 34, 78, ["#8cc06a", "#5f9c55", "#3f7a4b"])}
      <rect y="${y + 3}" width="400" height="260" fill="url(#meadow-grass)"/>${view.grid("#d8eaa0", 0, 2, `opacity=".45"`)}${paintedGrass(210, y + 14, ["#9ccb62", "#77b153", "#5d9a4c"], 80, 9)}${mood === "action" ? `<g opacity=".5">${rushing({ count: 34, inner: 150, wide: .008, color: () => "#fffdf0", salt: 82 })}</g>` : ""}${view.shadow("#2f5a3c", `opacity=".45"`, 3)}`;
  },
  front: () => `${paintedGrass(90, 246, ["#4f8a45", "#6da84f", "#86bd58"], 86, 30)}${paintedFlowers(26, 226, ["#fff6d8", "#ffd45e", "#f08a7a"], 90)}${wholeRect("url(#paint-grain)", `opacity=".5"`)}`,
};
const workshopWindow = `<g stroke="#5d3a28"><rect x="-17" y="-12" width="34" height="24" fill="url(#sunset-sky)" stroke-width="2.4"/><path d="M0 -12V12M-17 0H17" stroke-width="1.6"/><path d="M-20 13.5H20" stroke-width="3"/></g>${paintedTree(13, 12, 7, 108, ["#a9b85c", "#7d9448", "#566f3c"])}`;
// The end of an afternoon in a wooden workshop: a low sun comes in, dust floats in it.
SKETCH_STYLES.workshop = {
  ...PAINTED,
  ridge: "#33302e", wall: "#a8744a", door: "#7d4f33", outside: "url(#sunset-sky)", planks: workshopWindow, sign: "#f2d9a0", star: "#ffe08a",
  paint: gouache({ lamp: "#ffd48a", shade: "#6a4a63", warmth: .34, depth: .42 }),
  back: (view, mood) => {
    const y = Math.min(170, Math.max(34, view.horizon()));
    return `${wholeRect("#b98352")}${Array.from({ length: 15 }, (_, index) => `<rect x="${index * 28 - 6}" y="-10" width="27" height="${y + 12}" fill="${mix("#a06a42", "#c99662", chance(index, 100))}"/>`).join("")}
      <g><rect x="28" y="${y - 96}" width="104" height="66" fill="url(#sunset-sky)" stroke="#5d3a28" stroke-width="6"/>${paintedTree(108, y - 30, 26, 104, ["#d9a648", "#a7853f", "#6f6a3c"])}<path d="M80 ${y - 96}V${y - 30}M28 ${y - 63}H132" stroke="#5d3a28" stroke-width="4"/></g>
      <g><path d="M262 ${y - 52}H392" stroke="#5d3a28" stroke-width="6"/>${[[276, 22, "#7f9d8c"], [298, 16, "#d8a24e"], [318, 26, "#b9604a"], [352, 14, "#e2cfa3"]].map(([x, high, color]) => `<rect x="${x}" y="${y - 55 - high}" width="16" height="${high}" rx="4" fill="${color}"/>`).join("")}${paintedTree(380, y - 54, 20, 108, ["#a9b85c", "#7d9448", "#566f3c"])}</g>
      <rect y="${y}" width="400" height="260" fill="url(#workshop-floor)"/>${view.grid("#8a5836", .8, 2, `opacity=".55"`)}<g filter="url(#near-blur)" opacity=".5"><path d="M40 ${y - 90}L132 ${y - 90}L330 270H120Z" fill="#ffe2a0"/></g>
      ${mood === "action" ? `<g opacity=".4">${rushing({ count: 34, inner: 150, wide: .008, color: () => "#fff0c4", salt: 110 })}</g>` : ""}${view.shadow("#3c2333", `opacity=".5"`, 3)}`;
  },
  front: () => `<g filter="url(#glow)">${paintedFlowers(34, 40, ["#fff3cf", "#ffdf94"], 114)}</g>${wholeRect("url(#warm-edge)")}${wholeRect("url(#paint-grain)", `opacity=".5"`)}`,
};
// The forest at night: mist between the trunks, fireflies, and the two eyes of the robot.
SKETCH_STYLES.forest = {
  ...PAINTED,
  ink: "#15272b", ridge: "#101d22", house: true, wall: "#5d7a6c", door: "#2f4a4c", outside: "#ffcf6b", sign: "#ffd982", star: "#eaffb0",
  paint: gouache({ lamp: "#d4f0c0", shade: "#0f3a4c", warmth: .12, depth: .62, colors: { "#ffffff": "#cfe0d0", "#c3cad4": "#93aca2", "#d5dbe3": "#8aa89f", "#444c5a": "#4f6b5c", "#3a4250": "#38505a", "#2b3342": "#223842" } }),
  back: (view, mood) => {
    const y = Math.min(170, Math.max(34, view.horizon()));
    const trunks = (count, color, wide, salt) => Array.from({ length: count }, (_, index) => { const x = (index + chance(index, salt) * .8) * 400 / count; const w = wide * (.6 + chance(index, salt + 1)); return `<path d="M${(x - w * .5).toFixed(1)} -10L${(x + w * .5).toFixed(1)} -10L${(x + w * .6).toFixed(1)} ${y}Q${(x + w).toFixed(1)} ${y + 8} ${(x + w * 1.6).toFixed(1)} ${y + 12}H${(x - w * 1.6).toFixed(1)}Q${(x - w).toFixed(1)} ${y + 8} ${(x - w * .6).toFixed(1)} ${y}Z" fill="${color}"/>`; }).join("");
    return `${wholeRect("url(#forest-sky)")}<circle cx="296" cy="${y - 62}" r="24" fill="#f4f7d8" filter="url(#glow)"/>${trunks(13, "#2f6a69", 9, 120)}<ellipse cx="200" cy="${y - 4}" rx="260" ry="26" fill="#a8d8c4" opacity=".4" filter="url(#wide-blur)"/>${trunks(6, "#17424a", 20, 124)}
      <rect y="${y + 4}" width="400" height="260" fill="url(#forest-floor)"/>${view.grid("#8fc9a0", 0, 1.8, `opacity=".22"`)}${paintedGrass(190, y + 14, ["#3f7a5c", "#2c6150", "#5b9468"], 128, 9)}<ellipse cx="170" cy="216" rx="130" ry="30" fill="#9fe6ea" opacity=".3" filter="url(#wide-blur)"/>
      ${mood === "action" ? `<g opacity=".4">${rushing({ count: 34, inner: 150, wide: .008, color: () => "#dff7c9", salt: 132 })}</g>` : ""}${view.shadow("#06181c", `opacity=".6"`, 3)}`;
  },
  eye: (view, place, mood, way) => `<g filter="url(#glow)">${softEye(view, place, mood, way)}</g>`,
  say: ({ text, size = 34, ...at }) => textAt(at, size * .8, "Fredoka", `font-weight="500" fill="#fff6d0" stroke="#15323a" stroke-width="7" stroke-linejoin="round" paint-order="stroke"`, text),
  front: () => `${paintedGrass(80, 248, ["#0f3034", "#1b4a48", "#2a6354"], 136, 32)}<g filter="url(#glow)">${paintedFlowers(24, 24, ["#f3ff9e", "#d6ff8a", "#fff2a0"], 140)}</g>${wholeRect("url(#cool-edge)")}${wholeRect("url(#paint-grain)", `opacity=".5"`)}`,
};
