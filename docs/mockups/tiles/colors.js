// The colors of the tiles: the floors, the walls, and how the other shades follow from them.

const INK = "#222935";
const PAINTS = { red: "#dc2f34", yellow: "#ffb300", blue: "#2459d6" };

// A floor: its base, and the line between two cells. The gray is the one of today.
const FLOORS = {
  gray: { base: "#e1e5ea", line: "#cad1da" },
  white: { base: "#f4f6f8", line: "#d9dfe7" },
};

// A wall: its top, seen from above, its front, the side that faces the bottom of the map, and its
// rim, the edge that takes the light. The slate is the one of today.
const WALLS = {
  slate: { top: "#5d687a", front: "#3f4857", rim: "#7d899c" },
  graphite: { top: "#444c5a", front: "#2b313c", rim: "#717782" },
};

const channels = color => [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16));
const toHex = values => "#" + values.map(value =>
  Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, "0")).join("");
// From `from` toward `to`: 0 is `from`, 1 is `to`, and past 1 goes on the same way.
const mix = (from, to, part) => {
  const [a, b] = [channels(from), channels(to)];
  return toHex(a.map((value, index) => value + (b[index] - value) * part));
};

const luminance = color => channels(color).map(value => value / 255)
  .map(value => value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
// The contrast ratio of two colors (WCAG).
const contrast = (first, second) => {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

// A color made as dark as it takes to stand out on the floor by `ratio`, or kept as it is when it
// already does.
const darkenFor = (color, floor, ratio) => {
  let shade = color;
  for (let part = 1; part > 0 && contrast(shade, floor) < ratio; part -= 0.01) shade = toHex(channels(color).map(value => value * part));
  return shade;
};

// A number from 0 to 1 that depends on the cell alone, so that a detail stays at its place.
const chance = (x, y, salt = 0) => {
  let value = 0;
  for (const part of [x + 101, y + 57, salt + 13]) {
    value = Math.imul(value ^ part, 0x9e3779b1);
    value = Math.imul(value ^ (value >>> 15), 0x85ebca6b);
    value ^= value >>> 13;
  }
  return (value >>> 0) / 4294967296;
};
