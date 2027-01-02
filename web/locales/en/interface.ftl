### The texts of the interface in English, the reference language: every other language has the
### same files and the same messages. The syntax is Fluent's:
### https://projectfluent.org/fluent/guide/
###
### One file per domain, all read into one bundle (src/lib/i18n.ts): this one for the interface,
### `levels.ftl` for what the levels say, `errors.ftl` for the errors of the programs.
###
### The names. A test reads the code and these files, and holds what follows
### (src/lib/messages.spec.ts).
###
### - A message is named `<zone>-<thing>[-<part>]`, never with a single word. The zone is the block
###   of the interface that shows it (`settings-theme-note`); for a message that several blocks
###   show, it is what the message names (`screen-sandbox`, the name of a screen). The name says
###   where a message is and what it is there, not what its text says, which may change.
### - A family is the messages whose names hold a name of the data: the name of a theme, of a
###   level, later the code of an error. It has a prefix that no other message uses (`theme-`)
###   and one function that builds its names (`themeMessage`), which the code calls in place of
###   writing a name: the test knows each family by its function.
### - A message that the code doesn't read is removed. One that only other messages would read
###   is a term of Fluent (`-name`).
###
### A line or a column of the code is written without the commas of the thousands, as a code
### editor writes it (`Ln 1234`): `NUMBER($line, useGrouping: 0)`.

app-name = Stepwise
# A day, on the robot driving licence and in the panel **About Stepwise**: `21 January 2027`.
# $day (Number): the day of the month.
# $month (String): the name of the month, as the browser writes it in this language.
# $year (String): the year, in four figures.
app-day = { $day } { $month } { $year }
# The title of a page, in the tab of the browser.
# $page (String): the name of the screen (`screen-*`), or the title of the message in its place.
tab-title = { $page } · { app-name }

## The screens, as their links, their menus and their titles name them.

# The first screen, with the name of Stepwise, as games open: the tip of the name of the home
# screen, which leads back to it.
screen-title = Title screen
# The home screen, named after what it lists.
screen-home = All levels
# A level: `18. Paint a square`.
# $number (Number): the number of the level, from 1.
# $title (String): its title, a message of `levels.ftl`.
screen-level = { $number }. { $title }
screen-sandbox = Sandbox
screen-manual = Manual
# Said to a screen reader after a link that opens its screen in another tab, as the manual from a
# level, and never shown.
screen-other-tab = (opens in another browser tab)

## The title screen: its one button, which leads to the home screen, **Play** until the learner
## has opened a level, then **Continue**.

title-play = Play
title-continue = Continue
# In the bottom right corner, small and gray.
# $version (String): its three numbers, `0.1.0`.
title-version = Version { $version }

## The home screen: the path of the levels, a stone for each, in the bands of their chapters, and
## on the right the level chosen, with its one button.

# In the header, after `screen-manual`: it opens the panel **About Stepwise**.
home-about = About
# The path, for a screen reader: the arrows choose a level on it.
home-path-name = Levels
# A stone, for a screen reader, which hears its state: the title shows on hover alone.
# $level (String): the level, `screen-level`: `18. Paint a square`.
# $state (String): `done`, `open` (the level to play, or a level opened by a code) or `locked`.
home-stone = { $state ->
        [done] { $level }, done
        [locked] { $level }, locked
       *[open] { $level }, to play
    }
# The end of the path: the tip of the robot driving licence, once the learner has it, which opens its
# panel, then the one of the gray card with a question mark that keeps its place until then. Each is
# also its name for a screen reader.
home-licence = My licence
home-licence-unearned = Every level leads here.
# The number of a chapter, over its name on its band, in small capitals: `CHAPTER IV`.
# $number (String): its number, in Roman numerals.
home-band-number = Chapter { $number }
# The chapter of the level chosen, at the top of its panel, numbered as its band:
# `Chapter IV · Look and decide`. A screen reader hears it in figures, `Chapter 4 · Look and
# decide`, at the top of the panel, and after each stone of the chapter, from its band.
# $number (String or Number): its number, in Roman numerals as the screen shows it, in figures as
#     a screen reader hears it: some read Roman numerals letter by letter.
# $title (String): its title, a message of `levels.ftl`.
home-chapter = Chapter { $number } · { $title }
# The button that opens the level chosen.
home-play = Play
# The button in its place on a level locked, greyed.
home-locked = Locked
# The field of a level code, under the sentence of a level locked: the code of a level opens it
# and every level before it. The teacher gives it; the interface never shows a code.
home-code-label = Have a code?
# What the field shows while it is empty: the shape of a code, two words joined by a hyphen,
# never the code of a level.
home-code-example = GREEN-OWL
# The button beside the field, which opens the level of the code typed, as Enter does.
home-code-unlock = Unlock
# Under the field, while it is empty or a code is being typed.
home-code-about = A code unlocks its level and every level before it.
# Under the field, as soon as the code typed is right, whatever its case.
# $level (String): the level of the code, `screen-level`: `19. Two squares`.
home-code-right = Right code: it unlocks { $level }.
# The same, for the code of a level that is open already.
# $level (String): the level of the code, `screen-level`.
home-code-open = Right code: { $level } is open already.
# Under the field, once Unlock or Enter has tried a code that no level has. It goes as soon as the
# learner types again.
home-code-wrong = No level has this code. Check its two words.
# Read to a screen reader on the tile of a map passed, which its teal shows: by the code the level
# opens on, or by any code once the level is done. A tile that shows its map hears it after its
# name, `map-tab`.
home-map-passed = Passed
# The same, on a tile that only tells a map, read whole in place of its name: the one map of a
# level done. A tile of a level locked never says it, its tiles flat slate.
# $map (Number): the number of the map among those of the level, from 1.
home-map-tile-passed = Map { $map }, passed

## The bar of the progress, along the bottom of the header of a level and of the home screen.

# Its name, for a screen reader.
progress-name = Your progress
# Under the pointer, and for a screen reader.
# $done (Number): how many levels are done.
# $total (Number): how many levels there are.
progress-done = { $done } of { $total ->
        [one] { $total } level
       *[other] { $total } levels
    } done

## The place of a level, in the middle of its header, and its number in its circle: both open the
## bubble of its goal.

# The tip of the title of the level.
place-goal = Show the goal
# The tip of the number of the level, and its name for a screen reader.
# $number (Number): the number of the level, from 1.
place-goal-number = Level { $number }: show the goal

## The bubble of the goal, under the place of a level: the robot says its title, then its goal.

goal-close = Close
# The amber button along its bottom, which closes it.
goal-start = Let’s go
# The button under the goal that shows the hint of the level, which then takes its place.
goal-show-hint = Show hint
# The name of the hint once shown, for a screen reader.
goal-hint = Hint
# The link under the goal that opens the manual at the place of the level, in a tab of its own.
goal-read-manual = Read the manual
# The title of the dark column on its right, which lists the words of the language and the
# commands of the screen that the level brings.
goal-new = New

## The offer of the hint: at the end of the third try that fails, the robot offers the hint of the
## level once, under its place, and names the manual first. Its words are its links, without
## buttons.

# $manual (String): the word that opens the manual, `hint-offer-manual`, drawn as a link.
# $hint (String): the word that shows the hint, `hint-offer-hint`, drawn as a link.
hint-offer = Stuck? The { $manual } may help, or I can give you a { $hint }.
hint-offer-manual = manual
hint-offer-hint = hint
# The cross at the end of its words, which refuses it.
hint-offer-refuse = No, thanks

## The menus of the level screen and of the sandbox. A row that leads to a screen takes its name
## above.

# The name of the bar of the menus, for a screen reader.
menus-name = Menus
menu-level = Level
menu-edit = Edit
menu-run = Run
menu-help = Help
# In the menu Help, under `command-look-up`: the page of the manual, in a tab of the browser of its own.
menu-manual-tab = Manual in a new tab

## The commands of the level screen and of the sandbox, as a row of a menu names them, and also
## the tip of a button, the panel of the keyboard shortcuts and the column **New** of the goal of
## the level that brings the command: `command-<name>` (`commandMessage`).

command-goal = Goal
command-previous-level = Previous level
command-next-level = Next level
# It asks before it acts: `…` ends its text (see Messages in docs/design-system.md).
command-restore-starting-code = Restore starting code…
command-undo = Undo
command-redo = Redo
command-comment-lines = Comment lines
command-move-line-up = Move line up
command-move-line-down = Move line down
# Opens the command menu at the cursor of the code.
command-commands = Commands
# Sets or removes a breakpoint on the line of the cursor.
command-toggle-breakpoint = Toggle breakpoint
command-remove-all-breakpoints = Remove all breakpoints
# The same command while no program runs, while one runs, and while one is paused.
command-run = Run
command-pause = Pause
command-resume = Resume
command-step = Step
command-reset = Reset
# In the menu Help: F1, which opens the drawer of the manual, over the map, at the word of the
# language at the cursor of the code, or on the list of its sections, and closes it. Above
# `menu-manual-tab`: each says where the manual shows.
command-look-up = Manual beside the code
# In the menu Help, and the title of the legend that it opens.
command-legend-of-the-map = Legend of the map
# In the menu Help, and the title of the panel that it opens.
command-keyboard-shortcuts = Keyboard shortcuts
# In the menu Help, its last row.
command-about = { about-title }

## The command menu, which Ctrl+Space opens at the cursor: its categories, the line of its keys,
## what it says when nothing matches the letters typed or when Your names has no name, what it
## says of a name of the program, then what it says of each word. Code is
## written between backticks, and shown in the font of the code.

# The family of the categories, in the order of the menu: `commands-category-<name>`
# (`categoryMessage`).
commands-category-move = Move
commands-category-paint = Paint
commands-category-carry = Carry
commands-category-sense = Sense
commands-category-write = Write
commands-category-colors = Colors
commands-category-control = Control
commands-category-logic = Logic
commands-category-variables = Variables
commands-category-functions = Functions
commands-category-names = Your names
# The list of the words, read to a screen reader: the text of the command that opens the menu.
commands-list-name = { command-commands }
# When no word holds the letters typed.
# $letters (String): the letters typed, as the learner typed them.
commands-empty = No command found with “{ $letters }”.
# The details of a name of the program, in Your names: what it is and the line where it is
# declared, which the details show under the sentence. A variable of a `let`.
# $line (Number): the line of its `let`, from 1.
commands-name-variable = A variable of your program, declared on line { NUMBER($line, useGrouping: 0) }.
# A parameter of the function whose body holds the cursor.
# $function (String): the name of that function, which the sentence writes with its parentheses.
# $line (Number): the line of its definition, from 1.
commands-name-parameter = A parameter of `{ $function }()`, on line { NUMBER($line, useGrouping: 0) }.
# A function of the program.
# $line (Number): the line of its definition, from 1.
commands-name-function = A function of your program, defined on line { NUMBER($line, useGrouping: 0) }.
# Under the details of a word, the link to its entry of the manual, as under the goal.
commands-read-manual = { goal-read-manual }
# Your names without a name: none is declared or defined above the cursor.
commands-names-none = Your variables and functions appear here once you declare or define them above the cursor.
# The same, when a syntax error above the cursor hides them.
# $line (Number): the line of the error.
commands-names-hidden = Your variables and functions appear here once the error on line { NUMBER($line, useGrouping: 0) } is fixed.
# The line of the keys, at the bottom of the menu: each key is drawn, then what it does.
commands-keys-move = move
commands-keys-category = category
# Between Tab and Enter, which both insert the word chosen.
commands-keys-or = or
commands-keys-insert = insert
# After F1, which opens the entry of the word chosen in the drawer of the manual.
commands-keys-manual = manual
commands-keys-close = close
commands-keys-search = type to search
# The family of what a built-in function is given, as the menu writes it between its
# parentheses: `start_painting(color)`, `print(value, …)`. `commands-given-<name>` (`givenMessage`).
commands-given-color = color
commands-given-values = value, …
# The family of the words, `commands-word-<word>-<part>` (`wordMessage`), each space and each
# underscore of the word written `-`: `text`, what the word does, in one sentence; `example`, a short program that uses
# it, which the tests check with the core.
commands-word-forward-text = Moves the robot one cell forward.
commands-word-forward-example =
    repeat 3:
        forward()
    turn_left()
commands-word-turn-left-text = Turns the robot a quarter turn to its left, on its cell.
commands-word-turn-left-example =
    turn_left()
    forward()
commands-word-turn-right-text = Turns the robot a quarter turn to its right, on its cell.
commands-word-turn-right-example =
    turn_right()
    forward()
commands-word-start-painting-text = Puts the brush down with a color: paints the robot’s cell, then every cell it moves into.
commands-word-start-painting-example =
    start_painting(red)
    forward()
commands-word-stop-painting-text = Lifts the brush: the robot moves on without painting.
commands-word-stop-painting-example =
    start_painting(blue)
    forward()
    stop_painting()
    forward()
commands-word-start-erasing-text = Puts the eraser down: erases the paint on the robot’s cell, then on every cell it moves into.
commands-word-start-erasing-example =
    start_erasing()
    forward()
commands-word-stop-erasing-text = Lifts the eraser: the robot moves on without erasing.
commands-word-stop-erasing-example =
    start_erasing()
    forward()
    stop_erasing()
    forward()
commands-word-pick-up-text = Picks up the item on the robot’s cell.
commands-word-pick-up-example =
    if item_here():
        pick_up()
commands-word-drop-text = Drops the item that the robot carries, on its cell.
commands-word-drop-example =
    pick_up()
    forward()
    drop()
commands-word-front-is-clear-text = `true` when the cell in front is free.
commands-word-front-is-clear-example =
    while front_is_clear():
        forward()
commands-word-left-is-clear-text = `true` when the cell on the robot’s left is free.
commands-word-left-is-clear-example =
    if left_is_clear():
        turn_left()
commands-word-right-is-clear-text = `true` when the cell on the robot’s right is free.
commands-word-right-is-clear-example =
    if right_is_clear():
        turn_right()
commands-word-here-is-text = `true` when the robot’s cell has the color given.
commands-word-here-is-example =
    if here_is(red):
        turn_right()
commands-word-front-is-text = `true` when the cell in front has the color given, `false` for a wall.
commands-word-front-is-example =
    if front_is(blue):
        forward()
commands-word-left-is-text = `true` when the cell on the robot’s left has the color given, `false` for a wall.
commands-word-left-is-example =
    if left_is(yellow):
        turn_left()
commands-word-right-is-text = `true` when the cell on the robot’s right has the color given, `false` for a wall.
commands-word-right-is-example =
    if right_is(yellow):
        turn_right()
commands-word-item-here-text = `true` when an item lies on the robot’s cell.
commands-word-item-here-example =
    if item_here():
        pick_up()
commands-word-item-in-front-text = `true` when an item lies on the cell in front.
commands-word-item-in-front-example =
    while not item_in_front():
        forward()
commands-word-is-carrying-text = `true` when the robot carries an item.
commands-word-is-carrying-example =
    if is_carrying():
        drop()
commands-word-is-painting-text = `true` when the brush is down.
commands-word-is-painting-example =
    if is_painting():
        stop_painting()
commands-word-is-erasing-text = `true` when the eraser is down.
commands-word-is-erasing-example =
    if is_erasing():
        stop_erasing()
commands-word-print-text = Writes its values in the console, on one line, separated by spaces.
commands-word-print-example =
    let sides = 4
    print("Sides:", sides)
commands-word-red-text = The color red, for the brush and the sensors.
commands-word-red-example =
    start_painting(red)
    forward()
commands-word-yellow-text = The color yellow, for the brush and the sensors.
commands-word-yellow-example =
    if here_is(yellow):
        turn_left()
commands-word-blue-text = The color blue, for the brush and the sensors.
commands-word-blue-example =
    if front_is(blue):
        turn_right()
commands-word-if-text = Runs its block when the condition is `true`.
commands-word-if-example =
    if front_is_clear():
        forward()
commands-word-else-if-text = After an `if`: runs its block when the conditions above are `false` and its own is `true`.
commands-word-else-if-example =
    if front_is_clear():
        forward()
    else if left_is_clear():
        turn_left()
commands-word-else-text = After an `if`: runs its block when every condition above is `false`.
commands-word-else-example =
    if front_is_clear():
        forward()
    else:
        turn_right()
commands-word-while-text = Runs its block again and again, as long as the condition is `true`.
commands-word-while-example =
    while front_is_clear():
        forward()
commands-word-repeat-text = Runs its block as many times as its count says.
commands-word-repeat-example =
    repeat 4:
        forward()
        turn_right()
commands-word-break-text = Leaves the loop that it is in, at once.
commands-word-break-example =
    while true:
        if item_here():
            break
        forward()
commands-word-not-text = `true` when the condition after `not` is `false`.
commands-word-not-example =
    while not front_is_clear():
        turn_left()
commands-word-and-text = `true` when the conditions on both sides are `true`.
commands-word-and-example =
    let busy = is_carrying()
    if busy and item_here():
        forward()
commands-word-or-text = `true` when one of the two conditions is `true`, or both.
commands-word-or-example =
    let done = item_here()
    if done or here_is(blue):
        turn_left()
commands-word-true-text = The value of a condition that is met.
commands-word-true-example =
    let looking = true
    while looking:
        forward()
        if item_here():
            looking = false
commands-word-false-text = The value of a condition that is not met.
commands-word-false-example =
    let found = false
    if item_here():
        found = true
    print(found)
commands-word-let-text = Declares a variable and gives it its first value.
commands-word-let-example =
    let sides = 0
    while sides < 4:
        forward()
        sides = sides + 1
commands-word-function-text = Defines a function: a block that runs each time a line calls it by its name.
commands-word-function-example =
    function turn_around():
        turn_left()
        turn_left()
    turn_around()
commands-word-return-text = Leaves the function, and gives back the value after `return`, if there is one.
commands-word-return-example =
    function double(number):
        return number * 2
    print(double(3))

## The three controls of a program, in the corner of the editor: each names itself in its tip
## by its command.

# Under the name of Reset in the tip of its button, so that it is never confused with Restore
# starting code, which replaces the code.
control-reset-help = Puts the map back. Your code stays.

## The speed of a program, which the menu **Run** chooses, and the status bar.

# The row of the menu **Run** that opens the speeds, the name before the squares of the status
# bar that choose them, and the name of the command in the column **New** of the goal of the
# level that brings it.
speed-name = Speed
# A speed, named by the steps of the program that it runs each second.
# $steps (Number): the steps per second.
speed-steps =
    { $steps ->
        [one] { $steps } step per second
       *[other] { $steps } steps per second
    }
# The fastest speed: as many steps as the browser allows, without animation.
speed-instant = Instant

## The status bar, under the code, as in a code editor: the state of the program, the errors,
## the steps, the speed and the place of the cursor.

# Before Run or Step, and once Reset has put the map back.
status-ready = Ready
# While the program runs, the code can't be changed.
status-running = Running · Reset to edit
# $line (Number): the line of the next step, highlighted in the editor.
status-paused = Paused at line { NUMBER($line, useGrouping: 0) } · Reset to edit
# The same, once a breakpoint of that line has paused the program.
# $line (Number): the line of the breakpoint, highlighted in the editor.
status-paused-breakpoint = Paused at line { NUMBER($line, useGrouping: 0) } · breakpoint · Reset to edit
# An error stopped the program; the code can be changed again.
# $line (Number): the line of the error, marked in the editor.
status-failed = Error at line { NUMBER($line, useGrouping: 0) }
# The program ended without error, and a goal of the map isn't met.
status-goal-not-met = Ended · goal not met
# The program ended with every goal of the map met, and another map of the level hasn’t passed
# with this code yet.
# $map (Number): the number of the map among those of the level, as its tab names it.
status-map-passed = Ended · map { $map } passed
# The program ended with every goal of the map met, and every map of the level has passed with
# this code.
status-level-done = Ended · level done
# The program ended, in the sandbox, which has no goal.
status-ended = Ended
# For a moment, in place of the state, when the learner types in the code while it is locked.
status-locked = Reset to edit your code.
# The errors that the checks underline in the code.
# $errors (Number): how many there are, never 0.
status-errors =
    { $errors ->
        [one] { $errors } error
       *[other] { $errors } errors
    }
# $steps (Number): the steps run so far.
status-steps =
    { $steps ->
        [one] { $steps } step
       *[other] { $steps } steps
    }
# The place of the cursor in the code.
# $line (Number): its line, from 1.
# $column (Number): its column, in characters from the start of the line, from 1.
status-cursor = Ln { NUMBER($line, useGrouping: 0) }, Col { NUMBER($column, useGrouping: 0) }
# The tip of the number of errors, which lists them in the console.
status-errors-show = Show in the console

## The console, under the map: the log of the last Run, what the program printed and the error
## that stopped it, or the errors that kept it from starting.

# Its name, on its tab.
console-name = Console
# Before any Run.
console-empty = Run your program to see what it prints.
# Above the lines kept, once earlier lines are gone.
# $kept (Number): the most lines that the console keeps.
console-cut = Earlier lines are not shown: the console keeps the last { $kept }.
# The line of an error, before its two sentences: the editor shows its place.
# $line (Number): the line, from 1.
console-line = Ln { NUMBER($line, useGrouping: 0) }
# Under the two sentences of an error, the link to its place in the manual, as under the goal.
console-read-manual = { goal-read-manual }
# The messages of the level, once a program has ended without error: one per goal not met, in the
# order of the goals, after what the program printed. They count the cells, since the core knows
# what a goal asks, never the shape that the goals draw together.
console-goal-place = The goal is not met: the robot is not on the square.
# One per paint.
# $count (Number): how many cells don’t have it, never 0.
# $color (String): the paint, `red`, `yellow` or `blue`.
console-goal-paint = The goal is not met: { $count ->
        [one] { $count } cell is
       *[other] { $count } cells are
    } not { $color ->
        [red] red
        [yellow] yellow
       *[blue] blue
    }.
# The cells painted when the level asks for no other paint than its goals.
# $count (Number): how many, never 0.
console-goal-painted = The goal is not met: { $count ->
        [one] { $count } cell is
       *[other] { $count } cells are
    } painted where the goal asks for no paint.
# $count (Number): how many item slots hold no item, never 0.
console-goal-item = The goal is not met: { $count ->
        [one] { $count } item slot is
       *[other] { $count } item slots are
    } empty.
console-goal-not-carrying = The goal is not met: the robot carries no item.
console-goal-carrying = The goal is not met: the robot carries an item.
# The last line that the program printed is not the one that the goal expects, or it printed
# nothing. The line stays between straight quotes, so that the final period stays out of it.
# $expected (String): the text that the last line printed should be, as the console shows it.
console-goal-last-line = The goal is not met: the console does not end with the line "{ $expected }".
# A map passed, and another one that this code hasn’t passed yet.
# $map (Number): the number of the map passed, as its tab names it.
# $next (Number): the first map that this code hasn’t passed.
console-map-passed = Map { $map } passed. Try map { $next }.
# The last map passed: every map of the level has passed with this code.
# $map (Number): the number of the map passed, as its tab names it.
console-map-passed-done = Map { $map } passed. Level done!
# A level of one map done: it shows no tab, so no number names its map.
console-level-done = Level done!
# Under the errors that kept the program from starting: why nothing moved on the map.
# $errors (Number): how many there are, never 0.
console-fix = Fix { $errors ->
        [one] this error
       *[other] these { $errors } errors
    } to run the program.

## The variables panel, under the map beside the console: the variables of the call shown, and
## the calls in progress. In the font of the code, as the console.

# Its name, on its tab, and the name of the command that opens it in the column **New** of the
# goal of the level that brings it.
variables-name = Variables
# Before any Run or Step, and once Reset has put the map back.
variables-empty = Run your program to see its variables.
# The main program, as the panel names it, and the hints of the levels that send the learner there.
-main-program = main program
# Above the variables of the main program.
variables-in-main = in the { -main-program }
# Above the variables of a function.
# $function (String): its name, as the program writes it.
variables-in-function = in { $function }
# In place of the variables of a call that has none yet.
variables-none = No variables yet.
# Above the calls in progress, from the main program to the function being run.
variables-calls = Calls
# A call in progress: the main program, with the line it is on.
# $line (Number): the line, from 1.
variables-call-main = { -main-program } · Ln { NUMBER($line, useGrouping: 0) }
# A call of a function in progress, with the line it is on: the line of its call when it waits
# for another call to end.
# $function (String): the name of the function, as the program writes it.
# $line (Number): the line, from 1.
variables-call-function = { $function } · Ln { NUMBER($line, useGrouping: 0) }
# Read to a screen reader on the tab Variables, while a dot on it says that it holds the state of
# the program at the error that stopped it.
variables-dot = Holds the state at the error.

## The two tabs of the console and the variables, under the map, below 1,600 pixels wide.

# The name of the row of the tabs, read to a screen reader.
panels-name = Console and variables

## The keys that a shortcut names by a word, written beside its command: `key-<name>`
## (`keyMessage`). A letter, a sign, an arrow and a function key (F10) are shown as they are.

key-ctrl = Ctrl
# The key of the shortcuts on a computer of Apple, in place of Ctrl.
key-cmd = Cmd
key-shift = Shift
key-alt = Alt
key-enter = Enter
key-tab = Tab
key-space = Space
# The key Escape, as printed on most keyboards.
key-escape = Esc

## The settings: the panel, which a header opens by its name or by a gear.

settings-title = Settings
# The language of the interface, its two segments each named in its own language (`language-*`);
# on the title screen, the name of its codes, **EN · FR**, for a screen reader.
settings-language = Language
# What stays in English, whatever the language of the interface: the words of Stepwise in the
# code, as `forward()`, `repeat` and `red` (*a word of Stepwise*, as the errors write it), never
# the texts of the interface, which this row translates.
settings-language-note = In your code, the words of Stepwise stay in English.
# The family of the languages, each named in its own language and never translated: the same in
# every file (*Français* in this one too), so that a learner who doesn't read the one shown finds
# theirs: `language-<tag>` (`languageMessage`). The title screen shows their tags in capitals,
# **EN · FR**, which their names start with.
language-en = English
language-fr = Français
settings-theme = Theme
settings-theme-note = Only the interface changes: the map keeps its look.
# The family of the themes, each named after the name the page takes: `theme-<name>`
# (`themeMessage`).
theme-day-desk = Day Desk
theme-night-desk = Night Desk
# Whether a run plays its sounds, without a sentence: its two values say it.
settings-sounds = Sounds
# The family of the values of Sounds: `sounds-<value>` (`soundsMessage`).
sounds-off = Off
sounds-on = On
# Whether a track plays behind the screen, apart from the sounds, without a sentence: its two values
# say it.
settings-music = Music
# The family of the values of Music: `music-<value>` (`musicMessage`).
music-off = Off
music-on = On
# The button that clears the progress, without a sentence: its name says what it does. It fills
# in red while the pointer or the focus rests on it, and a press counts only once it is full.
settings-clear = Clear all progress
# The button once pressed, the progress cleared.
settings-clear-done = Progress cleared
# What a screen reader hears of the button, which it can't see fill.
settings-clear-note = Stay on it for 2 seconds, then press it.
# What a screen reader hears once the progress is cleared.
settings-clear-done-note = Every level is back at its start.

## The panel About Stepwise, which the signature of the title screen, the header of the home screen and
## the menu Help open.

# Its title, and the tip of the signature.
about-title = About { app-name }
# The owner, as the wordmark of the title screen draws it: its name for a screen reader.
about-author-name = Sylent
# Under the title, before the address of the website of the owner. The name in bold.
about-author = Made by **{ about-author-name }**
# How the program and its content are shared.
about-sharing = The program is free software, and the levels and the drawings are shared under Creative Commons. No warranty.
# The last line: `Version 0.1.0 · 24 December 2026`.
# $version (String): its three numbers.
# $day (String): the day this website was built, as `app-day` writes it.
about-version = Version { $version } · { $day }

## The panel of the keyboard shortcuts: the titles of its groups, then the rows that the text of
## a command doesn't name. Its title is the text of the command that opens it.

shortcuts-group-run = Run
shortcuts-group-manual = { screen-manual }
shortcuts-group-edit = Edit
# The row of one command, one shortcut, which the menu names by what it does now: its three
# texts, as the menu writes them.
shortcuts-run = { command-run }, { command-pause }, { command-resume }
# Tab and Shift+Tab, on the selected lines, or on the line of the cursor; also their names in
# the column **New** of the goal of the level that brings them.
shortcuts-indent-lines = Indent lines
shortcuts-unindent-lines = Unindent lines
# A click on a word of the code with Ctrl held: it opens the entry of the word in the drawer of
# the manual, or goes to where a name of the program is declared.
shortcuts-look-up-with-the-mouse = Look up a word with the mouse
# The keys of `shortcuts-look-up-with-the-mouse`: `$held` is the key of the shortcuts of the
# computer, `key-ctrl`, or `key-cmd` on a computer of Apple.
shortcuts-look-up-with-the-mouse-keys = { $held }+click
# Tab belongs to the code: the keyboard leaves it with Escape, then Tab.
shortcuts-leave-editor = Leave the editor
# The keys of `shortcuts-leave-editor`, pressed one after the other.
shortcuts-leave-editor-keys = { key-escape }, then { key-tab }

## What a panel over the screen shares.

# The tip of the cross that closes a panel.
panel-close = Close
# The button that closes a confirmation without doing what it asks.
panel-cancel = Cancel

## The confirmation of **Restore starting code** (see Code editor in specs.md): the question,
## what is lost for good, then the button that restores, the only one that acts. A level is named
## by its number and its title, the sandbox by its name.

# $level (String): the level, as `screen-level` writes it: `18. Paint a square`.
restore-question-level = Restore the starting code of { $level }?
restore-question-sandbox = Restore the starting code of the sandbox?
restore-lost-level = The starting code of the level will replace your code, as on your first visit. This cannot be undone.
restore-lost-sandbox = The starting code of the sandbox will replace your code, as on your first visit. This cannot be undone.
restore-action = Restore starting code

## The success panel, in the middle of the screen once a program has made its level done (see
## Level screen in specs.md): the level, its maps, the numbers of the code that passed it and the
## words of the language that this code uses, then where to go. **All levels** is `screen-home`.
## The interface draws the numbers of the code in bold: write them as they are (`{ $lines }`),
## never through `NUMBER()`, which would write them without their bold.

# Its title, on the stroke of paint that the robot leaves.
# $number (Number): the number of the level, from 1.
success-title = Level { $number } done!
# The level and its maps, under the title of the panel: its title in bold, its maps in the teal
# of the maps that have passed. A level of one map says its title alone.
# $title (String): the title of the level, a message of `levels.ftl`.
# $passed (String): its maps, as `success-maps` writes them.
success-level = { $title } · { $passed }
# $maps (Number): how many maps the level has, more than one.
success-maps = { $maps ->
        [one] { $maps } map passed
       *[other] { $maps } maps passed
    }
# The numbers of the code that passed the level, each in bold, never a score: the lines that hold
# code, never a blank line nor a line of a comment alone, and the steps of the run that made the
# level done.
# $lines (Number): how many lines.
# $steps (Number): how many steps.
success-numbers = { $lines ->
        [one] { $lines } line
       *[other] { $lines } lines
    } · { $steps ->
        [one] { $steps } step
       *[other] { $steps } steps
    }
# The same, for a level of several maps, whose steps are those of the last map run.
# $lines (Number): how many lines.
# $steps (Number): how many steps.
success-numbers-last-map = { $lines ->
        [one] { $lines } line
       *[other] { $lines } lines
    } · { $steps ->
        [one] { $steps } step
       *[other] { $steps } steps
    } on the last map
# A comment of the code, above the words of the language that the code uses, each on its chip.
success-used = # You used
# The main button, which opens the next level.
# $level (String): the next level, as `screen-level` writes it: `19. Two squares`.
success-next = Next level: { $level }
# The main button once every level is done, on the level that completes them and on the last one: it
# opens the panel of the licence.
success-licence = Get my robot driving licence
# The panel closes, and the learner goes back to their code, which can be changed.
success-stay = Stay on this level

## The robot driving licence, the reward of the whole game (see Robot driving licence in
## specs.md): the texts of its card, which the learner prints, then those of the panel that makes
## it. The card is drawn: its title, the name and its ribbon are drawn smaller when they are too
## long for their place; the other texts keep their size.

# The title of the card, and of the file.
licence-title = Robot driving licence
# The labels of the card, small and gray, each above what it names.
licence-name = Name
licence-since = Earned on
licence-until = Valid until
licence-vehicle = Vehicle
licence-number = Number
# Above the words of the language, `repeat`, `if`… as the categories of vehicles of a real licence.
licence-drives = Drives with
# Under **Valid until**: a wink, since the game may always grow by a level.
licence-next-level = the next level
# Under **Vehicle**.
licence-robot = 1 robot
# On the ribbon across the corner of the card.
# $levels (Number): how many levels the game had the day the licence was earned.
licence-completed = { $levels ->
        [one] { $levels } level completed
       *[other] { $levels } levels completed
    }
# Under the card, on the sheet: a wink too, the maps of the game and the road.
licence-small-print = Valid on every map. Not valid on the road.
# The name of the file, without the one of the learner.
licence-file = stepwise-robot-licence.pdf
# The title of the panel.
licence-panel-title = Your robot driving licence
# The card in the panel, for a screen reader, which can't read a drawing.
# $day (String): the day it was earned, as `app-day` writes it.
# $completed (String): the levels done, as `licence-completed` writes them.
licence-panel-card = Preview of your licence: earned on { $day }, { $completed }
# The field of the name, and what it shows while it is empty.
licence-panel-name = Your name
licence-panel-name-placeholder = First name or nickname
# The photo: its title, then the two ways to give one, buttons of the same width, a file of the
# computer or its camera; and the slider that enlarges it.
licence-panel-photo = Your photo
licence-panel-photo-choose = Choose a photo
licence-panel-camera-open = Take a photo
licence-panel-photo-zoom = Zoom
# The photo on the card, for a screen reader: the learner moves it with the arrows of the keyboard.
licence-panel-photo-frame = Your photo: move it with the arrow keys
# The tip of the cross on the corner of the photo, which takes it away.
licence-panel-photo-remove = Remove the photo
# In place of the note, when the file chosen is not a photo, or one that the browser cannot open, then
# when it is too heavy or has too many pixels.
licence-panel-photo-unreadable = Stepwise cannot open this file. Try a JPEG or a PNG photo.
licence-panel-photo-too-large = This photo is too large. Choose a smaller one.
# What the camera sees, in the frame of the photo, for a screen reader.
licence-panel-camera-view = What your camera sees
# In place of the note while the camera is open: until it shows, whether the browser asks the learner
# or remembers their answer, then once they see themselves.
licence-panel-camera-asking = If your browser asks whether Stepwise can use the camera, allow it.
# $seconds (Number): how long after the press the photo is taken.
licence-panel-camera-note = Press { licence-panel-camera-take }, then look at the camera: the photo is taken { $seconds ->
        [one] { $seconds } second
       *[other] { $seconds } seconds
    } later. The camera then turns off, and your photo is never sent.
# The main button while the camera is open: it takes the photo, then waits as the seconds go by. The
# button beside it is `panel-cancel`.
licence-panel-camera-take = Take the photo
licence-panel-camera-look = Look at the camera!
# In place of the note, when the camera does not show: there is none; the learner, or a setting of the
# computer, refuses it; or it does not start, or stops, as when a video call holds it.
licence-panel-camera-missing = Stepwise cannot find a camera on this computer. Choose a photo instead.
licence-panel-camera-refused = The camera is blocked. Allow it beside the address of this page, or in the settings of this computer. You can also choose a photo.
licence-panel-camera-unresponsive = The camera does not respond. Check that it is connected and that no other application uses it, then try again.
# The note under the name and the photo, before there is a photo, then once there is one. Neither tells
# that the photo becomes a manga: it is a surprise.
licence-panel-note = Both are optional, and never sent. Your name is saved in this browser. Without a name, the licence has a dotted line where you can write it by hand. Your photo is forgotten when you close this panel.
licence-panel-note-photo = On the licence, drag your photo to place it. It is never sent, and it is forgotten when you close this panel.
# The main button, which downloads the file, then the one that closes the panel, whose text is
# `panel-close` once the file is downloaded.
licence-panel-download = Download my licence
licence-panel-later = Not now

## The banner of a browser that refuses to save.

storage-refused = Your progress cannot be saved in this browser and will be lost when you close or reload this page.
# The tip of the cross that hides the banner.
storage-refused-hide = Hide until the next visit

## The session journal (see Session journal in specs.md): its page, at `/journal`, which says what it
## keeps, then starts it, exports it and clears it, and its mark on every screen while it runs. Its
## button **All levels** is `screen-home`.

journal-title = Session journal
journal-lead = It writes down what happens in the game during a session, to find where Stepwise blocks beginners.
# On a line of its own, in bold.
journal-promise = It tests the game, not you.
# The title of a list, then its lines.
journal-keeps = What it keeps
journal-keeps-levels = The levels opened and the levels done
journal-keeps-programs = The programs you run: their errors, their steps, how they end
journal-keeps-cells = The cells that the robot walks
journal-keeps-help = The hints and the manual, when you open them
journal-keeps-times = The time of each of these events
# The title of the list beside it, then its lines.
journal-never = What it never keeps
journal-never-name = Your name
journal-never-code = Your code
journal-never-output = What your programs print
journal-never-computer = Anything about your computer
journal-note = Nothing is sent: the journal stays in this browser, and leaves it only in the file that you export.
journal-start = Start the journal
# The state of the journal, in bold, before `journal-written` or `journal-nothing`.
journal-running = The journal is running
journal-full = The journal is full
# When it started: today, then another day.
# $time (String): the hour and the minutes, `14:02`.
# $day (String): the day, `app-day`: `21 January 2027`.
journal-started-time = started at { $time }
journal-started-day = started on { $day } at { $time }
# $started (String): `journal-started-time` or `journal-started-day`.
# $count (Number): how many events it holds.
journal-written = { $started } · { $count ->
        [one] { $count } event
       *[other] { $count } events
    }
journal-nothing = nothing written down yet: open a level
# Under the state, when the journal is full, then when the browser refuses to keep it, full or not.
journal-full-note = It keeps what it has, and writes down no more: export it.
journal-refused-note = This browser cannot keep the journal: export it before you close or reload this page.
journal-export = Export the journal
# $name (String): the name of the file, `stepwise-a7f3c2.json`, in the font of the code.
journal-file = Its file: { $name }
journal-clear = Clear the journal…
# The confirmation: the question, what is lost for good, then the button that clears.
journal-clear-question = Clear the journal?
journal-clear-nothing = It has written down nothing yet, and will only be turned off.
# $count (Number): how many events it holds.
journal-clear-lost = { $count ->
        [one] Its only event will be erased, and the journal will be turned off. This cannot be undone. Export it first if you still need it.
       *[other] Its { $count } events will be erased, and the journal will be turned off. This cannot be undone. Export it first if you still need it.
    }
journal-clear-action = Clear the journal
# The mark in the header of every screen while the journal runs, after a gray dot, and its tip, which
# a screen reader hears in its place.
journal-mark = Journal
journal-mark-tip = The session journal is running

## The numbers of the class (see Numbers of the class in specs.md): the page `/journal/class`, which the
## teacher projects at the end of a session. Its card first asks for the files of the journals, says
## what it has read of them, then shows the class its numbers; a table for the teacher comes last.

# The title of its tab.
class-title = Numbers of the class
# The title of the card: the robot, a vehicle that the class has a licence for, goes through the
# inspection that every vehicle goes through.
class-card-title = Technical inspection
# No file yet; then files held over the window.
class-ask = Drag the journals of the class here.
class-drop = Drop the files here.
class-private = Nothing is sent: the files stay on this computer.
class-choose = Choose the files
# Under the number of the journals, in large figures: enough for a class, then too few.
class-ready = journals ready
# $count (Number): how many journals, 0, 1 or 2.
class-journals = { $count ->
        [one] journal
       *[other] journals
    }
# Too few journals: what the card needs, then its button.
# $fewest (Number): the fewest journals that a number is shown for, 3.
class-few = At least { $fewest } journals are needed, so that nobody can be recognized.
class-add = Add files
# Not one journal: what a journal looks like, then the button.
class-none = A journal comes from the game. Its name looks like stepwise-a7f3c2.json.
class-choose-others = Choose other files
# Why files are left out, a sentence for each reason.
# $count (Number): how many files.
class-left-out-no-journal = { $count ->
        [one] { $count } file not counted: it is not a journal, or it is damaged.
       *[other] { $count } files not counted: they are not journals, or they are damaged.
    }
class-left-out-other-format = { $count ->
        [one] { $count } journal not counted: it comes from another version of Stepwise.
       *[other] { $count } journals not counted: they come from another version of Stepwise.
    }
class-left-out-changed = { $count ->
        [one] { $count } journal not counted: it was changed after its export.
       *[other] { $count } journals not counted: they were changed after their export.
    }
# At the bottom of the window: how many journals the page holds.
class-no-files = No journal yet
# $count (Number): how many journals.
class-files = { $count ->
        [one] { $count } journal
       *[other] { $count } journals
    }
# The button of the card once enough journals are read: it starts the inspection, for the class.
class-start = Start
# The points of the inspection, a card for each: a part of the robot and a number, the class guessing
# what the number counts, then the answer under the number.
# $point (Number): the place of the point, from 1.
# $points (Number): how many points there are, 9 at most. For a screen reader.
class-point = Point { $point } of { $points }
class-inspect = Inspect
class-next-point = Next point
# The parts, each the clue of its number: the engine runs the programs, the gearbox their steps, the
# tracks go over the cells, the headlights show the way as a hint does, the maintenance book is the
# manual, the brakes stop a program, the bumper meets the walls. The last two are about a name, a
# level and a family of errors (NameError).
class-part-programs = Engine
class-part-steps = Gearbox
class-part-cells = Tracks
class-part-hints = Headlights
class-part-manual = Maintenance book
class-part-stops = Brakes
class-part-walls = Bumper
class-part-level = Hardest level
class-part-error = Most frequent breakdown
# What the number over it counts: no number in the text. It starts a line of the report too, which
# writes its first letter as a capital.
# $count (Number): the number.
class-count-programs = { $count ->
        [one] program run
       *[other] programs run
    }
class-count-steps = { $count ->
        [one] step run
       *[other] steps run
    }
class-count-cells = { $count ->
        [one] cell walked
       *[other] cells walked
    }
class-count-hints = { $count ->
        [one] hint asked for
       *[other] hints asked for
    }
class-count-manual = { $count ->
        [one] visit to the manual
       *[other] visits to the manual
    }
class-count-stops = { $count ->
        [one] program stopped early
       *[other] programs stopped early
    }
class-count-walls = { $count ->
        [one] wall bumped into
       *[other] walls bumped into
    }
# The button of the last point, the title of the report, which lists every point, and its button.
class-see-report = See the report
class-report = Inspection report
class-end = End the inspection
# What the robot says to the class once the inspection has ended, in its bubble, looking at the
# class, and the button under it: what the class answers, all together. The last one has no button.
class-says-thanks = Thank you all for your attention!
class-reply-thanks = Thank you!
class-says-care = Next time, take better care of me!
class-reply-care = We promise!
class-says-goodbye = See you soon!
# At the bottom of the window, during the short film of the robot that comes into its garage and
# parks: the button that leaves the film for the first point.
class-skip = Skip the video
# At the bottom of the window: the inspection again, from its film.
class-again = Replay from the start
# The button that opens the table of the levels, for the teacher, and its title; then the same button,
# which goes back to the card.
class-levels = Progress and statistics
class-back = Back to the inspection
# The columns of the table. A learner is a journal.
class-level = Level
class-done = Done
class-programs = Programs per learner
class-time = Median time
class-hints = Asked for the hint
class-error = Most frequent error
# A length of time, under a minute, then from one minute.
# $seconds (Number, String): the seconds, in two figures after the minutes: `1 min 05`.
# $minutes (Number): the minutes.
class-seconds = { $seconds } s
class-minutes = { $minutes } min { $seconds }
# Under the table.
# $count (Number): how many levels.
# $fewest (Number): the fewest learners that a level is detailed for, 3.
class-few-levels = { $count ->
        [one] { $count } other level, opened by fewer than { $fewest } learners, is not shown.
       *[other] { $count } other levels, opened by fewer than { $fewest } learners, are not shown.
    }

## The messages in place of the screen (see Error handling in specs.md). The page writes the
## first three itself (`src/app.html`), for a browser where the application can't start: they
## take no value.

page-old-title = Stepwise needs a recent browser
page-old-text = Stepwise cannot run in this browser. Update it, or open this page in a recent Firefox, Chrome, Edge or Safari.
page-failed-title = Stepwise could not load
page-failed-text = The connection seems to be lost. Check it, then try again.
page-failed-retry = Try again
page-no-script-title = Stepwise needs JavaScript
page-no-script-off = It is turned off in this browser.
page-no-script-fix = Turn it on for this website, then reload the page.
# What the message is about, in two or three signs, written large and hardly there behind it.
page-no-script-mark = JS

# An address that leads to no screen. Its button is `screen-home`.
missing-title = This page does not exist
missing-text = Stepwise has no page at this address.
# What the message is about, as `page-no-script-mark`.
missing-mark = 404

# A level still locked, opened by its address. Its button is `screen-home`. The sentence is the
# one of a level locked on the home screen.
locked-title = This level is locked
# $level (String): the level to play, `screen-level`: `3. The long way`.
locked-text = Finish { $level } to unlock this level.

window-small-title = Stepwise needs a larger window
# $least (String): the smallest size the screen fits in (800 × 480 for the manual, 1280 × 720 for
# the others), as `window-size` writes it.
# $size (String): the size of the window, as `window-size` writes it; the interface draws it in
# bold, and it changes as the window does.
window-small-size = At least { $least } pixels. This one is { $size }.
# The family of what to do about a window too small, and only what can work:
# `window-advice-<advice>` (`adviceMessage`).
# $platform (String): `mac` on a computer of Apple, where the key that zooms is Cmd.
# The window can still grow on its screen.
window-advice-grow =
    { $platform ->
        [mac] Enlarge the window, or zoom out with Cmd+−.
       *[other] Enlarge the window, or zoom out with Ctrl+−.
    }
# The window already fills its screen, on a computer whose keyboard has the key F11.
window-advice-full-screen = Zoom out with Ctrl+−, or press F11 for full screen.
# The window already fills its screen, and no sentence can name the key of the full screen: on a
# Mac or a Chromebook, or once the page is in full screen.
window-advice-zoom =
    { $platform ->
        [mac] Zoom out with Cmd+−.
       *[other] Zoom out with Ctrl+−.
    }
# A size in pixels.
# $width (String), $height (String): written as they are, without a separator of thousands.
window-size = { $width } × { $height }
window-phone-title = Stepwise needs a computer
window-phone-text = It is made for a large window.

## The level screen and the sandbox.

# The name of the map, for a screen reader.
map-name = The map
# The name of the row of the tabs of the maps of a level, above its map, for a screen reader.
map-tabs-name = The maps
# The tab of a map of a level.
# $map (Number): the number of the map among those of the level, from 1.
map-tab = Map { $map }
# Read to a screen reader on the tab of a map that the code as it is now has passed, which its
# teal shows.
map-tab-passed = Passed with this code

## The legend of the map, in a bubble under its button, against the right end of the row above
## the map: each element of the map shown, its drawing, its name and one sentence.

# The button that opens it.
legend-button = Legend
# Read to a screen reader on the button while it carries its dot: the level has elements that the
# game shows for the first time, and its legend hasn't opened yet.
legend-button-new = New elements
legend-title = { command-legend-of-the-map }
legend-close = Close
# Beside the name of an element that the level shows first in the game, in small capitals.
legend-new = New
# The link under the elements, which opens the section The map of the manual in a tab of its own.
legend-manual = The map in the manual
# The name and the sentence of each element: `legend-element-<element>-<part>`
# (`elementMessage`), the element as a level file names it.
legend-element-floor-name = Floor
legend-element-floor-text = The robot can move on it.
legend-element-wall-name = Wall
legend-element-wall-text = The robot bumps into it.
legend-element-paint-name = Paint
legend-element-paint-text = Made by the robot’s brush, or on the map from the start.
legend-element-goal-paint-name = Paint to do
legend-element-goal-paint-text = Paint this cell in this color.
legend-element-item-name = Item
legend-element-item-text = The robot can pick it up and drop it.
legend-element-goal-item-name = Item slot
legend-element-goal-item-text = Drop an item here.
legend-element-robot-name = Robot
legend-element-robot-text = Its eyes show where it faces.
legend-element-goal-stand-name = Square
legend-element-goal-stand-text = End the program here.
legend-element-goal-missed-name = Goal not met
legend-element-goal-missed-text = Shown after a run that missed it.

## The editor of the level screen and of the sandbox.

# The name of the code in the editor, for a screen reader.
editor-name = Your code
# Read to a screen reader when the learner tries to change a locked line of the starting code,
# which the editor refuses: its padlock lights up on the screen.
editor-locked-line = Locked line: write your code above it.
# Under the pointer, on a line too long, underlined with dots: advice, not an error.
# $length (Number): the longest line that reads well, in characters.
editor-long-line = Lines of { $length } characters at most are easier to read.
# Under the pointer, under the two sentences of an error and under the advice of a long line: the link
# to its place in the manual, as under the goal.
editor-read-manual = { goal-read-manual }

## The manual.

# The label of the list of its sections, on the left, for a screen reader.
manual-sections = Sections of the manual
# A section, in the list on the left and as the title of its page: `2. Commands`.
# $number (Number): its number, from 1.
# $title (String): its title, the first line of its file in `web/manual/`.
manual-section-title = { $number }. { $title }
# A section, in the title of the tab, with the name of the manual: `2. Commands · Manual`.
# $section (String): the section, as its page titles it (`manual-section-title`).
manual-tab-title = { $section } · { screen-manual }
# The way back, at the bottom of the column of the sections, when a level opened the manual in a
# tab of its own: it closes that tab.
# $level (String): the number and the title of the level (`screen-level`).
manual-back-level = Back to { $level }
# The same, when the sandbox opened it.
manual-back-sandbox = Back to the sandbox
# The same, to the home screen, named as the menu `Level › All levels`.
manual-back-home = Back to All levels
# The button in the corner of an example, which plays it on its map, under the pointer and for a
# screen reader.
manual-example-play = Run the example
# The same button while the example plays: it stops it and puts its map back at its start.
manual-example-stop = Stop and put the map back
# The field of the search, at the top of the column of the sections and of the drawer: its name for
# a screen reader and, in the drawer, its text while it is empty, which says what the drawer is.
manual-search = Search the manual
# Its text while it is empty on the page of the manual, in the width of the column: the name of the
# field, or its first word alone in a language longer than English.
manual-search-placeholder = Search the manual
# The cross at the end of the field, which empties it, as Escape does.
manual-search-clear = Clear the search
# The cross of the drawer of the manual on the level screen, which closes it, as Escape does.
manual-drawer-close = Close
# At the end of a section in the drawer, above the title of the next one, which it leads to.
manual-next-section = Next section
# The list of the results, for a screen reader.
manual-search-results = Results of the search
# The number of the results, above them.
# $count (Number): their number.
manual-search-count =
    { $count ->
        [one] { $count } result
       *[other] { $count } results
    }
# The place of a section found, above it: the manual itself.
manual-search-place-manual = { screen-manual }
# Above what is found in the texts of the manual, after the names of its sections, of their parts and
# of their entries. A screen reader also says it before the place of each group: `2. Commands › Move`.
manual-search-in-explanations = In the explanations
# When nothing holds the letters typed, beside the disappointed robot.
# $letters (String): the letters typed, as the learner typed them, without the spaces around.
manual-search-empty = Nothing in the manual for “{ $letters }”.
# Under it, what to try.
# $command (String): the name of a command, `forward`, never translated.
# $word (String): a word to try (`manual-search-try-word`).
manual-search-try = Try the name of a command, such as { $command }, or a word such as { $word }.
# The word to try, which finds a section of the manual.
manual-search-try-word = loop
# What a screen reader is told when nothing holds the letters typed: the two sentences above, one
# after the other.
# $letters (String): as for `manual-search-empty`.
# $command (String), $word (String): as for `manual-search-try`.
manual-search-empty-said = { manual-search-empty } { manual-search-try }

## The robot of the large screen, on the right of the text of the manual: one sentence per visit,
## drawn at random, and the next one at each click on its head. Kind winks that a whole class can
## read, without a signature. Each holds on one line: the robot only shows where the longest one
## fits, so a longer translation only shows it in a wider window.

# A saying of the Zen of Python (PEP 20), in the public domain: its usual translation.
manual-saying-explicit = Explicit is better than implicit.
manual-saying-impressive = Reading the manual? Impressive.
# The indentation of a block is four spaces (see Indentation and blocks in the manual).
manual-saying-four-spaces = Four spaces. Not three. Four.
# A saying of the Zen of Python, as `manual-saying-explicit`.
manual-saying-readability = Readability counts.
manual-saying-try-again = Try it. Then try again.
manual-saying-errors-talk = Errors talk. Listen to them.
# Named after the command of the level screen that runs one step of the program.
manual-saying-step = No shame in pressing { command-step }.
# A saying of the Zen of Python, as `manual-saying-explicit`.
manual-saying-simple = Simple is better than complex.
manual-saying-loops = Loops? I could go on forever.
manual-saying-good-name = A good name says it all.
manual-saying-walls = I never bump into walls. Almost.
# A saying of the Zen of Python, as `manual-saying-explicit`.
manual-saying-errors-silent = Errors should never pass silently.
manual-saying-one-step = One step at a time.
