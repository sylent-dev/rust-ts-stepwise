// The looks of the tiles: the one of the application today, the one the owner keeps, and what is
// still compared.

const TODAY = {
  wallColor: "slate", convex: 0, concave: 0, height: 9, rim: 3, wallCells: 0, variation: 0,
  floorColor: "gray", line: 100, five: 10, fineGrid: 0, checker: 0,
  goalLine: "none", lineWidth: 2.5, lineContrast: 3, toPaintFill: 35, placeFill: 100, paintLine: false,
  shadow: 10, shadowStrength: 10, robotShadow: 0,
};

// The values the owner keeps (2026-12-23): graphite walls cut in cells, a white checkered floor
// with a fine grid.
const KEPT = {
  ...TODAY,
  wallColor: "graphite", convex: 2, concave: 2, height: 10, rim: 5, wallCells: 15, variation: 2,
  floorColor: "white", checker: 3, fineGrid: 5, robotShadow: 2.5,
};

// The outlines of the goals to compare: what each one sets.
const OUTLINES = {
  none: { title: "Without", text: "The goals as today, on the new floor.", values: { goalLine: "none", toPaintFill: 35, placeFill: 100 } },
  thin: { title: "A thin line", text: "The goals as today, with a line around them.", values: { goalLine: "full", toPaintFill: 35, placeFill: 100 } },
  empty: { title: "To color in", text: "The line alone, or nearly: what is empty is still to do, what is full is done.", values: { goalLine: "full", toPaintFill: 12, placeFill: 25 } },
  dashed: { title: "Dashes", text: "A dashed line, as the place kept for something.", values: { goalLine: "dashed", toPaintFill: 25, placeFill: 50 } },
};
