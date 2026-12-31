// 6. The stickers: every number at once, a sticker each with its emotion, stuck one after the other. Under the
// pointer, a sticker peels off and the robot says its line.
const STICKER_TILTS = { programs: -4, steps: 3, cells: -2, done: 4, hints: 3, manual: -3, stopped: 4, hardest: -3, star: -2, walls: 2 };
const STICKER_ORDER = ["programs", "steps", "walls", "cells", "done", "hints", "manual", "star", "stopped", "hardest"];
CLASS_LOOKS.stickers = {
  draw: () => `<div class="stickers">${STICKER_ORDER.map((key, index) => {
    const { emotion, color, value, name, label, says } = classNumber(key);
    return `<div class="sticker is-${color} of-${key}" style="--tilt:${STICKER_TILTS[key]}deg;--late:${index * .13}s"><div>
      ${classHead(emotion)}<b class="${name ? "is-name" : ""}">${name ?? classDigits(value)}</b><span>${name ? `${value} ${key === "star" ? "fois" : "programmes"}` : label}</span></div>
      <p class="class-said">${inFrench(says)}</p></div>`;
  }).join("")}</div>`,
};
