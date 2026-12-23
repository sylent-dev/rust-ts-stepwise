// Every value of the tiles that the page tunes, by groups: a list, a slider or a switch. The
// lengths are in the units of the drawings, 64 for a cell.

const slider = (label, min, max, unit = "", step = 1) => ({ label, min, max, step, unit });
const list = (label, options) => ({ label, options });
const toggle = label => ({ label, toggle: true });

const GROUPS = [
  // Still to decide.
  { title: "Goals", open: true, settings: {
    goalLine: list("Outline", { none: "None", full: "Full line", dashed: "Dashes" }),
    lineWidth: slider("Its width", 1, 6, "", 0.5),
    lineContrast: slider("Its contrast with the floor", 1.5, 6, "", 0.1),
    toPaintFill: slider("Fill of the paint to do", 0, 80, " %"),
    placeFill: slider("Fill of the square and the slot", 0, 100, " %"),
    paintLine: toggle("Outline on the paint done too"),
  } },
  // Kept by the owner, closed until one has to be tuned again.
  { title: "Walls", settings: {
    convex: slider("Rounding of the corners", 0, 30),
    concave: slider("Rounding of the inner corners", 0, 30),
    height: slider("Height of the front", 0, 30),
    rim: slider("Light rim", 0, 8, "", 0.5),
    wallCells: slider("Lines between the cells", 0, 60, " %"),
    variation: slider("Shades from a cell to the next", 0, 40, " %"),
  } },
  { title: "Floor", settings: {
    line: slider("Lines between the cells", 0, 300, " %", 10),
    five: slider("Line every five cells", 0, 40, " %"),
    fineGrid: slider("Fine grid, 16 squares a cell", 0, 60, " %"),
    checker: slider("Checkerboard", 0, 16, " %"),
  } },
  { title: "Shadows", settings: {
    shadow: slider("Length of those of the walls", 0, 32),
    shadowStrength: slider("Their strength", 0, 45, " %"),
    robotShadow: slider("Of the robot and the items", 0, 10, "", 0.5),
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
