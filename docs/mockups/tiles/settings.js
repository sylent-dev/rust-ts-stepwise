// Every value of the tiles that the page tunes, by groups: a list, a slider or a switch. The
// lengths are in the units of the drawings, 64 for a cell.

const slider = (label, min, max, unit = "", step = 1) => ({ label, min, max, step, unit });
const list = (label, options) => ({ label, options });
const toggle = label => ({ label, toggle: true });
const titles = table => Object.fromEntries(Object.entries(table).map(([key, { title }]) => [key, title]));

const GROUPS = [
  { title: "Light on the floor", open: true, settings: {
    softShade: slider("Soft shade past the shadows", 0, 30, " %", 0.5),
    softReach: slider("How far it goes", 10, 128),
    softness: slider("Its softness", 2, 30),
    footShade: slider("Shade at the foot of the walls", 0, 30, " %", 0.5),
    sunlight: slider("Sun on the rest of the floor", 0, 100, " %"),
    sunWarmth: slider("Warmth of the sun", 0, 100, " %"),
    sunBeside: toggle("Sun only beside the walls"),
    sweep: slider("Shade away from the sun", 0, 20, " %", 0.5),
  } },
  { title: "Walls", open: true, settings: {
    wallColor: list("Color", titles(WALLS)),
    shape: list("Shape", { mass: "One mass", blocks: "One block per cell", hedge: "Bumpy, a hedge" }),
    convex: slider("Rounding of the corners", 0, 30),
    concave: slider("Rounding of the inner corners", 0, 30),
    gap: slider("Gap between the blocks", 0, 10),
    height: slider("Height of the front", 0, 30),
    front: list("Front", { plain: "Plain", windows: "Windows", planks: "Planks" }),
    rim: slider("Light rim", 0, 8, "", 0.5),
    side: slider("Relief on the sides", 0, 8, "", 0.5),
  } },
  { title: "Top of the walls", open: true, settings: {
    pattern: list("Pattern", { plain: "Plain", grid: "Cells", hatch: "Hatching", bricks: "Bricks", planks: "Planks", studs: "Studs", roof: "Roof tiles", leaves: "Leaves" }),
    patternStrength: slider("Strength of the pattern", 0, 60, " %"),
    variation: slider("Shades from a cell to the next", 0, 40, " %"),
    decor: list("Objects", { none: "None", workshop: "Workshop", garden: "Garden", roofs: "Roofs" }),
    decorDensity: slider("How many objects", 0, 100, " %"),
  } },
  { title: "Walls far from the floor", open: true, settings: {
    far: list("Look", { same: "The same", paler: "Paler", gone: "Not drawn" }),
    ring: slider("Drawn up to", 1, 3, " cells"),
    fade: slider("How pale", 0, 100, " %"),
    centered: toggle("Centered on what is drawn"),
  } },
  { title: "Floor", open: true, settings: {
    floorColor: list("Color", titles(FLOORS)),
    floorPattern: list("Cells", { lines: "Lines", slabs: "Slabs", crosses: "Crosses at the corners", dots: "Dots at the corners" }),
    line: slider("Strength of the lines", 0, 300, " %", 10),
    slabGap: slider("Joint between the slabs", 0, 8, "", 0.5),
    slabRadius: slider("Rounding of the slabs", 0, 20),
    checker: slider("Checkerboard", 0, 16, " %"),
    checkerTint: slider("Yellow-brown of its dark cells", 0, 30, " %", 0.5),
    floorVariation: slider("Shades from a cell to the next", 0, 12, " %"),
    five: slider("Line every five cells", 0, 40, " %"),
    fineGrid: slider("Fine grid, 16 squares a cell", 0, 60, " %"),
    fineGridWalls: toggle("Fine grid on the walls too"),
    scuffs: slider("Wear", 0, 100, " %"),
  } },
  { title: "Goals", open: true, settings: {
    square: list("Square and slot", { today: "Today", outlined: "Outlined", recess: "Recess", pad: "Landing pad", dock: "Charging dock" }),
    markInk: slider("Strength of their line", 10, 100, " %"),
    toPaint: list("Paint to do", { today: "Today", outlined: "Outlined", dashed: "Dashes to follow", stripes: "Stripes" }),
    toPaintFill: slider("Fill of the paint to do", 0, 80, " %"),
    breathe: toggle("The square breathes"),
  } },
  { title: "Light and board", open: true, settings: {
    shadow: slider("Length of the shadows", 0, 32),
    shadowStrength: slider("Strength of the shadows", 0, 45, " %"),
    robotShadow: slider("Shadow of the robot and items", 0, 10, "", 0.5),
    border: slider("Low border around the map", 0, 16),
    boardRadius: slider("Rounding of the corners of floor", 0, 32),
    thickness: slider("Thickness of the board", 0, 24),
    boardDark: slider("Darkness of its side", 0, 100, " %"),
  } },
];

const SETTINGS = Object.assign({}, ...GROUPS.map(({ settings }) => settings));

// A value read from the address, or nothing when the setting doesn't take it.
function readValue(name, text) {
  const setting = SETTINGS[name];
  if (setting.options) return Object.hasOwn(setting.options, text) ? text : undefined;
  if (setting.toggle) return text === "true" ? true : text === "false" ? false : undefined;
  const value = Number(text);
  return text !== "" && value >= setting.min && value <= setting.max ? value : undefined;
}
