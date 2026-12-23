// The objects on top of the walls: small, in the shades of the wall, never the shape of an item, of
// a goal or of a paint, so that the learner never takes one for a thing of the program.

const DECOR = {
  workshop: [
    // A vent.
    shade => `<rect x="-13" y="-10" width="26" height="20" rx="4" fill="${shade.dark}"/><path d="M-8 -4.5H8M-8 0H8M-8 4.5H8" stroke="${shade.light}" stroke-width="2.2" stroke-linecap="round"/>`,
    // A plate and its four bolts.
    shade => `<rect x="-14" y="-14" width="28" height="28" rx="4" fill="${shade.light}" opacity=".55"/><g fill="${shade.dark}"><circle cx="-9" cy="-9" r="2"/><circle cx="9" cy="-9" r="2"/><circle cx="-9" cy="9" r="2"/><circle cx="9" cy="9" r="2"/></g>`,
    // A fan.
    shade => `<circle r="13" fill="${shade.dark}"/><path d="M0 0C-2 -8 5 -11 7 -7S4 -1 0 0C8 -2 11 5 7 7S1 4 0 0C2 8 -5 11 -7 7S-4 1 0 0C-8 2 -11 -5 -7 -7S-1 -4 0 0" fill="${shade.light}"/><circle r="2.4" fill="${shade.dark}"/>`,
    // Two pipes.
    shade => `<path d="M-14 -6H6a6 6 0 0 1 6 6V14M-14 5H-2a4 4 0 0 1 4 4V14" stroke="${shade.dark}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-14 -7.2H6a7 7 0 0 1 7 7" stroke="${shade.light}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  ],
  garden: [
    // A round bush.
    shade => `<g fill="${shade.dark}"><circle cx="-7" cy="4" r="9"/><circle cx="7" cy="5" r="9"/><circle cx="0" cy="-5" r="10"/></g><g fill="${shade.light}"><circle cx="-6" cy="1" r="6.5"/><circle cx="7" cy="1" r="6.5"/><circle cx="1" cy="-7" r="7"/></g>`,
    // Three small white flowers.
    shade => [[-9, 4], [3, -7], [9, 7]].map(([x, y]) => `<g transform="translate(${x} ${y})" fill="#fdfdfb"><circle cx="0" cy="-3" r="2.5"/><circle cx="3" cy="0" r="2.5"/><circle cx="0" cy="3" r="2.5"/><circle cx="-3" cy="0" r="2.5"/><circle r="1.9" fill="${shade.dark}"/></g>`).join(""),
    // Two stones.
    () => `<path d="M-13 6q-1 -11 8 -12q9 -1 9 8q0 6 -8 6q-8 1 -9 -2z" fill="#a9aca6"/><path d="M-9 -1q2 -4 6 -4" stroke="#c9ccc5" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M5 10q0 -7 6 -6q5 1 4 6q-1 3 -5 3q-5 0 -5 -3z" fill="#93968f"/>`,
    // A tuft of grass.
    shade => `<path d="M-6 8Q-8 -2 -12 -6M-1 8Q-1 -4 0 -11M5 8Q6 -1 11 -6" stroke="${shade.light}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  ],
  roofs: [
    // A skylight.
    shade => `<rect x="-11" y="-13" width="22" height="26" rx="2.5" fill="${shade.dark}"/><rect x="-8" y="-10" width="16" height="20" rx="1" fill="#c4dcea"/><path d="M-8 4L4 -10H8V-7L-8 10Z" fill="#e6f2f8"/><path d="M-8 0H8" stroke="${shade.dark}" stroke-width="1.8"/>`,
    // A chimney, and its shadow.
    shade => `<path d="M-9 -7V13H9L15 5" fill="${INK}" opacity=".18" transform="translate(-6 4)"/><rect x="-9" y="-9" width="18" height="18" rx="2" fill="${shade.light}"/><rect x="-5" y="-5" width="10" height="10" rx="1.5" fill="${INK}"/>`,
    // A cat asleep: the player who looks finds it.
    shade => `<ellipse cx="0" cy="3" rx="11" ry="8" fill="${INK}"/><circle cx="-8" cy="-3" r="6" fill="${INK}"/><path d="M-13 -6L-12.5 -12L-8.5 -8.5L-4.5 -11.5L-3.5 -5Z" fill="${INK}"/><path d="M10 6Q15 0 8 -5" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-11 -3q1.4 1.6 2.6 0M-7 -3q1.4 1.6 2.6 0" stroke="${shade.light}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
    // A sunshade, from above.
    shade => `<circle cx="-2.5" cy="2.5" r="12.5" fill="${INK}" opacity=".2"/><circle r="12.5" fill="#f7f1e6"/><path d="${[0, 1, 2, 3].map(slice => {
      const [from, to] = [slice * 90, slice * 90 + 45].map(degrees => degrees / 180 * Math.PI);
      return `M0 0L${(12.5 * Math.cos(from)).toFixed(2)} ${(12.5 * Math.sin(from)).toFixed(2)}A12.5 12.5 0 0 1 ${(12.5 * Math.cos(to)).toFixed(2)} ${(12.5 * Math.sin(to)).toFixed(2)}Z`;
    }).join("")}" fill="${shade.light}"/><circle r="2" fill="${shade.dark}"/>`,
  ],
};

// An object is drawn whole: on a wall whose top holds it, moved a little from its middle.
function drawDecor(ground, style, top) {
  const shade = { dark: mix(top, INK, 0.38), light: mix(top, "#ffffff", 0.3) };
  const kinds = DECOR[style.decor];
  return ground.wallCells.filter(({ x, y }) => chance(x, y, 9) < style.decorDensity / 100).map(({ x, y }) => {
    // The cat is rarer than the others.
    let kind = Math.floor(chance(x, y, 10) * kinds.length);
    if (style.decor === "roofs" && kind === 2 && chance(x, y, 11) > 0.2) kind = 0;
    const shift = salt => (chance(x, y, salt) - 0.5) * 8;
    const middle = (CELL - style.height) / 2;
    const scale = Math.min(1, middle / 20);
    return `<g transform="translate(${(x * CELL + CELL / 2 + shift(12)).toFixed(1)} ${(y * CELL + middle + shift(13) / 2).toFixed(1)}) scale(${scale.toFixed(2)})">${kinds[kind](shade)}</g>`;
  }).join("");
}
