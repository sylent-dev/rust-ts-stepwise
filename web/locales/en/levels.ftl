### What the levels say, in English: their texts, apart from the interface that shows them (see
### interface.ftl for the rule of the names).
###
### The family of the levels: the messages of a level are named after its stable name, the name of
### its file in `levels/`, and after the part of the level that they hold, `level-<name>-<part>`
### (`levelMessage`). No other message starts with `level-`. A new part is named by the same
### function: a family keeps one. Every level has the parts of `LEVEL_PARTS`, its title and its
### goal, and may have those of `OPTIONAL_LEVEL_PARTS`, its hint.
###
### The family of the chapters, the same way: `chapter-<name>-<part>` (`chapterMessage`), named
### after the stable name of the chapter in `levels/chapters.toml`, its parts in `CHAPTER_PARTS`.
###
### A text marks its code and its commands, never with HTML: the code between backticks, as it is
### written in the editor (`forward()`, `repeat 3:`), and a command of the screen or a key between
### double asterisks, its name read from the message of the interface that names it, so that it is
### written once (**{ command-run }**, **{ key-ctrl }+{ key-space }**); an arrow stays a character
### (**{ key-alt }+↑**). These keys are the same on every computer: a key that Cmd replaces on a
### computer of Apple would follow the computer, which a text can't. Each message holds on one
### line: Fluent can't go on with a message on a line that starts with an asterisk.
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

## The levels, in the order of the list: their title, their goal and their hint.

level-first-steps-title = First steps
level-first-steps-goal = Bring the robot onto the square, three cells ahead. The robot moves on the floor and bumps into the walls. Each line `forward()` moves it one cell: write the lines it needs, then press **{ command-run }** to watch your program.
level-first-steps-hint = One line, one step: the robot needs three `forward()`, one under the other.

level-around-the-corner-title = Around the corner
level-around-the-corner-goal = Take the robot around both corners to the square. `turn_left()` and `turn_right()` turn it a quarter turn on its cell, without moving it.
level-around-the-corner-hint = Follow the path with your finger from the robot: count the cells straight ahead, then say which way it turns, to its own left or right.

level-mixed-up-lines-title = Mixed-up lines
level-mixed-up-lines-goal = Every line the robot needs is already written, in the wrong order. Put them back in order to bring it to the square: **{ key-alt }+↑** and **{ key-alt }+↓** move the line of the cursor.
level-mixed-up-lines-hint = The robot starts facing down: its left is on your right. Run the program as it is, and look at the line where it bumps.

level-a-long-way-title = A long way
level-a-long-way-goal = The square is thirteen cells away. Rather than writing `forward()` thirteen times, write a `repeat`: `repeat 3:` runs the lines of its block three times, the lines under it indented by four spaces.
level-a-long-way-hint = Count the steps from the robot to the square: that is the number after `repeat`.

level-step-by-step-title = Step by step
level-step-by-step-goal = Climb the staircase to the square. Each step is the same four moves: write them once, in the block of a `repeat`. The lines of a block are indented by four spaces, and the line after the block goes back to the left: **{ key-tab }** and **{ key-shift }+{ key-tab }** move a line by four spaces.
level-step-by-step-hint = One step: forward, turn left, forward, turn right. Four steps, then one more cell to the square.

level-bug-hunt-title = Bug hunt
level-bug-hunt-goal = This program has two mistakes: fix them, so that the robot walks around the block to the square. The editor underlines the first one before the run: hold the mouse over it to read its message. Only the run shows the second one: watch where the robot goes.
level-bug-hunt-hint = The line where the robot bumps is not always the line to fix: look at what the robot did before it.

level-big-waves-title = Big waves
level-big-waves-goal = Ride the waves, then go along the hall to the square. Each wave is the same moves: write them once, in the block of a `repeat`. The moves after the last wave go under the block, back to the left. Press **{ command-step }** to run the program one line at a time: each line of the block runs at each wave.
level-big-waves-hint = One round of the block climbs two cells, goes along two, comes down two and goes along two. What comes after the last round happens once.

level-small-waves-title = Small waves
level-small-waves-goal = Smaller waves this time: ride them to the square, one round of the block for each wave, then the moves after the last wave, back to the left.
level-small-waves-hint = One round of the block climbs one cell, goes along two, comes down one and goes along two. Count the waves: that is the number after `repeat`.

level-red-carpet-title = Red carpet
level-red-carpet-goal = Paint the four marked cells red, the robot's cell first, then go to the square without painting the cells after them. `start_painting(red)` puts the brush down: it paints its cell, then every cell the robot moves into, until `stop_painting()` lifts it.
level-red-carpet-hint = The brush stays down until you lift it: lift it before the first cell without a mark.

level-sunny-square-title = Sunny square
level-sunny-square-goal = Paint a yellow square of side four. Each side is the same moves: a `repeat` can hold another `repeat`, its block indented four spaces further.
level-sunny-square-hint = A side of four cells is three steps, the robot standing on its first cell.

level-oops-wrong-row-title = Oops, wrong row
level-oops-wrong-row-goal = The red line was painted on the wrong row. Erase it, then paint it blue on the row below, where the marks are. `start_erasing()` puts the eraser down: it removes the paint of its cell, then of every cell the robot moves into, until `stop_erasing()` lifts it.
level-oops-wrong-row-hint = Erase along the red line, then go down one row and come back with the brush down, in blue.

level-where-is-the-wall-title = Where is the wall?
level-where-is-the-wall-goal = Walk to the square by the wall. This level has three maps, in the tabs above the map, and one program must pass them all: the wall is never at the same place. `if` runs its block only when its condition is true, and `front_is_clear()` is true when the cell in front of the robot is free; the edge of the map is a wall too. **{ key-ctrl }+{ key-space }** in the code lists every word the robot knows, the sensors among them.
level-where-is-the-wall-hint = Run the program on each map. The robot must step forward only when the cell in front is free.

level-always-left-title = Always left
level-always-left-goal = The corridor turns left, never at the same place. `else` follows the block of an `if`: its own block runs when the condition is false.
level-always-left-hint = When the cell in front is not free, the robot turns left. Each move and each turn takes one round.

level-on-the-red-line-title = On the red line
level-on-the-red-line-goal = A red line on the floor, different on each map, turns left only: follow it to the square at its end. `front_is(red)` is true when the cell in front of the robot is red.
level-on-the-red-line-hint = The program of { level-always-left-title }, the red line in place of the corridor: each round, a step along the red or a turn.

level-no-red-left-title = No red left
level-no-red-left-goal = A red path, different on each map, turns both ways now: put the eraser down and follow the path to the square at its end, so that no red is left. `left_is(red)` is true when the cell on the robot's left is red, as `front_is(red)` for the cell in front. `else if` tries another condition when the one before is false.
level-no-red-left-hint = Each round, the robot moves one cell: straight on when the red goes on in front, after a turn otherwise. Every path has nine moves.

level-blue-doors-title = Blue doors
level-blue-doors-goal = Paint every door blue, and nothing else: a door has a wall on the robot's left `and` a wall on its right. `left_is_clear()` and `right_is_clear()` read the cells on either side, as `front_is_clear()` reads the one in front. `not` turns a condition around: `not left_is_clear()` is true when the cell on the left is a wall. `and` joins two conditions, and is true when both are. To paint one cell, put the brush down and lift it at once: it paints its cell as soon as it is down.
level-blue-doors-hint = A wall on one side only is not a door.

level-street-lights-title = Street lights
level-street-lights-goal = Paint yellow every cell where a street opens on the robot's left `or` on its right, and nothing else. `or` joins two conditions, and is true when one of them is true, or both.
level-street-lights-hint = A crossroads opens on both sides: it is a turning too.

level-two-colors-one-path-title = Two colors, one path
level-two-colors-one-path-goal = A path in yellow and blue, different on each map: follow it to the square at its end. A sensor reads one color: join two of them with `or`, as in `front_is(yellow) or front_is(blue)`.
level-two-colors-one-path-hint = The robot follows the path as it followed the red one, whatever the color of the cell it reads.

level-corner-to-corner-title = Corner to corner
level-corner-to-corner-goal = Go to the far corner of the room, never the same size. `while` runs its block as long as its condition is true: it checks the condition before each round, and stops as soon as it is false. No count to find. A loop whose condition stays true never ends: **{ command-pause }** stops the robot where it is, and **{ command-reset }** puts the map back to its start.
level-corner-to-corner-hint = Walk to the wall in front, turn, then walk to the next wall: the same loop twice.

level-blue-frame-title = Blue frame
level-blue-frame-goal = Paint the border of the room blue, all around, and nothing else: the room is never the same size. A `while` can go in the block of a `repeat`, as a `repeat` went in another.
level-blue-frame-hint = The square of { level-sunny-square-title }, its sides ending at a wall rather than after a count.

level-wave-after-wave-title = Wave after wave
level-wave-after-wave-goal = Ride the waves, then go along the hall to the square: a different number of waves on each map. A wave starts where the way goes up on the robot's left.
level-wave-after-wave-hint = The block of { level-small-waves-title }, in a `while`: one round for each wave, as long as the robot can climb. Then a second `while` for the hall.

level-stop-at-blue-title = Stop at blue
level-stop-at-blue-goal = Paint the hall yellow up to the blue mark, without painting over it; on a map without a mark, up to the wall. `break` leaves the loop at once, wherever it stands in the block.
level-stop-at-blue-hint = The brush paints the cell the robot moves into: look in front before each step.

level-no-red-left-again-title = No red left, again
level-no-red-left-again-goal = Erase the red path again, never the same length. `while true` runs its block until a `break` leaves it: the loop ends where the path ends, when no red is left in front of the robot, on its left or on its right. `right_is(red)` is true when the cell on its right is red. The path is long: **{ speed-name }**, in the status bar, makes the robot go faster.
level-no-red-left-again-hint = The rounds of { level-no-red-left-title }, with a fourth case: no red around, the loop is done.

level-to-the-top-title = To the top
level-to-the-top-goal = Climb the staircase, then go along the landing to the square: a different number of steps on each map. `while true` runs its block until a `break` leaves it, wherever the `break` stands in the block.
level-to-the-top-hint = Each round: a step forward, then the climb. When there is nothing to climb on the left after the step forward, the staircase is done.

level-first-delivery-title = First delivery
level-first-delivery-goal = An item lies in the hall, never at the same place: pick it up, then drop it in the slot by the wall. `pick_up()` picks up the item of the robot's cell, `drop()` drops the item it carries, and `item_here()` is true when the cell of the robot holds an item.
level-first-delivery-hint = Walk as long as there is no item here, then pick it up. Walk to the wall, then drop it.

level-which-side-title = Which side?
level-which-side-goal = The item lies where a side corridor opens, on the left or on the right, never at the same place: pick it up and drop it in the slot at the end of the side corridor.
level-which-side-hint = The program of { level-first-delivery-title }, with a turn after the item: which one, the walls say.

level-fetch-title = Fetch!
level-fetch-goal = The item lies further down the hall, never at the same place: fetch it and bring it back to the slot by the wall behind the robot.
level-fetch-hint = Two turns make a half-turn.

level-take-the-red-path-title = Take the red path
level-take-the-red-path-goal = An item lies at the start of the red path: carry it along the path to the slot at its end, the path different on each map.
level-take-the-red-path-hint = Step onto the item and pick it up, follow the path with the loop that erased the long red path, then drop the item.

level-empty-or-full-title = Empty or full?
level-empty-or-full-goal = On one map the robot already carries an item, on the others it must fetch one in the hall: drop an item in the slot by the wall, on every map. The robot carries one item at a time: carrying one, it walks past the others. `is_carrying()` is true when the robot carries an item.
level-empty-or-full-hint = Fetch an item only when the robot carries none, then go on as in { level-first-delivery-title }.

level-everything-in-its-place-title = Everything in its place
level-everything-in-its-place-goal = Move every item one cell to the right, into the slot beside it, then stop on the square at the end of the hall. The items lie at different places on each map.
level-everything-in-its-place-hint = One loop along the hall: drop when the robot carries an item, pick up when it stands on one, then a step forward.

level-as-high-as-far-title = As high as far
level-as-high-as-far-goal = Walk to the wall, then climb as many cells as the robot walked, to the square. The wall is at a different distance on each map. `let steps = 0` declares a variable, a name that holds a value; `steps = steps + 1` changes it, `+` adding 1 to its value. Run the program with **{ command-step }**: the tab **{ variables-name }** opens and shows `steps` rising.
level-as-high-as-far-hint = Count each step of the walk in the variable, then climb with a `repeat` of that count.

level-tell-me-how-far-title = Tell me how far
level-tell-me-how-far-goal = Walk to the wall, then print how many steps the robot took: the wall is at a different distance on each map. `print(steps)` writes the value of `steps` to the console.
level-tell-me-how-far-hint = The count of { level-as-high-as-far-title }, then a `print` rather than a climb.

level-copy-and-paste-title = Copy and paste
level-copy-and-paste-goal = Measure the upper hall, then paint a blue line of the same length on the lower row, starting under the passage. The hall has a different length on each map.
level-copy-and-paste-hint = Count the steps to the wall, go down the passage, then paint with a `repeat` of that count.

level-just-as-far-title = Just as far
level-just-as-far-goal = An item lies in the hall, never at the same place: pick it up and carry it as many cells further as the robot walked to reach it, to the slot.
level-just-as-far-hint = Count the steps to the item, then carry it with a `repeat` of that count.

level-door-number-three-title = Door number three
level-door-number-three-goal = Stop on the third door, never at the same place. `<` compares two numbers: `doors < 3` is true while `doors` is less than 3.
level-door-number-three-hint = Count the doors in a variable, and walk as long as the count is less than 3.

level-bigger-and-bigger-title = Bigger and bigger
level-bigger-and-bigger-goal = Paint the yellow spiral, each side one cell longer than the one before, until the robot faces the wall. The spiral has a different size on each map.
level-bigger-and-bigger-hint = Each round of the loop: a side of as many cells as a variable says, a turn to the right, and one more cell for the next side.

level-halfway-title = Halfway
level-halfway-goal = Walk to the wall, then come back to the square in the middle of the hall. The hall has a different length on each map. `/` divides a whole number: `steps / 2` is half of `steps`.
level-halfway-hint = Count the steps to the wall, turn around, then walk back half of them.

level-twice-as-high-title = Twice as high
level-twice-as-high-goal = Walk to the wall, then climb twice as many cells as the robot walked, to the square. The wall is at a different distance on each map. `*` multiplies: `steps * 2` is twice `steps`.
level-twice-as-high-hint = The program of { level-as-high-as-far-title }, the count of the climb multiplied.

level-right-in-the-middle-title = Right in the middle
level-right-in-the-middle-goal = Find the square in the center of the room, never the same size: measure its width and its depth from the corner, then come back half of each. `/` divides a whole number: `width / 2` is half of `width`.
level-right-in-the-middle-hint = Two counts, one per side, as in { level-corner-to-corner-title }; then half of each, on the way back.

level-square-meters-title = Square meters
level-square-meters-goal = Measure the room on the way to its far corner, then print its area, the number of its cells: a room of 3 rows of 4 cells holds 12. The room has a different size on each map.
level-square-meters-hint = The robot takes one step fewer than a side has cells: the cell it starts on counts too.

level-garland-title = Garland
level-garland-goal = Paint the hall in stripes to the wall, from the cell in front of the robot: that cell yellow, the next blue, and so on. The hall has a different length on each map. `%` gives the remainder of a division, and `==` compares two values: `step % 2 == 0` is true when `step` is even.
level-garland-hint = Count the steps in a variable, as in { level-halfway-title }: a step is even when its remainder by 2 is 0, odd otherwise.

level-blue-dots-title = Blue dots
level-blue-dots-goal = Walk to the wall and paint every third cell blue, the cell in front of the robot being the first. The hall has a different length on each map. A click in the margin, left of a line number, sets a breakpoint there, and **F9** on the line of the cursor: the program pauses each time it reaches that line.
level-blue-dots-hint = Count the steps in a variable, and paint the cell when the count is a multiple of 3: its remainder by 3 is 0.

level-red-and-yellow-dots-title = Red and yellow dots
level-red-and-yellow-dots-goal = Walk to the wall and paint every third cell, the cell in front of the robot being the first: the first dot red, the next yellow, then red again, and so on. The hall has a different length on each map.
level-red-and-yellow-dots-hint = Two counts: the steps, whose remainder by 3 says where to paint, and the dots painted, whose remainder by 2 says the color.

level-odd-or-even-title = Odd or even
level-odd-or-even-goal = Count the red cells of the hall, then go up the corridor at its end when the count is even, down when it is odd: a different number of red cells on each map. `here_is(red)` is true when the cell of the robot is red.
level-odd-or-even-hint = Count the red cells as the robot steps onto them; at the end of the hall, a count is even when its remainder by 2 is 0.

level-the-vote-title = The vote
level-the-vote-goal = Count the red cells and the blue cells of the hall, then go up the corridor at its end when there are more red cells, down when there are more blue ones, and stay between the two when there are as many of each: a different number of each on every map. `reds > blues` is true when `reds` is greater than `blues`.
level-the-vote-hint = Two counts, one per color, then three cases: more red, more blue, as many of each.

level-fizz-buzz-title = Fizz buzz
level-fizz-buzz-goal = Number the cells of the hall, the cell in front of the robot being 1, and paint a multiple of 3 yellow, a multiple of 5 blue, and a multiple of both red. The hall has a different length on each map.
level-fizz-buzz-hint = Test the multiple of both first: it is a multiple of 3 too.
