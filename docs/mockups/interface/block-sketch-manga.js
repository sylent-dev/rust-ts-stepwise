// The second family of the storyboard: manga.
SKETCH_STYLES.manga = {
  ink: "#0c0c0f", line: 6.5, far: 105, ridge: "#fff",
  paint: (color, light) => color === PAINTS.yellow ? { fill: PAINTS.yellow, over: light > .5 ? "" : "url(#tone-light)" }
    : isDark(color) ? { fill: light > .6 ? "#3a3a42" : "#0c0c0f" } : { fill: "#fff", over: tierOf(light, [.5, .1], ["", "url(#tone-light)", "url(#tone-dark)"]) },
  back: (view, mood) => `<rect width="400" height="260" fill="#fff"/>${mood === "action"
    ? Array.from({ length: 84 }, (_, index) => {
      const [angle, inner, wide] = [(index + chance(index, 1) * .8) / 84 * 2 * Math.PI, 118 + chance(index, 2) * 50, .006 + chance(index, 3) * .016];
      const at = (radius, turn) => `${(200 + 1.35 * radius * Math.cos(turn)).toFixed(1)} ${(132 + radius * Math.sin(turn)).toFixed(1)}`;
      return `<path d="M${at(inner, angle)}L${at(320, angle - wide)}L${at(320, angle + wide)}Z"/>`;
    }).join("")
    : `<rect width="400" height="260" fill="url(#tone-fade)"/>${view.grid("#0c0c0f", 0, 1.6)}`}${view.shadow("url(#tone-shadow)")}`,
  eye: (view, [x, y, z], mood, way) => isLine(mood) ? eyeLines(view, [x, y, z], mood, way, "#fff", 5)
    : view.face(view.oval([x, y, z], 3.5, mood === "wow" ? 4.7 : 4.1), "#fff") + view.face(view.oval([x - way * .5, y, z], mood === "wow" ? 1.4 : 2.2, mood === "wow" ? 1.9 : 3), "#0c0c0f") + view.face(view.oval([x - 1, y + 1.5, z], 1, 1.2), "#fff"),
  say: ({ text, kana = text, size = 34, ...at }) => textAt(at, size * 1.12, "Reggae One", `fill="#0c0c0f" stroke="#fff" stroke-width="10" stroke-linejoin="round" paint-order="stroke"`, kana)
    + textAt({ ...at, x: at.x + 4, y: at.y + size * .72 }, size * .58, "Bangers", `fill="#0c0c0f" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke"`, text),
  front: () => `<path fill="#fff" fill-rule="evenodd" d="M0 0H400V260H0Z M10 14L392 6L388 252L6 246Z"/><path d="M10 14L392 6L388 252L6 246Z" fill="none" stroke="#0c0c0f" stroke-width="5"/>`,
};
Object.assign(SKETCH_STYLES.manga, { wall: "#f2f2f2", door: "#ffffff", outside: "#ffffff" });
const mangaFrame = (path, color = "#0c0c0f") => `<path fill="#fff" fill-rule="evenodd" d="M0 0H400V260H0Z ${path}"/><path d="${path}" fill="none" stroke="${color}" stroke-width="5"/>`;
const splatter = (color, salt) => Array.from({ length: 26 }, (_, index) => { const [angle, far] = [chance(index, salt) * 2 * Math.PI, 96 + chance(index, salt + 1) * 96]; return `<circle cx="${(200 + 1.3 * far * Math.cos(angle)).toFixed(1)}" cy="${(135 + .8 * far * Math.sin(angle)).toFixed(1)}" r="${(1 + chance(index, salt + 2) ** 3 * 8).toFixed(1)}" fill="${color}"/>`; }).join("");
// Shōnen, at full heat: very close, on black, an amber aura, a robot that means it.
SKETCH_STYLES.shonen = {
  ...SKETCH_STYLES.manga,
  far: 78, zoom: .94, line: 8, wall: "#c3cad4", door: "#ffffff", outside: "#ffb300", star: "#fff",
  back: (view, mood) => {
    const flames = (size, color) => `<path d="M${Array.from({ length: 34 }, (_, index) => { const angle = index / 17 * Math.PI; const far = size * (index % 2 ? .74 : 1.05 + chance(index, 9) * .42) * (Math.sin(angle) < 0 ? 1.25 : .9); return `${(196 + 1.25 * far * Math.cos(angle)).toFixed(1)} ${(150 + far * Math.sin(angle)).toFixed(1)}`; }).join("L")}Z" fill="${color}"/>`;
    return `${wholeRect("#0c0c0f")}${rushing({ count: 96, inner: mood === "action" ? 96 : 150, wide: .014, color: () => "#fff", salt: 20 })}${mood === "action" ? flames(118, "#fff") + flames(106, PAINTS.yellow) : ""}${splatter(mood === "action" ? "#0c0c0f" : "#fff", 30)}${view.shadow("#0c0c0f")}`;
  },
  // A lid that slants down toward the middle.
  eye: (view, [x, y, z], mood, way) => isLine(mood) ? eyeLines(view, [x, y, z], mood, way, "#fff", 6.5)
    : view.face(view.oval([x, y, z], 3.8, 4.4), "#fff") + view.face(view.oval([x - way * .8, y - .8, z], 1.5, 1.9), "#0c0c0f")
      + view.face([[x - way * 4.6, y + .8, z], [x + way * 4.6, y + 3.6, z], [x + way * 4.6, y + 4.7, z], [x - way * 4.6, y + 4.7, z]], "#0c0c0f"),
  say: ({ text, kana = text, size = 34, ...at }) => ["#0c0c0f\" stroke-width=\"20", "#fff\" stroke-width=\"10"].map(stroke => textAt({ ...at, turn: -13 }, size * (size > 26 ? 1.3 : .9), "Reggae One", `fill="#0c0c0f" stroke="${stroke}" stroke-linejoin="round" paint-order="stroke"`, kana)).join("")
    + textAt({ ...at, x: at.x + 6, y: at.y + size * .85, turn: -13 }, size * .62, "Bangers", `fill="${PAINTS.yellow}" stroke="#0c0c0f" stroke-width="7" stroke-linejoin="round" paint-order="stroke"`, text),
  front: () => mangaFrame("M4 26L396 4L384 256L14 240Z"),
};
// Kawaii: pastels, a plum ink, eyes full of stars, pink cheeks.
SKETCH_STYLES.kawaii = {
  ...SKETCH_STYLES.manga,
  ink: "#6d4070", line: 5.5, far: 150, ridge: "#8d6aa8", wall: "#ffd9e6", door: "#c9efe9", outside: "#bfe9ff", sign: "#ff7fae", signText: "#fff", star: "#fff27a",
  paint: (color, light) => {
    const base = { "#ffffff": "#fffafc", "#3a4250": "#c3a6e6", "#2b3342": "#5d4a86", "#c3cad4": "#ffd0e0", "#d5dbe3": "#a9e8df", "#7d8798": "#ff9dbf", "#717782": "#ff9dbf", "#444c5a": "#b8a5ea", [PAINTS.yellow]: "#ffe06b" }[color] ?? color;
    return { fill: mix(base, "#b06ac0", tierOf(light, [.5, .1], [0, .1, .22])) };
  },
  back: (view, mood) => `${wholeRect(mood === "action" ? "#ffc9dd" : "#ffe6ef")}${mood === "action" ? rushing({ count: 22, inner: 104, wide: .07, color: index => index % 2 ? "#ffe3ee" : "#fff3b8", salt: 40 }) : wholeRect("url(#kawaii-dots)")}${mood === "action" ? "" : view.grid("#ffffff", 1, 3)}${view.shadow("#d98bb4", `opacity=".5"`)}`,
  eye: lookingEye({ iris: "#54d6e6", pupil: "#3b2a66", wide: 4.5, high: 4.9, line: 6, more: (view, [x, y, z], mood, way) => view.face(view.oval([x + 1.5, y - 1.9, z], .8, .8), "#fff") + view.face(view.oval([x + way * 5, y - 4.2, z], 2, 1.1), "#ff9dbf") + (way > 0 ? view.line(view.oval([0, y - 2.6, z], 1.5, 1.4, 200, 340), "#fff", 2.6) : "") }),
  say: ({ text, kana = text, size = 34, ...at }) => textAt(at, size * 1.05, "Reggae One", `fill="#ff7fae" stroke="#fff" stroke-width="9" stroke-linejoin="round" paint-order="stroke"`, kana) + textAt({ ...at, x: at.x + 4, y: at.y + size * .74 }, size * .56, "Fredoka", `font-weight="600" fill="#6d4070" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke"`, text),
  front: () => `${[[34, 40, 9], [372, 214, 11], [30, 206, 7], [212, 26, 6]].map(([x, y, size]) => `<path d="M${x} ${y - size}Q${x} ${y} ${x + size} ${y}Q${x} ${y} ${x} ${y + size}Q${x} ${y} ${x - size} ${y}Q${x} ${y} ${x} ${y - size}Z" fill="#fff" stroke="#ff9dbf" stroke-width="1.5"/>`).join("")}<rect x="4" y="4" width="392" height="252" rx="18" fill="none" stroke="#fff" stroke-width="9"/>`,
};
// Pen and ink: hatching line by line, a gray wash, a touch of amber: the slow manga, for adults.
SKETCH_STYLES.pen = {
  ...SKETCH_STYLES.manga,
  ink: "#17161a", line: 3, far: 120, ridge: "#f5f0e4", whole: "pen-hand", wall: "#e6dfd0", door: "#d2c9b6", outside: "#f8f4ea", star: "#f5f0e4",
  paint: (color, light) => color === PAINTS.yellow ? { fill: "#eeb23c", over: light > .5 ? "" : "url(#hatch-light)" }
    : isDark(color) ? { fill: light > .55 ? "#4d4b50" : "#29282d", over: "url(#hatch-white)" }
      : { fill: mix(luminance(color) > .8 ? "#fbf8f0" : "#d3cdc0", "#8d8880", tierOf(light, [.5, .1], [0, .16, .3])), over: tierOf(light, [.5, .1], ["", "url(#hatch-light)", "url(#hatch-cross)"]) },
  back: (view, mood) => `${wholeRect("#f5f0e4")}<g filter="url(#wash)" opacity=".5"><ellipse cx="90" cy="60" rx="150" ry="46" fill="#a9a498"/><ellipse cx="330" cy="96" rx="120" ry="40" fill="#8f8a80"/><ellipse cx="210" cy="236" rx="230" ry="40" fill="#b5afa2"/></g>${mood === "action" ? rushing({ count: 170, inner: 126, wide: .004, color: () => "#17161a", salt: 50 }) : view.grid("#8d8880", .5, 1.3)}${view.shadow("url(#hatch-shadow)")}`,
  say: ({ text, kana = text, size = 34, ...at }) => textAt(at, size * 1.1, "Reggae One", `fill="#f5f0e4" stroke="#17161a" stroke-width="2.2" stroke-linejoin="round"`, kana) + textAt({ ...at, x: at.x + 4, y: at.y + size * .7 }, size * .52, "Bangers", `fill="#17161a"`, text),
  front: () => mangaFrame("M9 9H391V251H9Z", "#17161a"),
};
