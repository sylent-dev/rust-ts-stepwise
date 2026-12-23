// The colors of the tiles: the floors, the walls, and how the other shades follow from them.

const INK = "#222935";
const PAINTS = { red: "#dc2f34", yellow: "#ffb300", blue: "#2459d6" };
// The outline of a cell to paint: the paint, darker, so that the yellow stands out too.
const PAINT_OUTLINES = { red: "#b81f27", yellow: "#a86a00", blue: "#1a46ad" };

// The warm tint of the dark cells of a checkerboard.
const CHECKER_TINT = "#b5812f";

// A floor: its base, and the line between two cells.
const FLOORS = {
  gray: { title: "Gray (today)", base: "#e1e5ea", line: "#cad1da" },
  white: { title: "White", base: "#f4f6f8", line: "#d9dfe7" },
  linen: { title: "Linen", base: "#ece7de", line: "#d6cebf" },
  sand: { title: "Sand", base: "#eadfc9", line: "#d3c3a4" },
  mint: { title: "Mint", base: "#dfeae3", line: "#c3d5ca" },
  ice: { title: "Ice", base: "#e0ecf4", line: "#c2d6e4" },
  lilac: { title: "Lilac", base: "#e7e3ef", line: "#cfc8de" },
  stone: { title: "Stone", base: "#cfd4da", line: "#b5bdc7" },
  night: { title: "Night", base: "#323b4b", line: "#434e61" },
};

// A wall: its top, seen from above, and its front, the side that faces the bottom of the map; its
// rim is its top, lighter, unless it is given.
const WALLS = {
  slate: { title: "Slate (today)", top: "#5d687a", front: "#3f4857", rim: "#7d899c" },
  graphite: { title: "Graphite", top: "#444c5a", front: "#2b313c" },
  steel: { title: "Steel", top: "#8593a8", front: "#5d6a7f" },
  white: { title: "White", top: "#fcfdfe", front: "#aeb8c6" },
  clay: { title: "Clay", top: "#b27d66", front: "#7c5243" },
  wood: { title: "Wood", top: "#a98662", front: "#745a40" },
  stone: { title: "Stone", top: "#a59f92", front: "#736d62" },
  hedge: { title: "Hedge", top: "#6d9676", front: "#466550" },
  pine: { title: "Pine", top: "#466b62", front: "#2c4741" },
  indigo: { title: "Indigo", top: "#62679c", front: "#40446f" },
  plum: { title: "Plum", top: "#80617f", front: "#563f56" },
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

// What is drawn on a floor is dark on a light floor, light on a dark one.
const markColor = floor => luminance(floor) < 0.2 ? "#ffffff" : INK;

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
