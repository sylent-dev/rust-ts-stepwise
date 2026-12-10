// Open (step 22d): how the results of a search read, now that every section has its parts and its
// entries. The search finds the sections, the parts and the entries by their names; the tabs at the top
// of the page compare two layouts. Type in any window, use the arrows and Enter.

SECTIONS.push(["Open: the results of the search", () => `
  <div class="page-row">
    <div class="page-slot"><span>1280 × 720, paint typed: the parts and the entries of 2. Commands and of 10. The map</span>${manualWindow({ query: "paint" })}</div>
    <div class="page-slot"><span>1280 × 720, error typed: a section, its parts and its entries at once</span>${manualWindow({ query: "error" })}</div>
    <div class="page-slot"><span>1280 × 720, turn left typed, with a space: an underscore reads as a space</span>${manualWindow({ query: "turn left" })}</div>
    <div class="page-slot"><span>1280 × 720, loop typed: a section alone</span>${manualWindow({ query: "loop" })}</div>
  </div>`]);
