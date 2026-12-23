// The directions to start from: each gives every setting its value, the one kept first.

const TODAY = {
  sun: "none", sunStrength: 24, sunShade: 9, sunWarmth: 55, sunSize: 100, sunSoftness: 4, sunOnPaint: false, sunMoves: false,
  wallColor: "slate", shape: "mass", convex: 0, concave: 0, gap: 3, height: 9, front: "plain", rim: 3, side: 0,
  pattern: "plain", patternStrength: 15, variation: 0, decor: "none", decorDensity: 30,
  far: "same", ring: 1, fade: 50, centered: true,
  floorColor: "gray", floorPattern: "lines", line: 100, slabGap: 3, slabRadius: 6, checker: 0, checkerTint: 0, floorVariation: 0, five: 10, fineGrid: 0, fineGridWalls: false, scuffs: 0,
  square: "today", markInk: 70, toPaint: "today", toPaintFill: 35, breathe: false,
  shadow: 10, shadowStrength: 10, robotShadow: 0, boardRadius: 0, thickness: 0, boardDark: 35,
};

const DIRECTIONS = {
  // The values the owner keeps (2026-12-23), the start of what is still to decide.
  kept: { title: "Kept", text: "The owner's settings so far: graphite walls cut in cells, a white checkered floor with a fine grid, a thin board.", values: {
    ...TODAY, wallColor: "graphite", convex: 2, concave: 2, height: 10, rim: 5, pattern: "grid", variation: 2,
    floorColor: "white", checker: 3, fineGrid: 5, markInk: 10, robotShadow: 2.5, thickness: 5,
  } },
  today: { title: "Today", text: "The map as the application draws it.", values: TODAY },
  touchup: { title: "Touch-up", text: "The same tiles: clear goals, soft corners, a relief on every side.", values: {
    ...TODAY, convex: 10, concave: 8, side: 3, square: "outlined", toPaint: "outlined", toPaintFill: 30, shadow: 12, shadowStrength: 15, robotShadow: 2, boardRadius: 6,
  } },
  raised: { title: "Raised walls", text: "Thick walls along the paths; nothing past them, so the level has its own shape.", values: {
    ...TODAY, convex: 14, concave: 10, height: 18, side: 3, far: "gone", square: "outlined", toPaint: "outlined", toPaintFill: 30,
    shadow: 18, shadowStrength: 16, robotShadow: 4, boardRadius: 12, thickness: 8,
  } },
  workshop: { title: "Workshop", text: "The robot at work: warm slabs, hatched panels, vents and bolts.", values: {
    ...TODAY, wallColor: "graphite", convex: 6, concave: 4, height: 13, side: 2, pattern: "hatch", patternStrength: 8, decor: "workshop", decorDensity: 30,
    floorColor: "linen", floorPattern: "slabs", slabGap: 3, slabRadius: 5, checker: 2, scuffs: 25, square: "dock", toPaint: "outlined",
    shadow: 14, shadowStrength: 16, robotShadow: 3, boardRadius: 8,
  } },
  bricks: { title: "Toy bricks", text: "A building set on a table: one brick per cell, on a thick board.", values: {
    ...TODAY, wallColor: "indigo", shape: "blocks", convex: 10, concave: 6, gap: 3, height: 14, rim: 2.5, side: 2, pattern: "studs", patternStrength: 26, variation: 9,
    floorColor: "white", floorPattern: "dots", line: 170, five: 9, square: "pad", toPaint: "dashed", toPaintFill: 30,
    shadow: 14, shadowStrength: 16, robotShadow: 3.5, boardRadius: 16, thickness: 14,
  } },
  hedges: { title: "Hedges", text: "A garden maze: leafy walls, bushes and flowers, a gravel path.", values: {
    ...TODAY, wallColor: "hedge", shape: "hedge", convex: 0, concave: 0, height: 13, rim: 3, side: 2, pattern: "leaves", patternStrength: 26, decor: "garden", decorDensity: 40,
    floorColor: "linen", floorPattern: "slabs", slabGap: 2.5, slabRadius: 10, floorVariation: 3, scuffs: 45, square: "outlined", toPaint: "outlined",
    shadow: 14, shadowStrength: 18, robotShadow: 3.5, boardRadius: 12, thickness: 8,
  } },
  town: { title: "Little town", text: "Streets between houses seen from above: roofs, skylights and chimneys.", values: {
    ...TODAY, wallColor: "clay", shape: "blocks", convex: 4, concave: 3, gap: 2, height: 21, front: "windows", rim: 2, side: 0, pattern: "roof", patternStrength: 18, variation: 22, decor: "roofs", decorDensity: 38,
    floorColor: "gray", floorPattern: "slabs", slabGap: 2.5, slabRadius: 3, checker: 2, square: "pad", toPaint: "dashed", toPaintFill: 30,
    shadow: 20, shadowStrength: 17, robotShadow: 4, boardRadius: 8, thickness: 8,
  } },
  model: { title: "White model", text: "An architect's model: white walls that only their shadow draws.", values: {
    ...TODAY, wallColor: "white", convex: 5, concave: 3, height: 15, rim: 0, side: 2, far: "gone", ring: 1,
    floorColor: "stone", floorPattern: "crosses", line: 200, five: 8, square: "recess", toPaint: "outlined", toPaintFill: 40,
    shadow: 24, shadowStrength: 22, robotShadow: 4.5, boardRadius: 8, thickness: 10,
  } },
  night: { title: "Night shift", text: "A dark floor where the paints glow; the blue then needs a look.", values: {
    ...TODAY, wallColor: "steel", convex: 12, concave: 10, height: 14, side: 2, far: "gone", ring: 1,
    floorColor: "night", floorPattern: "dots", line: 250, five: 14, square: "pad", markInk: 80, toPaint: "outlined", toPaintFill: 25,
    shadow: 16, shadowStrength: 40, robotShadow: 4, boardRadius: 14, thickness: 8,
  } },
};
