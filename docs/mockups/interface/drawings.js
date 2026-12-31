// The drawings that a block writes in the page, so that its styles and its scripts reach each shape,
// which those of an image can't: read from their files of world-elements/daylight/, never copied in
// a script (see Licenses in CLAUDE.md). The page draws itself once they have loaded.

const DRAWINGS = {};

// The emotions of the head of the robot, one for each number of the class (block-class.js).
const EMOTIONS = ["curious", "excited", "tired", "whistling", "proud", "winking", "reading", "shocked", "determined", "star", "dizzy"];

const drawingsLoaded = Promise.all(["robot", "robot-to-logo", "robot-to-logo-lit", ...EMOTIONS.map(name => `head-${name}`)].map(name =>
  fetch(`world-elements/daylight/${name}.svg`)
    .then(answer => answer.ok ? answer.text() : "")
    .then(text => { DRAWINGS[name] = text; })))
  // Opened as a file, the page says so (page.js) and draws itself without them.
  .catch(() => {});
