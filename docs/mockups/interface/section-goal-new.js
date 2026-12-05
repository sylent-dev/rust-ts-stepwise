// Section, open: how the column New of the bubble of the goal shows the commands of the screen, beside
// the words of the language on their chips. Five real levels, their texts from web/locales/en/levels.ftl,
// what they bring from docs/mockups/levels.html; the column grows to its longest word or keys.
// A function: three levels come from the section of the bubble, whose script comes after this one.
const newWidthBoards = () => [
  ["16. Blue doors: the two longest words, no command", {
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
    commands: [["Commands", "Ctrl+Space"]],
  }],
  ["1. First steps: a sign, a function and a command", FIRST_STEPS],
  ["19. Corner to corner: the longest keys", CORNER_TO_CORNER],
  ["31. As high as far: a panel without keys", AS_HIGH_AS_FAR],
];

SECTIONS.push(["Open: the commands of the column New", () => `
  <p class="motion-intro">The tab <b>New · commands</b>, at the top of the page: the name of a command and its keys as plain text, as drawn until now (A); the name in bold and each key on its cap, as the goal marks them in its sentences (B); B with a thin line between the words and the commands (C); B with more space there (D). The column is 132 pixels wide at least and grows to its longest word or keys.</p>
  <div class="goal-boards">${newWidthBoards().map(([title, level]) =>
    `<div><span class="goal-board-title">${title}</span><div class="app-window goal-board">${appGoal(level)}</div></div>`).join("")}</div>`]);
