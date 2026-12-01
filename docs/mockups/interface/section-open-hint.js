// Open (step 21e3): the hint, once the learner has asked for it. Three looks, the tab Hint shown at the
// top of the page: 1. a tinted block in place of its button, 2. a label and plain text in place of its
// button, 3. the button turned into Hide hint, the hint under it. Three levels with their real texts
// (web/locales/en/levels.ftl): one with its column New, one without, and the longest hint of the game.
const HINT_FIRST_STEPS = {
  title: "First steps",
  goal: appText("Bring the robot onto the square, three cells ahead. The robot moves on the floor and bumps into the walls. Each line `forward()` moves it one cell: write the lines it needs, then press **Run** to watch your program."),
  hint: appText("One line, one step: the robot needs three `forward()`, one under the other."),
  words: ["forward()"],
  commands: [["Run", "Ctrl+Enter"]],
  hintShown: true,
};
const HINT_GARLAND = {
  title: "Garland",
  goal: appText("Paint the hall in stripes to the wall, from the cell in front of the robot: that cell yellow, the next blue, and so on. The hall has a different length on each map. `%` gives the remainder of a division, and `==` compares two values: `step % 2 == 0` is true when `step` is even."),
  hint: appText("Count the steps in a variable, as in Halfway: a step is even when its remainder by 2 is 0, odd otherwise."),
  hintShown: true,
};
const HINT_WHERE_AM_I = {
  title: "Where am I?",
  goal: appText("Find the square in the center of the room, never the same size, then print its coordinates with `print(x, y)`: `x` counts the steps from the left edge, `y` from the top, so that the corner where the robot starts is `0 0`. No program is given this time: write the measure of a side once, as a function of your own that returns its count, and choose its name. A name says what the function does, in lowercase words joined by `_`."),
  hint: appText("The two measures of Right in the middle are the same lines: a function, and `return` the count. The robot measures from the corner `0 0`: its counts are coordinates already."),
  hintShown: true,
};

VARIANTS.hint = {
  label: "Hint shown",
  options: { block: "1. A tinted block", label: "2. A label, plain text", toggle: "3. Hide hint, then the hint" },
  fallback: "block",
};
chosen.hint = accepts(VARIANTS.hint, params.get("hint")) ? params.get("hint") : VARIANTS.hint.fallback;

SECTIONS.push(["Open: the hint, once shown", () => `
  <div class="goal-boards">
    ${goalBoard("Before: 1. First steps, the hint not asked", { ...HINT_FIRST_STEPS, hintShown: false })}
    ${goalBoard("1. First steps, with its column New", HINT_FIRST_STEPS)}
    ${goalBoard("46. Garland, without a column", HINT_GARLAND)}
    ${goalBoard("57. Where am I?, the longest hint", HINT_WHERE_AM_I)}
  </div>`]);
