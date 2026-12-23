// The looks of the tiles: the one of the application today, and the one the owner keeps.

const TODAY = {
  wallColor: "slate", convex: 0, concave: 0, height: 9, rim: 3, wallCells: 0, variation: 0,
  floorColor: "gray", line: 100, five: 10, fineGrid: 0, checker: 0,
  shadow: 10, shadowStrength: 10, robotShadow: 0,
};

// The values the owner keeps (2026-12-23): graphite walls cut in cells, a white checkered floor
// with a fine grid. The goals stay as today: an outline around them was tried, then refused.
const KEPT = {
  ...TODAY,
  wallColor: "graphite", convex: 2, concave: 2, height: 10, rim: 5, wallCells: 15, variation: 2,
  floorColor: "white", checker: 3, fineGrid: 5, robotShadow: 2.5,
};
