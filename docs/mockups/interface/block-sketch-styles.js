// The cartoon styles tried for the inspection in volume, on the same scenes: how a face is painted for the light
// it gets (from -1 to 1), what is behind the robot, its eyes, and how a sound is written.
const eyeLines = (view, [x, y, z], mood, way, color, width) => mood === "squint"
  ? view.line([[x + way * 2.8, y + 2.6, z], [x - way * 2.2, y, z], [x + way * 2.8, y - 2.6, z]], color, width)
  : view.line(view.oval([x, y - 1.2, z], 2.9, 3, 20, 160), color, width);
const isLine = mood => mood === "squint" || mood === "happy";
const isDark = color => luminance(color) < .09;
const textAt = ({ x, y, turn = -8 }, size, font, more, text) => `<text transform="translate(${x} ${y}) rotate(${turn})" text-anchor="middle" font-family="${font}" font-size="${size}" ${more}>${text}</text>`;
const tierOf = (light, limits, values) => values[limits.findIndex(limit => light > limit)] ?? values.at(-1);

const SKETCH_STYLES = {
  // The one of the game: flat tones, an even ink, the light floor of the maps.
  game: {
    ink: INK, line: 6, far: 190, ridge: "#222935",
    paint: (color, light) => ({ fill: mix(color, INK, tierOf(light, [.55, .1], [0, .12, .26])) }),
    back: view => `<rect width="400" height="260" fill="#f4f6f8"/>${view.grid("#d9e0e9")}${view.shadow(INK, `opacity=".16"`)}`,
    eye: (view, place, mood, way) => isLine(mood) ? eyeLines(view, place, mood, way, "#3fc3ff", 5) : view.face(view.oval(place, ...(mood === "wow" ? [3.7, 3.9] : [3, 3])), "#3fc3ff"),
    say: ({ text, size = 34, ...at }) => textAt(at, size, "Fredoka", `font-weight="600" fill="${INK}" stroke="#fff" stroke-width="8" stroke-linejoin="round" paint-order="stroke"`, text),
  },
  // Black and white, screentones, lines that run to the action, huge sounds; the amber alone is kept.
  manga: {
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
  },
  // An animated film: no ink, round shapes under two lights, a warm lamp and a turquoise one, eyes that shine.
  film: {
    ink: "#241a4a", line: 0, far: 150, ridge: "#151034", filter: color => isDark(color) ? "film-gloss" : "film-soft",
    paint: (color, light) => {
      const base = color === "#ffffff" ? "#f3f1ff" : isDark(color) ? mix(color, "#2a2266", .55) : color;
      const part = Math.min(1, Math.max(0, (light + .35) / 1.2));
      return { fill: mix(mix(base, "#3a2b86", .62), mix(base, "#fff0cf", .3), part * part * (3 - 2 * part)) };
    },
    back: view => {
      const y = Math.max(-20, view.horizon());
      return `<rect width="400" height="260" fill="url(#film-floor)"/>${view.grid("#ffffff", .8, 2.4, `opacity=".13"`)}<rect y="-10" width="400" height="${Math.max(0, y + 10)}" fill="url(#film-wall)"/>
        ${y > 30 ? [60, 150, 290].map((x, index) => `<circle cx="${x}" cy="${y * .42 + index * 7}" r="${20 - index * 3}" fill="${["#ffd98a", "#7ff0e0", "#ff9ec4"][index]}" opacity=".45" filter="url(#film-blur)"/>`).join("") : ""}
        <path d="M150 -20H250L350 260H50Z" fill="url(#film-beam)" filter="url(#film-blur)"/><ellipse cx="200" cy="176" rx="170" ry="62" fill="#ffe2a6" opacity=".34" filter="url(#film-blur)"/>${view.shadow("#160d3d", `opacity=".62" filter="url(#film-near)"`, 4)}`;
    },
    eye: (view, [x, y, z], mood, way) => isLine(mood) ? `<g filter="url(#film-glow)">${eyeLines(view, [x, y, z], mood, way, "#9beaff", 5.5)}</g>`
      : `<g filter="url(#film-glow)">${view.face(view.oval([x, y, z], 4, mood === "wow" ? 4.6 : 4.2), "url(#film-iris)")}</g>${view.face(view.oval([x - way * .4, y - .2, z], mood === "wow" ? 1.4 : 1.9, mood === "wow" ? 1.6 : 2.3), "#10204d")}${view.face(view.oval([x - 1.1, y + 1.5, z], 1, 1.1), "#fff")}${view.face(view.oval([x + 1.2, y - 1.4, z], .5, .5), "#fff", `opacity=".8"`)}${mood === "wow" ? "" : view.face(view.oval([x, y + .4, z], 4.6, 4.6, 32 - way * 9, 148 - way * 9), "#221c52")}`,
    say: () => "",
    front: () => `<rect width="400" height="260" fill="url(#film-vignette)"/>`,
  },
  // A cartoon of the 1930s: sepia, eyes cut like a pie, a hand that shakes, the grain and the iris of the film.
  old: {
    ink: "#1d1510", star: "#f3e8cd", line: 6.5, far: 170, ridge: "#8a775a", whole: "old-hand", mouth: true,
    paint: (color, light) => ({ fill: mix("#241a13", "#f3e8cd", Math.min(1, Math.sqrt(luminance(color === "#2b3342" ? "#ffffff" : color)) * 1.02) * tierOf(light, [.4, 0], [1, .9, .74])) }),
    back: view => { const y = Math.max(0, view.horizon()); return `<rect width="400" height="260" fill="#d9c8a0"/><rect width="400" height="${y}" fill="#c7b48a"/><path d="M0 ${y}H400" stroke="#1d1510" stroke-width="3"/>${view.grid("#a8946a", 1, 2.4)}${view.shadow("#1d1510", `opacity=".45"`)}`; },
    eye: (view, [x, y, z], mood, way) => {
      if (isLine(mood)) return eyeLines(view, [x, y, z], mood, way, "#1d1510", 5);
      return view.face([[x, y, z], ...view.oval([x, y, z], 2.9, mood === "wow" ? 5 : 4.4, 62, 388)], "#1d1510");
    },
    say: ({ text, size = 34, ...at }) => textAt(at, size * .95, "Limelight", `fill="#f3e8cd" stroke="#1d1510" stroke-width="7" stroke-linejoin="round" paint-order="stroke"`, text),
    front: () => `<path d="M58 0V260M311 0V260" stroke="#f3e8cd" stroke-width="1" opacity=".5"/><rect width="400" height="260" filter="url(#old-grain)" opacity=".3"/><rect width="400" height="260" fill="url(#old-iris)"/>`,
  },
  // A comic of the 1960s: rays of flat color, printed dots for the shades, sounds in a burst.
  pop: {
    ink: "#14121a", line: 8, far: 125, ridge: "#8f9bb3",
    paint: (color, light) => {
      const base = { "#d5dbe3": "#ffe14d", "#c3cad4": "#ffffff", "#7d8798": "#ff5b4d", "#3a4250": "#27336b", "#2b3342": "#1b1a26" }[color] ?? color;
      return { fill: base, over: light > .5 ? "" : isDark(base) ? "url(#dots-black)" : light > .05 ? "url(#dots-blue)" : "url(#dots-blue-large)" };
    },
    back: (view, mood) => {
      const [first, second] = mood === "action" ? ["#ff4d3d", "#ffb300"] : ["#19a7e0", "#56c8f0"];
      return `<rect width="400" height="260" fill="${first}"/>${Array.from({ length: 14 }, (_, index) => { const at = turn => `${200 + 420 * Math.cos(turn)} ${140 + 420 * Math.sin(turn)}`; return `<path d="M200 140L${at(index / 7 * Math.PI)}L${at((index + .5) / 7 * Math.PI)}Z" fill="${second}"/>`; }).join("")}<rect width="400" height="260" fill="url(#dots-fade)"/>${view.shadow("#14121a", `opacity=".85"`)}`;
    },
    eye: (view, [x, y, z], mood, way) => isLine(mood) ? eyeLines(view, [x, y, z], mood, way, "#4fd2ff", 6)
      : view.face(view.oval([x, y, z], 3.6, mood === "wow" ? 4.4 : 3.8), "#4fd2ff") + view.face(view.oval([x - 1.1, y + 1.3, z], 1.2, 1.3), "#fff"),
    say: ({ text, size = 34, x, y, turn = -8 }) => {
      const [wide, high] = [text.length * size * .25 + 16, size * .72];
      const burst = Array.from({ length: 28 }, (_, index) => { const angle = index / 14 * Math.PI; const far = index % 2 ? 1 : 1.32 + chance(index, 5) * .3; return `${(wide * far * Math.cos(angle)).toFixed(1)} ${(high * far * Math.sin(angle) - size * .3).toFixed(1)}`; }).join("L");
      return `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M${burst}Z" fill="#fff" stroke="#14121a" stroke-width="5" stroke-linejoin="round"/><text text-anchor="middle" font-family="Bangers" font-size="${size * 1.15}" fill="#ff4d3d" stroke="#14121a" stroke-width="5" stroke-linejoin="round" paint-order="stroke" letter-spacing="1">${text}</text></g>`;
    },
    front: () => `<rect x="3" y="3" width="394" height="254" fill="none" stroke="#14121a" stroke-width="6"/>`,
  },
  // A French-speaking comic, the clear line: one thin ink, flat soft colors, a caption that tells.
  clear: {
    ink: "#1c1c22", line: 3.4, far: 210, ridge: "#23272f",
    paint: (color, light) => {
      const base = { "#ffffff": "#fdf8ea", "#3a4250": "#5b6673", "#2b3342": "#39424f", "#d5dbe3": "#b9d3d6", "#7d8798": "#c0573f", "#c3cad4": "#dfe3da" }[color] ?? color;
      return { fill: light > 0 ? base : mix(base, "#6b5a4a", .16) };
    },
    back: view => {
      const y = Math.max(0, view.horizon());
      const props = y > 44 ? `<g stroke="#1c1c22" stroke-width="2" transform="translate(0 ${y - 118})"><rect x="26" y="22" width="78" height="54" fill="#bfe0ee"/><path d="M65 22V76M26 49H104" fill="none"/><rect x="286" y="18" width="92" height="52" fill="#c99a5b"/><path d="M300 30v22M312 30l10 24M338 30v26M352 32a7 7 0 1 0 .1 0M368 30v18" fill="none" stroke-width="3" stroke-linecap="round"/></g>` : "";
      return `<rect width="400" height="260" fill="#e9d6a6"/>${view.grid("#d2ba84", 1, 2)}<rect width="400" height="${y}" fill="#a9cbb4"/>${y ? `<path d="M0 ${y}H400" stroke="#1c1c22" stroke-width="2"/><rect y="${y - 10}" width="400" height="10" fill="#7fa58d"/>` : ""}${props}${view.shadow("#cdb27a")}`;
    },
    eye: (view, place, mood, way) => isLine(mood) ? eyeLines(view, place, mood, way, "#8adcff", 4) : view.face(view.oval(place, 3.1, mood === "wow" ? 3.9 : 3.2), "#8adcff", `stroke="#1c1c22" stroke-width="2"`) + view.face(view.oval([place[0], place[1], place[2]], 1, 1.1), "#1c1c22"),
    say: ({ text, size = 34, ...at }) => textAt(at, size, "Bangers", `fill="#d8432f" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke" letter-spacing="1"`, text),
    front: caption => (caption ? `<rect x="10" y="10" width="${caption.length * 7.1 + 18}" height="26" fill="#fbf0b8" stroke="#1c1c22" stroke-width="2"/><text x="19" y="28" font-family="Patrick Hand" font-size="17" fill="#1c1c22">${caption}</text>` : "") + `<rect x="1" y="1" width="398" height="258" fill="none" stroke="#1c1c22" stroke-width="3"/>`,
  },
};
// The game again, with what works best in the others: eyes that look, and lines that run to the action.
SKETCH_STYLES.lively = {
  ...SKETCH_STYLES.game,
  far: 130,
  back: (view, mood) => `${SKETCH_STYLES.game.back(view, mood)}${mood === "action" ? Array.from({ length: 56 }, (_, index) => {
    const [angle, inner, wide] = [(index + chance(index, 4) * .8) / 56 * 2 * Math.PI, 128 + chance(index, 5) * 46, .008 + chance(index, 6) * .02];
    const at = (radius, turn) => `${(200 + 1.35 * radius * Math.cos(turn)).toFixed(1)} ${(136 + radius * Math.sin(turn)).toFixed(1)}`;
    return `<path d="M${at(inner, angle)}L${at(320, angle - wide)}L${at(320, angle + wide)}Z" fill="${index % 3 ? "#b9c5d3" : PAINTS.yellow}"/>`;
  }).join("") : ""}`,
  eye: (view, [x, y, z], mood, way) => isLine(mood) ? eyeLines(view, [x, y, z], mood, way, "#3fc3ff", 5.5)
    : view.face(view.oval([x, y, z], 3.7, mood === "wow" ? 4.6 : 4), "#3fc3ff") + view.face(view.oval([x - way * .5, y - .2, z], mood === "wow" ? 1.5 : 1.9, mood === "wow" ? 2 : 2.7), INK) + view.face(view.oval([x - 1.1, y + 1.6, z], 1.05, 1.2), "#fff"),
};
const SKETCH_NAMES = {
  lively: ["42 · The game, livelier", "The game (36), with eyes that look around and lines that run to the action."],
  game: ["36 · The game", "Flat tones and an even ink, on the floor of the maps: the robot of the levels, in volume."],
  manga: ["37 · Manga", "Black and white, dots and rushing lines, huge sounds. The amber alone stays."],
  film: ["38 · Animated film", "No ink: round shapes, a warm lamp and a turquoise one, eyes that shine."],
  old: ["39 · Cartoon of the 1930s", "Sepia, eyes cut like a pie, a hand that shakes, the grain and the iris of the film."],
  pop: ["40 · Comic of the 1960s", "Rays of flat color, printed dots, sounds in a burst."],
  clear: ["41 · Clear line", "One thin ink and soft flat colors, a caption that tells the story."],
};
// The patterns, the lights and the grains that the styles point to, once in the page.
const dotsPattern = (name, size, radius, color, turn = 45, opacity = 1) => `<pattern id="${name}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})"><circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="${color}" opacity="${opacity}"/></pattern>`;
const fadeOf = (name, kind, stops, more = "") => `<${kind}Gradient id="${name}" ${more}>${stops.map(([at, color, opacity = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`).join("")}</${kind}Gradient>`;
const sketchDefinitions = () => `<svg width="0" height="0" style="position: absolute" aria-hidden="true"><defs>
  ${dotsPattern("tone-light", 4.4, 1, "#0c0c0f")}${dotsPattern("tone-dark", 3.8, 1.45, "#0c0c0f")}${dotsPattern("tone-shadow", 3.2, 1.5, "#0c0c0f")}
  <pattern id="tone-fade" width="400" height="260" patternUnits="userSpaceOnUse">${Array.from({ length: 13 }, (_, row) => Array.from({ length: 58 }, (_, column) => `<circle cx="${column * 7 + (row % 2) * 3.5}" cy="${row * 6}" r="${(2.7 * (1 - row / 13)).toFixed(2)}" fill="#0c0c0f"/>`).join("")).join("")}</pattern>
  ${dotsPattern("dots-blue", 5.4, 1.35, "#2f8fe0")}${dotsPattern("dots-blue-large", 5.4, 2.05, "#2f8fe0")}${dotsPattern("dots-black", 5, 1.3, "#000", 45, .55)}${dotsPattern("dots-fade", 9, 2.2, "#14121a", 45, .12)}
  ${fadeOf("film-wall", "linear", [[0, "#0f2a4a"], [.7, "#1d6b80"], [1, "#2f9aa0"]], `x1="0" y1="0" x2="0" y2="1"`)}${fadeOf("film-floor", "linear", [[0, "#4a3a92"], [1, "#8b6fd0"]], `x1="0" y1="0" x2="0" y2="1"`)}
  ${fadeOf("film-beam", "linear", [[0, "#fff3cf", .34], [1, "#fff3cf", 0]], `x1="0" y1="0" x2="0" y2="1"`)}${fadeOf("film-vignette", "radial", [[.6, "#120a33", 0], [1, "#120a33", .6]], `cx=".5" cy=".5" r=".75"`)}
  ${fadeOf("film-iris", "radial", [[0, "#e6fbff"], [.45, "#66d9ff"], [1, "#1a7fdc"]], `cx=".5" cy=".6" r=".6"`)}${fadeOf("old-iris", "radial", [[.62, "#120c08", 0], [.8, "#120c08", .5], [.93, "#120c08", 1]], `cx=".5" cy=".5" r=".64"`)}
  <filter id="film-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter><filter id="film-near" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="film-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4" result="halo"/><feMerge><feMergeNode in="halo"/><feMergeNode in="halo"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="film-gloss" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="4" result="puff"/>
    <feSpecularLighting in="puff" surfaceScale="6" specularConstant=".5" specularExponent="38" lighting-color="#d9e6ff" result="lamp"><feDistantLight azimuth="240" elevation="34"/></feSpecularLighting><feComposite in="lamp" in2="SourceAlpha" operator="in" result="lamp"/>
    <feSpecularLighting in="puff" surfaceScale="6" specularConstant=".7" specularExponent="14" lighting-color="#31e0d2" result="edge"><feDistantLight azimuth="25" elevation="16"/></feSpecularLighting><feComposite in="edge" in2="SourceAlpha" operator="in" result="edge"/>
    <feBlend in="lamp" in2="SourceGraphic" mode="screen" result="lit"/><feBlend in="edge" in2="lit" mode="screen"/></filter>
  <filter id="film-soft" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3.4" result="puff"/>
    <feSpecularLighting in="puff" surfaceScale="5" specularConstant=".5" specularExponent="22" lighting-color="#fff4d8" result="lamp"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="lamp" in2="SourceAlpha" operator="in" result="lamp"/>
    <feSpecularLighting in="puff" surfaceScale="6" specularConstant=".8" specularExponent="11" lighting-color="#31e0d2" result="edge"><feDistantLight azimuth="25" elevation="22"/></feSpecularLighting><feComposite in="edge" in2="SourceAlpha" operator="in" result="edge"/>
    <feGaussianBlur in="SourceGraphic" stdDeviation=".9" result="soft"/><feComposite in="soft" in2="SourceAlpha" operator="in" result="soft"/><feBlend in="lamp" in2="soft" mode="screen" result="lit"/><feBlend in="edge" in2="lit" mode="screen"/></filter>
  <filter id="old-hand" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="old-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .04  0 0 0 2.2 -1"/></filter>
</defs></svg>`;
