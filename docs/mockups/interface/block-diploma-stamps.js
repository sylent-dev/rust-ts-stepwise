// The stamp of the licence, in paint: "70" alone, since the line beside it already says LEVELS. Six to
// compare, each { title, says, draw(id, color, inside) } on 240 × 240: `color` is its paint, `inside` the
// color that is read on it; `ink` is true for the ink of a rubber stamp, which lets the card show through.
const seventy = (size, color, more = "") => `<text x="120" y="${120 + size * 0.355}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="${size}" fill="${color}"${more}>70</text>`;
// The ink that a rubber stamp leaves: rough on its edges, missing by places.
const wornInk = (id, holes = 5.6) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%">
  <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="8" result="grain"/>
  <feDisplacementMap in="SourceGraphic" in2="grain" scale="5" xChannelSelector="R" yChannelSelector="G" result="rough"/>
  <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -9 0 0 0 ${holes}" result="holes"/>
  <feComposite in="rough" in2="holes" operator="in"/></filter>`;

const STAMPS = {
  robot: {
    title: "21 · Painted by the robot", says: "The robot has painted the two figures itself, as on a map, and has just finished.",
    draw: (id, color) => `<path d="M26 56H92V200M170 56H214V200H146V92" fill="none" stroke="${color}" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>
      ${["robot", "eyes-lit"].map(part => `<image href="world-elements/daylight/${part}.svg" x="110" y="36" width="72" height="72"/>`).join("")}`,
  },
  rubber: {
    ink: true, title: "22 · Rubber stamp", says: "The stamp of an office, dipped in the paint of the game: a double ring, the ink missing by places.",
    draw: (id, color) => `${wornInk(id, 6)}<g filter="url(#${id})" transform="rotate(-10 120 120)"><circle cx="120" cy="120" r="106" fill="none" stroke="${color}" stroke-width="10"/><circle cx="120" cy="120" r="91" fill="none" stroke="${color}" stroke-width="4"/>${seventy(124, color)}</g>`,
  },
  splash: {
    title: "23 · Splash", says: "A bucket of paint thrown at the card, the figures left inside.",
    // The blot, then the paint thrown further on the side it was going to: [x, y, radius] of its drops,
    // those that touch it drawn out toward it.
    draw(id, color, inside) {
      const joined = [[214, 62, 9], [226, 104, 7], [196, 38, 6], [203, 176, 8], [150, 214, 8], [30, 172, 7], [22, 92, 6], [88, 212, 6], [64, 32, 7]];
      const alone = [[232, 34, 6], [216, 22, 3.5], [238, 70, 3.5], [12, 194, 4], [226, 196, 4], [172, 230, 3.5]];
      return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter>
        <g fill="${color}"><g filter="url(#${id})"><path d="M34 126C26 82 66 50 112 54 150 40 206 62 206 104 220 146 184 188 140 184 96 200 40 176 34 126z"/>
          ${joined.map(([x, y, size]) => `<path d="M${120 + (x - 120) * 0.55} ${120 + (y - 120) * 0.55}L${x} ${y}" stroke="${color}" stroke-width="${size * 1.7}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${size * 1.25}"/>`).join("")}</g>
          ${alone.map(([x, y, size]) => `<circle cx="${x}" cy="${y}" r="${size}"/>`).join("")}</g>${seventy(120, inside)}`;
    },
  },
  stencil: {
    title: "24 · Stencil", says: "The figures sprayed through a stencil, with its bridges, a mist of paint around and two drips.",
    draw: (id, color) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feMorphology operator="dilate" radius="5"/><feGaussianBlur stdDeviation="10" result="mist"/><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  12 0 0 0 -5.4" result="dots"/><feComposite in="mist" in2="dots" operator="in"/></filter>
      <mask id="${id}-bridges"><rect width="240" height="240" fill="#fff"/><path d="M171 30V210M30 92H76" stroke="#000" stroke-width="8"/></mask>
      <g filter="url(#${id})" opacity=".75">${seventy(178, color)}</g><g mask="url(#${id}-bridges)">${seventy(178, color)}</g>
      <path d="M69 176V214M196 158V204" stroke="${color}" stroke-width="7" stroke-linecap="round"/>`,
  },
  brush: {
    title: "25 · Brush", says: "Three strokes of a wide brush, dry at their end, the figures left inside.",
    draw: (id, color, inside) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".012 .16" numOctaves="3" seed="21" result="hairs"/><feDisplacementMap in="SourceGraphic" in2="hairs" scale="26" xChannelSelector="R" yChannelSelector="A" result="torn"/><feColorMatrix in="hairs" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -11 0 0 7.3" result="dry"/><feComposite in="torn" in2="dry" operator="in"/></filter>
      <g transform="rotate(-7 120 120)"><path d="M26 74H206M14 120H222M34 166H214" stroke="${color}" stroke-width="50" filter="url(#${id})"/>${seventy(136, inside)}</g>`,
  },
  tracks: {
    ink: true, title: "26 · Tracks", says: "The robot has driven through the paint, then in a circle around the figures: its two tracks make the ring.",
    draw: (id, color) => `${wornInk(id, 6.8)}<g filter="url(#${id})" fill="none" stroke="${color}"><circle cx="120" cy="120" r="108" stroke-width="13" stroke-dasharray="9.3 4.83"/><circle cx="120" cy="120" r="87" stroke-width="13" stroke-dasharray="9.3 4.36"/>${seventy(112, color, ' stroke="none"')}</g>`,
  },
};

const licenceStamp = (stamp, paint) => {
  const id = `diploma-stamp-${sheetsDrawn += 1}`;
  return `<svg class="lic-stamp${STAMPS[stamp].ink ? " is-ink" : ""}" viewBox="0 0 240 240" aria-hidden="true">${STAMPS[stamp].draw(id, PAINTS[paint], paint === "yellow" ? INK : "#fff")}</svg>`;
};
