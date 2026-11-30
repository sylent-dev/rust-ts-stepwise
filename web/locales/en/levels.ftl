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
level-on-the-red-line-hint = The program of Always left, the red line in place of the corridor: each round, a step along the red or a turn.

level-no-red-left-title = No red left
level-no-red-left-goal = A red path, different on each map, turns both ways now: put the eraser down and follow the path to the square at its end, so that no red is left. `left_is(red)` is true when the cell on the robot's left is red, as `front_is(red)` for the cell in front. `else if` tries another condition when the one before is false.
level-no-red-left-hint = Each round, the robot moves one cell: straight on when the red goes on in front, after a turn otherwise. Every path has nine moves.
