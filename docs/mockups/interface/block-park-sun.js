// The sun of the board: it is low behind the garage, and comes in through the door and between the slats of the
// shutter. It is as wide as the real one: each of its rays gives a shade of its own, a little aside from the others,
// so that a shade is sharp at its foot and melts farther away, without any filter.
const SUN_ASIDE = .55;
const SUN_RAYS = 8;
const SHUTTER = { low: 18, pitch: 3.4, slat: 2 };
const slatsFrom = (low, top) => Array.from({ length: Math.max(0, Math.ceil((top - low) / SHUTTER.pitch)) }, (_, index) => low + index * SHUTTER.pitch);
// `boardsun` is how far a ray goes for each unit of height, `boardhaze` how much the rays spread.
const sunRays = () => Array.from({ length: SUN_RAYS }, (_, index) => {
  const spread = Math.sqrt((index + .5) / SUN_RAYS) * Number(chosen.boardhaze) / 100;
  return [SUN_ASIDE + spread * Math.cos(index * 2.4), Number(chosen.boardsun) * (1 + spread * Math.sin(index * 2.4))];
});
// The outline of points of the floor, always in the same order.
const outlineOf = points => {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[2] - b[2]);
  const half = all => {
    const kept = [];
    for (const point of all) {
      while (kept.length > 1 && (kept.at(-1)[0] - kept.at(-2)[0]) * (point[2] - kept.at(-2)[2]) - (kept.at(-1)[2] - kept.at(-2)[2]) * (point[0] - kept.at(-2)[0]) <= 0) kept.pop();
      kept.push(point);
    }
    return kept.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
};
// For each ray, the shapes of its shade on the floor, to fill as one (`nonzero`): the solids and the wall turn one
// way, the door and the slits of the shutter the other way, so that they take the wall away and nothing else.
// `solids` are lists of points, and `low` is where the shutter stops.
function sunShades(solids, low) {
  const { z, half, top, high, left } = PARK_GARAGE;
  return sunRays().map(([aside, ahead]) => {
    const land = ([x, y, z]) => [x + y * aside, 0, z + y * ahead];
    const wallRect = (from, to, down, up) => outlineOf([[from, down], [to, down], [to, up], [from, up]].map(([x, y]) => land([x, y, z])));
    const open = [...low > 0 ? [[0, low]] : [], ...slatsFrom(low, top).map(y => [y + SHUTTER.slat, y + SHUTTER.pitch]).filter(([from, to]) => to <= top && from < to)];
    return [...solids.map(points => outlineOf(points.map(land))), wallRect(-left, left, 0, high), ...open.map(([from, to]) => wallRect(-half, half, from, to).reverse())];
  });
}
// How dark each ray leaves the floor, for all of them to leave it as dark as `whole`.
const rayShare = whole => 1 - (1 - whole) ** (1 / SUN_RAYS);
