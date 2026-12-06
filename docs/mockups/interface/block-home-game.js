// The levels of the game, as web/levels/ holds them on 2026-12-06: the title of each chapter, and [title,
// number of maps] of each level.
const HOME_GAME = [
  { name: "Hello, robot", levels: [["First steps", 1], ["Around the corner", 1], ["Mixed-up lines", 1]] },
  { name: "Again and again", levels: [["A long way", 1], ["Step by step", 1], ["Bug hunt", 1], ["Big waves", 1], ["Small waves", 1]] },
  { name: "Colors", levels: [["Red carpet", 1], ["Sunny square", 1], ["Oops, wrong row", 1]] },
  { name: "Look and decide", levels: [["Where is the wall?", 3], ["Always left", 3], ["On the red line", 3], ["No red left", 3]] },
  { name: "And, or, not", levels: [["Blue doors", 3], ["Street lights", 3], ["Two colors, one path", 3]] },
  { name: "Keep going", levels: [["Corner to corner", 3], ["Blue frame", 3], ["Wave after wave", 3], ["Stop at blue", 3], ["No red left, again", 3], ["To the top", 3]] },
  { name: "Special delivery", levels: [["First delivery", 3], ["Which side?", 3], ["Fetch!", 3], ["Take the red path", 3], ["Empty or full?", 3], ["Everything in its place", 3]] },
  { name: "Count and remember", levels: [["As high as far", 3], ["Tell me how far", 3], ["Copy and paste", 3], ["Just as far", 3], ["Door number three", 3], ["Off by one", 3], ["Bigger and bigger", 3]] },
  { name: "Do the math", levels: [["Halfway", 3], ["Twice as high", 3], ["Right in the middle", 3], ["Square meters", 3], ["Garland", 3], ["Blue dots", 3], ["Red and yellow dots", 3], ["Odd or even", 3], ["The vote", 3], ["Fizz buzz", 3]] },
  { name: "Teach the robot", levels: [["Two sunny squares", 1], ["The four corners", 3, "The program is written, its lines locked: it walks around the room and calls `corner()` in each corner. Write the function above it, so that each call paints a small blue square of side two in its corner. The room is never the same size."], ["Over the hill", 1], ["Delivery day", 3], ["Parameterized upgrade", 1], ["Small, medium, large", 1], ["The flag", 1], ["Is it a door?", 3], ["Is it even?", 3], ["Measuring tape", 3], ["The lost count", 3], ["Your own flag", 3], ["Where am I?", 3]] },
  { name: "Challenges", levels: [["Follow the signs", 3], ["The longer side", 3], ["Cinnamon roll", 3], ["Keep the rhythm", 3], ["Dashed line", 3], ["New record!", 3], ["The snail", 3], ["Escape the maze", 3]] },
];
