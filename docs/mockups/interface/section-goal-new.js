// Section, open: the width of the column New of the bubble of the goal, which the longest words of the
// language leave at 132 pixels (16 characters, right_is_clear()). Four real levels, their texts from
// web/locales/en/levels.ftl, what they bring from docs/mockups/levels.html.
// A function: First steps comes from the section of the bubble, whose script comes after this one.
const newWidthBoards = () => [
  ["16. Blue doors: the two longest words", {
    title: "Blue doors",
    goal: appText("Paint every door blue, and nothing else: a door has a wall on the robot’s left `and` a wall on its right. `left_is_clear()` and `right_is_clear()` read the cells on either side, as `front_is_clear()` reads the one in front. `not` turns a condition around: `not left_is_clear()` is true when the cell on the left is a wall. `and` joins two conditions, and is true when both are true."),
    words: ["left_is_clear()", "right_is_clear()", "not", "and"],
  }],
  ["9. Red carpet: two long words and a color", {
    title: "Red carpet",
    goal: appText("Paint the four marked cells red, the robot’s cell first, then go to the square without painting the cells after them. `start_painting(red)` puts the brush down: it paints its cell, then every cell the robot moves into, until `stop_painting()` lifts it."),
    words: ["start_painting()", "stop_painting()", "red"],
  }],
  ["12. Where is the wall?: a long word and a command", {
    title: "Where is the wall?",
    goal: appText("Walk to the square by the wall. This level has three maps, in the tabs above the map, and one program must pass them all: the wall is never at the same place. `if` runs its block only when its condition is true, and `front_is_clear()` is true when the cell in front of the robot is free; the edge of the map is a wall too. [[Ctrl+Space]] in the code lists every word the robot knows, the sensors among them."),
    words: ["if", "front_is_clear()"],
    commands: [["Commands", appKeyLabel("Ctrl+Space")]],
  }],
  ["1. First steps: short words", FIRST_STEPS],
];

SECTIONS.push(["Open: the width of the column New", () => `
  <p class="motion-intro">The tab <b>New · width</b>, at the top of the page: 132 pixels as drawn until now, which <code>right_is_clear()</code> leaves (A); 132 pixels at least, the column growing to the longest word of its level and the goal giving it room (B); or 168 pixels for every level, the longest word included (C).</p>
  <div class="goal-boards">${newWidthBoards().map(([title, level]) =>
    `<div><span class="goal-board-title">${title}</span><div class="app-window goal-board">${appGoal(level)}</div></div>`).join("")}</div>`]);
