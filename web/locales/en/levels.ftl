### What the levels say, in English: their texts, apart from the interface that shows them (see
### interface.ftl for the rule of the names).
###
### The family of the levels: the messages of a level are named after its stable name, the name of
### its file in `levels/`, and after the part of the level that they hold, `level-<name>-<part>`
### (`levelMessage`). No other message starts with `level-`. A new part is named by the same
### function: a family keeps one. Every level has the parts of `LEVEL_PARTS`, its title and its
### goal, and may have those of `OPTIONAL_LEVEL_PARTS`, its hint, written by the rule of Levels and
### progression in specs.md: it makes the learner look or asks, and never gives the solution.
###
### The family of the chapters, the same way: `chapter-<name>-<part>` (`chapterMessage`), named
### after the stable name of the chapter in `levels/chapters.toml`, its parts in `CHAPTER_PARTS`.
###
### A text marks its code, its names and its shortcuts, never with HTML (see Code in a message in
### docs/design-system.md): the code between backticks, as it is written in the editor
### (`forward()`, `repeat 3:`); a command, a tab or a control of the screen between double
### asterisks, its name read from the message of the interface that names it, so that it is written
### once (**{ command-run }**); and a shortcut between double brackets, by the name of its row in
### the panel **Keyboard shortcuts**, a command (`[[move-line-up]]`) or keys of the editor
### (`[[indent-lines]]`): the interface draws its keys, as this computer names them. A title is
### drawn as it is written, without marks; the idea of a chapter has its marks but no shortcut;
### the goal and the hint of a level have all three. Each message holds on one line: Fluent can't
### go on with a message on a line that starts with an asterisk.
###
### A text that names another level reads its title from its message, as a command is named
### (`{ level-sunny-square-title }`): a title is written once, and follows when it changes.

## The chapters, in the order of the list: their title, and their idea, as the band of the chapter
## on the home screen says it.

chapter-first-steps-title = Hello, robot
chapter-first-steps-idea = `forward()`, `turn_left()`, `turn_right()`
chapter-repeat-title = Again and again
chapter-repeat-idea = `repeat`, the blocks, the indentation
chapter-paint-title = Colors
chapter-paint-idea = the brush, the eraser, the colors
chapter-decide-title = Look and decide
chapter-decide-idea = `if`, `else if`, `else`, the sensors
chapter-combine-title = And, or, not
chapter-combine-idea = `not`, `and`, `or`, the conditions combined
chapter-loop-until-title = Keep going
chapter-loop-until-idea = `while`, `break`
chapter-carry-title = Special delivery
chapter-carry-idea = `pick_up()`, `drop()`, `item_here()`, `is_carrying()`
chapter-remember-title = Count and remember
chapter-remember-idea = `let`, the variables, `print()`, the comparisons
chapter-calculate-title = Do the math
chapter-calculate-idea = `*`, `/`, `%`, the multiples, `>`
chapter-functions-title = Teach the robot
chapter-functions-idea = `function`, the parameters, `return`
chapter-challenges-title = Challenges
chapter-challenges-idea = every idea mixed, in rules for any map

## The levels, in the order of the list: their title, their goal and their hint, if they have one.

level-first-steps-title = First steps
level-first-steps-goal = Bring the robot onto the square, three cells ahead. The robot moves on the floor and bumps into the walls. Each line `forward()` moves it one cell: write the lines it needs, then press **{ command-run }** to watch your program.
level-first-steps-hint = Press **{ command-run }**: where does the robot stop, and why there?

level-around-the-corner-title = Around the corner
level-around-the-corner-goal = Take the robot around both corners to the square. `turn_left()` and `turn_right()` turn it a quarter turn on its cell, without moving it.
level-around-the-corner-hint = Follow the path with your finger from the robot: count the cells straight ahead, then say which way it turns, to its own left or right.

level-mixed-up-lines-title = Mixed-up lines
level-mixed-up-lines-goal = Every line the robot needs is already written, in the wrong order. Put them back in order to bring it to the square: [[move-line-up]] and [[move-line-down]] move the line of the cursor.
level-mixed-up-lines-hint = The robot starts facing down: on which side of the screen is its left? Run the program and look at the line where it bumps.

level-a-long-way-title = A long way
level-a-long-way-goal = The square is thirteen cells away. Rather than writing `forward()` thirteen times, write a `repeat`: `repeat 3:` runs the lines of its block three times, the lines under it indented by four spaces.
level-a-long-way-hint = Does your `repeat` look exactly like `repeat 3:` in the goal, its colon and the indented line under it included?

level-step-by-step-title = Step by step
level-step-by-step-goal = Climb the staircase to the square. Each step is the same four moves: write them once, in the block of a `repeat`. The lines of a block are indented by four spaces, and the line after the block goes back to the left: [[indent-lines]] and [[unindent-lines]] move a line by four spaces.
level-step-by-step-hint = Follow one stair with your finger: which moves bring the robot onto the next stair, facing right again as at the start? Then look at what is left after the last stair.

level-bug-hunt-title = Bug hunt
level-bug-hunt-goal = This program has two mistakes: fix them, so that the robot walks around the block to the square. The editor underlines the first one before the run: hold the mouse over it to read its message. Only the run shows the second one: watch where the robot goes.
level-bug-hunt-hint = The line where the robot bumps is not always the line to fix: look at what the robot did before it.

level-big-waves-title = Big waves
level-big-waves-goal = Ride the waves, then go along the hall to the square. Each wave is the same moves: write them once, in the block of a `repeat`. The moves after the last wave go under the block, back to the left. Press **{ command-step }** to run the program one line at a time: each line of the block runs at each wave.
level-big-waves-hint = Press **{ command-step }** through the first wave: when the block ends, does the robot stand at the foot of the next wave, facing right as at the start?

level-small-waves-title = Small waves
level-small-waves-goal = Smaller waves this time: ride them to the square, one round of the block for each wave, then the moves after the last wave, back to the left.
level-small-waves-hint = Trace one wave with your finger, from the robot to the foot of the next: what changes from a wave of { level-big-waves-title }? Then count the waves on the map.

level-red-carpet-title = Red carpet
level-red-carpet-goal = Paint the four marked cells red, the robot’s cell first, then go to the square without painting the cells after them. `start_painting(red)` puts the brush down: it paints its cell, then every cell the robot moves into, until `stop_painting()` lifts it.
level-red-carpet-hint = Look at the cells that the map flags after the run, then press **{ command-step }**: after which cell should the brush be lifted?

level-sunny-square-title = Sunny square
level-sunny-square-goal = Paint a yellow square of side four. Each side is the same moves: a `repeat` can hold another `repeat`, its block indented four spaces further.
level-sunny-square-hint = The robot already stands on the first cell of a side: how many steps does it take to reach the fourth?

level-oops-wrong-row-title = Oops, wrong row
level-oops-wrong-row-goal = The red line was painted on the wrong row. Erase it, then paint it blue on the row below, where the marks are. `start_erasing()` puts the eraser down: it removes the paint of its cell, then of every cell the robot moves into, until `stop_erasing()` lifts it.
level-oops-wrong-row-hint = Press **{ command-step }** once the red is erased: where does the robot stand, and which way does it face, when the brush goes down?

level-where-is-the-wall-title = Where is the wall?
level-where-is-the-wall-goal = Walk to the square by the wall. This level has three maps, in the tabs above the map, and one program must pass them all: the wall is never at the same place. `if` runs its block only when its condition is true, and `front_is_clear()` is true when the cell in front of the robot is free; the edge of the map is a wall too. [[commands]] in the code lists every word the robot knows, the sensors among them.
level-where-is-the-wall-hint = Run your program on each map: where does the robot bump? Does it look in front before it moves?

level-always-left-title = Always left
level-always-left-goal = The corridor turns left, never at the same place. `else` follows the block of an `if`: its own block runs when the condition is false.
level-always-left-hint = Press **{ command-step }** up to the first corner: what does your program make the robot do when the cell in front is not free?

level-on-the-red-line-title = On the red line
level-on-the-red-line-goal = A red line on the floor, different on each map, turns left only: follow it to the square at its end. `front_is(red)` is true when the cell in front of the robot is red.
level-on-the-red-line-hint = Your program of { level-always-left-title } followed the walls of a corridor, and nothing blocks the robot here: what can it read in front of it instead?

level-no-red-left-title = No red left
level-no-red-left-goal = A red path, different on each map, turns both ways now: put the eraser down and follow the path to the square at its end, so that no red is left. `left_is(red)` is true when the cell on the robot’s left is red, as `front_is(red)` for the cell in front. `else if` tries another condition when the one before is false.
level-no-red-left-hint = Press **{ command-step }** until the robot goes the wrong way: on which side does the red go on, and which condition of your program reads that side?

level-blue-doors-title = Blue doors
level-blue-doors-goal = Paint every door blue, and nothing else: a door has a wall on the robot’s left `and` a wall on its right. `left_is_clear()` and `right_is_clear()` read the cells on either side, as `front_is_clear()` reads the one in front. `not` turns a condition around: `not left_is_clear()` is true when the cell on the left is a wall. `and` joins two conditions, and is true when both are. To paint one cell, put the brush down and lift it at once: it paints its cell as soon as it is down.
level-blue-doors-hint = Look at the cells that the map flags after the run: what stands on either side of each?

level-street-lights-title = Street lights
level-street-lights-goal = Paint yellow every cell where a street opens on the robot’s left `or` on its right, and nothing else. `or` joins two conditions, and is true when one of them is true, or both.
level-street-lights-hint = Look at the turnings that the map flags: on which side does each open, and is your condition true there?

level-two-colors-one-path-title = Two colors, one path
level-two-colors-one-path-goal = A path in yellow and blue, different on each map: follow it to the square at its end. A sensor reads one color: join two of them with `or`, as in `front_is(yellow) or front_is(blue)`.
level-two-colors-one-path-hint = Press **{ command-step }** up to where the robot leaves the path: which color, on which side, did your conditions not read?

level-corner-to-corner-title = Corner to corner
level-corner-to-corner-goal = Go to the far corner of the room, never the same size. `while` runs its block as long as its condition is true: it checks the condition before each round, and stops as soon as it is false. No count to find. A loop whose condition stays true never ends: **{ command-pause }** stops the robot where it is, and **{ command-reset }** puts the map back to its start.
level-corner-to-corner-hint = Where does the robot stop on each map, and which way is the far corner from there?

level-blue-frame-title = Blue frame
level-blue-frame-goal = Paint the border of the room blue, all around, and nothing else: the room is never the same size. A `while` can go in the block of a `repeat`, as a `repeat` went in another.
# "Your sunny square" names the square that the learner painted rather than the title of the level, on
# purpose (decided with the owner on 2026-12-05): a title reads poorly in the middle of a sentence.
level-blue-frame-hint = Your sunny square had sides of four cells: what ends a side here?

level-wave-after-wave-title = Wave after wave
level-wave-after-wave-goal = Ride the waves, then go along the hall to the square: a different number of waves on each map. A wave starts where the way goes up on the robot’s left.
level-wave-after-wave-hint = Your `repeat` of { level-small-waves-title } counted the waves: how many are there on each map, and what can the robot see instead of counting?

level-stop-at-blue-title = Stop at blue
level-stop-at-blue-goal = Paint the hall yellow up to the blue mark, without painting over it; on a map without a mark, up to the wall. `break` leaves the loop at once, wherever it stands in the block.
level-stop-at-blue-hint = Watch the robot with **{ command-step }** as it nears the blue mark: does it look at the cell in front before it steps onto it, or after?

level-no-red-left-again-title = No red left, again
level-no-red-left-again-goal = Erase the red path again, never the same length. `while true` runs its block until a `break` leaves it: the loop ends where the path ends, when no red is left in front of the robot, on its left or on its right. `right_is(red)` is true when the cell on its right is red. The path is long: **{ speed-name }**, in the status bar, makes the robot go faster.
level-no-red-left-again-hint = Watch the robot at the end of the path: what does your program make it do there?

level-to-the-top-title = To the top
level-to-the-top-goal = Climb the staircase, then go along the landing to the square: a different number of steps on each map. `while true` runs its block until a `break` leaves it, wherever the `break` stands in the block.
level-to-the-top-hint = In each round, does the robot learn that the staircase is over before its step forward, or after?

level-first-delivery-title = First delivery
level-first-delivery-goal = An item lies in the hall, never at the same place: pick it up, then drop it in the slot by the wall. `pick_up()` picks up the item of the robot’s cell, `drop()` drops the item it carries, and `item_here()` is true when the cell of the robot holds an item.
level-first-delivery-hint = The item is never at the same place: what can the robot ask at each step to know that it stands on it?

level-which-side-title = Which side?
level-which-side-goal = The item lies where a side corridor opens, on the left or on the right, never at the same place: pick it up and drop it in the slot at the end of the side corridor.
level-which-side-hint = Look at the walls around the item on each map: what tells the robot which way to turn?

level-fetch-title = Fetch!
level-fetch-goal = The item lies further down the hall, never at the same place: fetch it and bring it back to the slot by the wall behind the robot.
level-fetch-hint = The robot has no half-turn: how can it face the slot behind it, with the turns it knows?

level-take-the-red-path-title = Take the red path
level-take-the-red-path-goal = An item lies at the start of the red path: carry it along the path to the slot at its end, the path different on each map.
level-take-the-red-path-hint = The robot already follows any path with your loop of { level-no-red-left-again-title }: what must it do before that loop, and after it?

level-empty-or-full-title = Empty or full?
level-empty-or-full-goal = On one map the robot already carries an item, on the others it must fetch one in the hall: drop an item in the slot by the wall, on every map. The robot carries one item at a time: carrying one, it walks past the others. `is_carrying()` is true when the robot carries an item.
level-empty-or-full-hint = On the map where the robot already carries an item, which part of your program of { level-first-delivery-title } should it skip?

level-everything-in-its-place-title = Everything in its place
level-everything-in-its-place-goal = Move every item one cell to the right, into the slot beside it, then stop on the square at the end of the hall. The items lie at different places on each map.
level-everything-in-its-place-hint = On each cell, how can the robot know whether to pick up or to drop?

level-as-high-as-far-title = As high as far
level-as-high-as-far-goal = Walk to the wall, then climb as many cells as the robot walked, to the square. The wall is at a different distance on each map. `let steps = 0` declares a variable, a name that holds a value; `steps = steps + 1` changes it, `+` adding 1 to its value. Run the program with **{ command-step }**: the tab **{ variables-name }** opens and shows `steps` rising.
level-as-high-as-far-hint = Until now, `repeat` took a number written by hand: which count does the robot hold when it reaches the wall?

level-tell-me-how-far-title = Tell me how far
level-tell-me-how-far-goal = Walk to the wall, then print how many steps the robot took: the wall is at a different distance on each map. `print(steps)` writes the value of `steps` to the console.
level-tell-me-how-far-hint = Which number does the **{ console-name }** show after the run, and how many steps did the robot take on the map?

level-copy-and-paste-title = Copy and paste
level-copy-and-paste-goal = Measure the upper hall, then paint a blue line of the same length on the lower row, starting under the passage. The hall has a different length on each map.
level-copy-and-paste-hint = Look at the cells that the map flags after the run: does your line start under the passage, and is it as long as the hall above?

level-just-as-far-title = Just as far
level-just-as-far-goal = An item lies in the hall, never at the same place: pick it up and carry it as many cells further as the robot walked to reach it, to the slot.
level-just-as-far-hint = Press **{ command-step }** and watch your count in **{ variables-name }** when the robot picks up the item: is it the number of cells it walked?

level-door-number-three-title = Door number three
level-door-number-three-goal = Stop on the third door, never at the same place. `<` compares two numbers: `doors < 3` is true while `doors` is less than 3.
level-door-number-three-hint = Press **{ command-step }** and watch `doors` in **{ variables-name }**: does it go up at each door, and only there?

level-off-by-one-title = Off by one
level-off-by-one-goal = This program counts the doors of the hall, then goes down the corridor at its end, as many cells as it counted, to the square. It has two mistakes: fix them, on every map. The editor underlines the first one before the run: hold the mouse over it to read its message. Only the run shows the second one: watch where the robot stops.
level-off-by-one-hint = Press **{ command-step }** until `doors` shows in **{ variables-name }**: how many doors has the robot gone through by then?

level-bigger-and-bigger-title = Bigger and bigger
level-bigger-and-bigger-goal = Paint the yellow spiral, each side one cell longer than the one before, until the robot faces the wall. The spiral has a different size on each map.
level-bigger-and-bigger-hint = Which number changes from one side to the next, and where can the robot keep it?

level-halfway-title = Halfway
level-halfway-goal = Walk to the wall, then come back to the square in the middle of the hall. The hall has a different length on each map. `/` divides a whole number: `steps / 2` is half of `steps`.
level-halfway-hint = Watch the robot at the wall with **{ command-step }**: which way does it face before it walks back, and how many steps does it take?

level-twice-as-high-title = Twice as high
level-twice-as-high-goal = Walk to the wall, then climb twice as many cells as the robot walked, to the square. The wall is at a different distance on each map. `*` multiplies: `steps * 2` is twice `steps`.
level-twice-as-high-hint = Press **{ command-step }** to the foot of the climb and look at `steps` in **{ variables-name }**: how many cells are left to the square?

level-right-in-the-middle-title = Right in the middle
level-right-in-the-middle-goal = Find the square in the center of the room, never the same size: measure its width and its depth from the corner, then come back half of each. `/` divides a whole number: `width / 2` is half of `width`.
level-right-in-the-middle-hint = At the far corner, which way does the robot face, and which two numbers does **{ variables-name }** show?

level-square-meters-title = Square meters
level-square-meters-goal = Measure the room on the way to its far corner, then print its area, the number of its cells: a room of 3 rows of 4 cells holds 12. The room has a different size on each map.
level-square-meters-hint = Count the cells of one side on the map, then the steps the robot takes along it: are they the same number?

level-garland-title = Garland
level-garland-goal = Paint the hall in stripes to the wall, from the cell in front of the robot: that cell yellow, the next blue, and so on. The hall has a different length on each map. `%` gives the remainder of a division, and `==` compares two values: `step % 2 == 0` is true when `step` is even.
level-garland-hint = Press **{ command-step }** and watch `step` in **{ variables-name }** at each cell: which color goes with an odd number, and which with an even one?

level-blue-dots-title = Blue dots
level-blue-dots-goal = Walk to the wall and paint every third cell blue, the cell in front of the robot being the first. The hall has a different length on each map. A click in the margin, left of a line number, sets a breakpoint there, and [[toggle-breakpoint]] on the line of the cursor: the program pauses each time it reaches that line.
level-blue-dots-hint = Put a breakpoint on the line that paints, then press **{ command-run }**: is your count a multiple of 3 each time the robot pauses there?

level-red-and-yellow-dots-title = Red and yellow dots
level-red-and-yellow-dots-goal = Walk to the wall and paint every third cell, the cell in front of the robot being the first: the first dot red, the next yellow, then red again, and so on. The hall has a different length on each map.
level-red-and-yellow-dots-hint = The colors take turns from one dot to the next: what can the robot count to know which comes next?

level-odd-or-even-title = Odd or even
level-odd-or-even-goal = Count the red cells of the hall, then go up the corridor at its end when the count is even, down when it is odd: a different number of red cells on each map. `here_is(red)` is true when the cell of the robot is red.
level-odd-or-even-hint = Press **{ command-step }** and watch your count in **{ variables-name }**: does it go up on each red cell, and only there?

level-the-vote-title = The vote
level-the-vote-goal = Count the red cells and the blue cells of the hall, then go up the corridor at its end when there are more red cells, down when there are more blue ones, and stay between the two when there are as many of each: a different number of each on every map. `reds > blues` is true when `reds` is greater than `blues`.
level-the-vote-hint = Run your program on the map where the colors tie: what does the robot do at the end of the hall, and should it turn?

level-fizz-buzz-title = Fizz buzz
level-fizz-buzz-goal = Number the cells of the hall, the cell in front of the robot being 1, and paint a multiple of 3 yellow, a multiple of 5 blue, and a multiple of both red. The hall has a different length on each map.
level-fizz-buzz-hint = At the fifteenth cell of map 1, which of your conditions are true, and in which order does your program test them?

level-two-sunny-squares-title = Two sunny squares
level-two-sunny-squares-goal = The program is written and calls `square()` twice, its lines locked: write the function above it, so that each call paints a yellow square of side four. `function square():` names the block under it; `square()` runs it, wherever it is called. A function is defined above the lines that call it.
level-two-sunny-squares-hint = Look at the cells that the map flags after the run: what is the brush doing as the robot walks between the squares?

level-the-four-corners-title = The four corners
level-the-four-corners-goal = The program is written, its lines locked: it walks around the room and calls `corner()` in each corner. Write the function above it, so that each call paints a small blue square of side two in its corner. The room is never the same size.
level-the-four-corners-hint = Press **{ command-step }** through the first `corner()`: does the robot end where it started, facing the same way?

level-over-the-hill-title = Over the hill
level-over-the-hill-goal = The program is written, its lines locked: it climbs over the hill with `step_up()` and `step_down()`. Write both functions above it: a step up is a step forward and a cell up, a step down a step forward and a cell down.
level-over-the-hill-hint = Which moves climb one stair, and which of them turn the other way to step down?

level-delivery-day-title = Delivery day
level-delivery-day-goal = The program is written, its lines locked: it walks the hall and calls `deliver()` on each item. Write the function above it: it carries the item of the robot’s cell up its side corridor to the slot, then comes back down to the hall. The items change on each map.
level-delivery-day-hint = Put a breakpoint on `deliver()`, then press **{ command-step }** through it: where does the robot stand, and which way does it face, when it comes back to the hall?

level-parameterized-upgrade-title = Parameterized upgrade
level-parameterized-upgrade-goal = The program is written, its lines locked: it calls `walk(3)`, then `walk(4)`, `walk(5)` and `walk(2)`. Write the function above it, so that `walk(steps)` moves the robot that many cells. `function walk(steps):` gives the function a parameter, `steps`, a variable that takes the value of each call.
level-parameterized-upgrade-hint = In the function, `steps` holds the number of each call: which word that you know runs lines that many times?

level-small-medium-large-title = Small, medium, large
level-small-medium-large-goal = The program is written, its lines locked: it calls `square(2)`, `square(3)` and `square(4)`. Write the function above it, so that each call paints a yellow square of that side. `function square(side):` gives the function a parameter, `side`, and `-` subtracts.
level-small-medium-large-hint = Look at the cells that the map flags after the run: how many steps does the robot take along a side of `side` cells, standing on its first cell?

level-the-flag-title = The flag
level-the-flag-goal = The program is written, its lines locked: it calls `stripe(red, 7)`, then yellow and blue stripes, each shorter. Write the function above it, so that each call paints a stripe of that color and length from the robot, then brings the robot back to the start of the next row. A function may take several parameters, separated by commas.
level-the-flag-hint = Press **{ command-step }** through `stripe(red, 7)`: where does the robot stand when the call ends, and where does `stripe(yellow, 5)` expect it?

level-is-it-a-door-title = Is it a door?
level-is-it-a-door-goal = The program is written, its lines locked: it paints every door blue to the end of the hall, and asks `is_door()` at each cell. Write the sensor above it: `return` leaves the function with a value, here `true` when the robot stands in a door, a wall on its left and a wall on its right.
level-is-it-a-door-hint = In { level-blue-doors-title }, how did your program know that the robot stood in a door?

level-is-it-even-title = Is it even?
level-is-it-even-goal = The program is written, its lines locked: it paints the stripes of { level-garland-title } and asks `is_even(step)` at each cell. Write the function above it: `return` leaves the function with a value, here `true` when its number is even.
level-is-it-even-hint = How did your program of { level-garland-title } know that a step was even?

level-measuring-tape-title = Measuring tape
level-measuring-tape-goal = The program is written, its lines locked: it calls `walk_to_wall()`, then climbs as many cells as the function says. Write the function above it: it walks to the wall, counting its steps, then `return` leaves it with the count.
level-measuring-tape-hint = Press **{ command-step }** into `walk_to_wall()` and watch **{ variables-name }**: which count does the function keep, and does it give it back when it ends?

level-the-lost-count-title = The lost count
level-the-lost-count-goal = This program counts the doors of the hall with a function, then goes down the corridor at its end, as many cells as it counted, to the square. It has two mistakes: fix them, on every map. The editor underlines the first one before the run: hold the mouse over it to read its message. Only the run shows the second one: watch where the robot stops.
level-the-lost-count-hint = Put a breakpoint in `count_doors()`, press **{ command-run }**, then click **{ -main-program }** under **{ variables-calls }** in **{ variables-name }**: which `doors` goes up?

level-your-own-flag-title = Your own flag
level-your-own-flag-goal = Paint a flag of three stripes, red, yellow, then blue from the top, each from the left edge to its wall: the stripes have different lengths on each map. No program is given this time: write a function of your own, with a parameter, and choose its name. A name says what the function does, in lowercase words joined by `_`.
level-your-own-flag-hint = What stays the same from one stripe to the next, and what changes?

level-where-am-i-title = Where am I?
level-where-am-i-goal = Find the square in the center of the room, never the same size, then print its coordinates with `print(x, y)`: `x` counts the steps from the left edge, `y` from the top, so that the corner where the robot starts is `0 0`. No program is given this time: write the measure of a side once, as a function of your own that returns its count, and choose its name. A name says what the function does, in lowercase words joined by `_`.
level-where-am-i-hint = Look at the **{ console-name }** after the run: which two numbers did your program print, and where does the robot stand on the map?

## The levels of Challenges: their title and their goal, without a hint, the basics known, the
## learner working alone there (see Levels and progression in specs.md).

level-follow-the-signs-title = Follow the signs
level-follow-the-signs-goal = Signs are painted on the floor, different on each map. When the cell in front of the robot holds a sign, yellow turns it to its left, blue to its right, and red stops it. Follow them to the red one.

level-the-longer-side-title = The longer side
level-the-longer-side-goal = Go to the end of the longer side of the hall; when both sides are as long, come back to the cell where the robot started and paint it red. The robot stands at a different place on each map.

level-cinnamon-roll-title = Cinnamon roll
level-cinnamon-roll-goal = Paint the yellow spiral, each length twice, one cell longer every second side, until the robot faces the wall. The spiral has a different size on each map.

level-keep-the-rhythm-title = Keep the rhythm
level-keep-the-rhythm-goal = Walk around the room along its walls, back to the corner the robot started from, and paint every third cell blue, the cell in front of the robot being the first: the dots keep their rhythm past the corners. The room is never the same size.

level-dashed-line-title = Dashed line
level-dashed-line-goal = Paint a dashed blue line to the wall, two cells painted and one left bare, from the robot’s cell on. The hall has a different length on each map.

level-new-record-title = New record!
level-new-record-goal = Walk to the wall, then print the length of the longest red stripe of the hall: the stripes change on each map.

level-the-snail-title = The snail
level-the-snail-goal = Paint the whole room blue as a snail does, from its edge to its middle, the room never the same size: walk to the wall or to the paint, turn right, and again, until a turn faces a wall or the paint.

level-escape-the-maze-title = Escape the maze
level-escape-the-maze-goal = Find the red door of the maze, never the same maze, and stop in front of it. The robot keeps a hand on the wall on its right: it turns right whenever it can, goes forward otherwise, and turns left when neither is free.
