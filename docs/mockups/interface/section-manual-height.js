// Open: the smallest window of the manual (step 22c4b). It shows from 800 pixels wide, where the other
// screens show their message; how high, the control "Smallest manual" at the top of the page: 480, so
// that a laptop whose window fills its screen and a tablet held sideways get it, a phone held sideways
// (390 to 430 pixels high) its message; 600; or 720, the height of the other screens.

SECTIONS.push(["Open: the smallest window of the manual", () => {
  const height = Number(chosen.manualHeight);
  return `
  <div class="page-row">
    <div class="page-slot"><span>800 × ${height}, the smallest window the manual shows in: 2. Commands, opened from a level; the column of the sections scrolls under the search</span>${manualWindow({ size: [800, height] })}</div>
    <div class="page-slot"><span>1366 × 650, a laptop of 1366 × 768 whose window fills its screen: ${height <= 650 ? "the manual shows, where the other screens show their message" : "the message, as on the other screens"}</span>${height <= 650 ? manualWindow({ size: [1366, 650] }) : messageWindow("small", [1366, 650], MESSAGE_FIX_FILLED, [800, height])}</div>
    <div class="page-slot"><span>844 × 390, a phone held sideways: the message</span>${messageWindow("small", [844, 390], MESSAGE_FIX, [800, height])}</div>
  </div>`;
}]);
