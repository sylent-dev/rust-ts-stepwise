// The drawings that a block writes in the page, so that its styles and its scripts reach each shape,
// which those of an image can't: read from their files of world-elements/daylight/, never copied in
// a script (see Licenses in CLAUDE.md). The page draws itself once they have loaded.

const DRAWINGS = {};

const drawingsLoaded = Promise.all(["robot.svg", "robot-to-logo.svg", "robot-to-logo-lit.svg", "robot-solid.json"].map(file =>
  fetch(`world-elements/daylight/${file}`)
    .then(answer => answer.ok ? answer.text() : "")
    .then(text => { DRAWINGS[file.split(".")[0]] = text; })))
  // Opened as a file, the page says so (page.js) and draws itself without them.
  .catch(() => {});
