// The drawings that a block writes in the page, so that its styles and its scripts reach each shape,
// which those of an image can't: read from their files of world-elements/daylight/, never copied in
// a script (see Licenses in CLAUDE.md). The page draws itself once they have loaded.

const DRAWINGS = {};

const drawingsLoaded = Promise.all(["robot", "robot-side", "robot-to-logo", "robot-to-logo-lit"].map(name =>
  fetch(`world-elements/daylight/${name}.svg`)
    .then(answer => answer.ok ? answer.text() : "")
    .then(text => { DRAWINGS[name] = text; })))
  // Opened as a file, the page says so (page.js) and draws itself without them.
  .catch(() => {});
