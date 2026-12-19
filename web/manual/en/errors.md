# Errors

An error message says what went wrong in the program, and on which line. Stepwise finds some errors before the program runs, and the others while it runs.

## Reading an error

An error starts with its family, as Python names its errors: `NameError`, a name that does not exist. Then two sentences: in bold, what happened in this program; under it, the rule of Stepwise, true of every program. `Ln 2` is the line of the error: on a level, a click on the error in the console puts the cursor there.

Before the program runs, the checks underline each error with a wavy line, and **Run** starts nothing while one remains. Here, `forward` lost a letter.

```stepwise error
forward()
foward()
```

While the program runs, an error stops it: its line is marked in red, and the map stays as it was at that moment. Here, at the fourth `forward()`, the robot bumps into the wall.

```stepwise error
repeat 4:
    forward()
```

```map
terrain = '''
.....
....#
.....
'''
robot = { at = [0, 1], facing = "east" }
```

## The families

Each family has its part below, with its common errors.

| Family                                  | Found                   | Its common errors                                                                                                                                                                                                                                           |
| :-------------------------------------- | :---------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`SyntaxError`](#syntaxerror)           | Before running          | [A missing `:`](#missing-colon)<br>[`=` where `==` compares](#single-equals)<br>[`else` without its `if`](#else-without-if)<br>[A `(` not closed](#unclosed-parenthesis)<br>[A word of another language](#another-language)                                 |
| [`IndentationError`](#indentationerror) | Before running          | [An indentation of the wrong size](#wrong-indentation)<br>[A tab character](#tab)<br>[A block left empty](#empty-block)                                                                                                                                     |
| [`NameError`](#nameerror)               | Before running          | [A misspelled name](#misspelled-name)<br>[A variable used before its `let`](#used-before-let)<br>[A variable used after its block](#used-after-block)<br>[A call above its definition](#call-above-function)<br>[A name not in snake_case](#not-snake-case) |
| [`TypeError`](#typeerror)               | Before or while running | [A text joined to a number](#text-plus-number)<br>[A condition that is not a boolean](#condition-not-boolean)<br>[A wrong number of values](#wrong-number-of-values)<br>[A function without its parentheses](#missing-parentheses)                          |
| [`ValueError`](#valueerror)             | Before or while running | [Dividing by zero](#division-by-zero)                                                                                                                                                                                                                       |
| [`RecursionError`](#recursionerror)     | While running           | [A function that calls itself without end](#endless-recursion)                                                                                                                                                                                              |
| [`RobotError`](#roboterror)             | While running           | [A wall in the way](#wall-in-the-way)<br>[Nothing to pick up](#nothing-to-pick-up)<br>[An item already carried](#already-carrying)                                                                                                                          |

## `SyntaxError`

Found before running. How the program is written: a sign missing or out of place, a word that is not a word of Stepwise, a comparison that follows another one (`1 < distance < 5`), a `break` outside a loop.

### A missing `:` {#missing-colon}

A line that opens a block, with `if`, `else`, `while`, `repeat` or `function`, ends with `:`. Here, the line of `repeat` has none.

```stepwise error
repeat 3
    forward()
```

The `:` goes at the end of the line that opens the block: `repeat 3:`.

### `=` where `==` compares {#single-equals}

`=` gives a value to a variable, and `==` compares two values. Here, the condition of the `if` holds a `=`.

```stepwise error
let turns = 0
if turns = 3:
    turn_left()
```

A condition compares with `==`: `if turns == 3:`.

### `else` without its `if` {#else-without-if}

An `else` comes right after the block of its `if`, at the same indentation. Here, `turn_left()`, back at the indentation of the `if`, is outside its block: the `else` under it follows no `if`.

```stepwise error
if front_is_clear():
    forward()
turn_left()
else:
    turn_right()
```

Nothing stands between the block of the `if` and its `else`: `turn_left()` goes into one of the two blocks, or after the block of the `else`.

### A `(` not closed {#unclosed-parenthesis}

Each `(` is closed by a `)` on the same line. Here, the call to `start_painting()` has lost its `)`.

```stepwise error
start_painting(red
forward()
```

The `)` closes the call, on its line: `start_painting(red)`.

### A word of another language {#another-language}

Stepwise looks like Python, but a few words and signs of Python and of other languages are not those of Stepwise: `elif`, `def`, `for`, `var`, `null`, `&&` and others. The second sentence of the error gives the Stepwise way. Here, `elif`.

```stepwise error
if front_is_clear():
    forward()
elif left_is_clear():
    turn_left()
```

Stepwise writes [`else if`](conditions#else-if): `else if left_is_clear():`.

## `IndentationError`

Found before running. The spaces at the start of a line, which place it in a block: [Indentation and blocks](indentation-and-blocks) shows how a block is written.

### An indentation of the wrong size {#wrong-indentation}

Each line of a block is indented by exactly four more spaces than the line that opens it. Here, three.

```stepwise error
repeat 2:
   forward()
```

The line takes four spaces, which **Tab** writes in the editor.

### A tab character {#tab}

Stepwise indents with spaces alone. A tab character looks like a few spaces, but it is one character, and not a space; it is often pasted from another document. Here, the line of `forward()` starts with a tab character.

```stepwise error
repeat 2:
	forward()
```

Four spaces take the place of the tab character: **Tab** writes them in the editor.

### A block left empty {#empty-block}

A line that ends with `:` opens a block of at least one line, indented under it. Here, `forward()` is not indented: the block of the `if` is empty. A block of comments alone is empty too, since the robot skips them.

```stepwise error
if front_is_clear():
forward()
```

The lines of the block are indented by four spaces under the line that opens it.

## `NameError`

Found before running. A name that does not exist where it is used: a typo, a variable used before its `let` or after its block, a variable changed without its `let`, a function called above its definition, a name that is not in snake_case.

### A misspelled name {#misspelled-name}

A name is written the same way each time, letter for letter. Here, two letters of `distance` have changed places: no variable is named `distnace`.

```stepwise error
let distance = 3
repeat distnace:
    forward()
```

The name is written as its `let` or its `function` writes it: `repeat distance:`.

### A variable used before its `let` {#used-before-let}

A variable exists from its `let` on. Here, `print()` reads `distance` one line too early.

```stepwise error
print(distance)
let distance = 3
```

The `let` comes above the lines that use the variable.

### A variable used after its block {#used-after-block}

A variable declared in a block exists until the end of that block. Here, `turns` is declared in the block of `repeat`, and `print()` reads it after.

```stepwise error
repeat 4:
    let turns = 0
    turn_left()
    turns = turns + 1
print(turns)
```

The `let` goes above the block, so that the variable still exists after it; in the block, `=` alone changes its value. `turns` then also starts at `0` once, not again each time the loop runs.

### A call above its definition {#call-above-function}

A function is defined above the lines that call it, in the reading order of the program. Here, `paint_row()` is called on line 1, and defined on line 3.

```stepwise error
paint_row()

function paint_row():
    start_painting(red)
    forward()
```

The definition goes above the first call, at the top of the program.

### A name not in snake_case {#not-snake-case}

A name is written in lowercase letters from a to z, digits and `_`, its words joined by `_`: [snake_case](conventions#names-in-snake_case). Here, `cellsToGo` has a capital letter.

```stepwise error
let cellsToGo = 3
repeat cellsToGo:
    forward()
```

The words are joined by `_`, in lowercase: `cells_to_go`.

## `TypeError`

Found before running when Stepwise sees it in the code, while running otherwise. A value of the wrong type: a text joined to a number, a number where a condition needs a boolean, a call with a wrong number of values, the result of a function that returns nothing.

### A text joined to a number {#text-plus-number}

`+` adds two numbers or joins two texts, never a text and a number. Here, `"Distance: "` is a text, and `distance` a number.

```stepwise error
let distance = 3
print("Distance: " + distance)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [1, 1], facing = "east" }
```

[`print()`](commands#print) takes several values, separated by `,`: `print("Distance:", distance)`.

### A condition that is not a boolean {#condition-not-boolean}

The condition of an `if`, an `else if` or a `while` is a boolean, `true` or `false`: the value of a comparison or of a sensor. Here, `distance` is a number.

```stepwise error
let distance = 3
while distance:
    forward()
    distance = distance - 1
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

A [comparison](conditions#comparisons) gives the condition: `while distance > 0:`.

### A wrong number of values {#wrong-number-of-values}

A call gives one value for each parameter of its function. `forward()` has none: it moves the robot one cell, each time.

```stepwise error
forward(3)
```

Three cells take three calls to `forward()`, or one call in a `repeat 3:`.

### A function without its parentheses {#missing-parentheses}

A call always has its parentheses, even without a value. Here, `turn_left` names the function without calling it.

```stepwise error
forward()
turn_left
forward()
```

The parentheses call it: `turn_left()`.

## `ValueError`

Found before running when Stepwise sees it in the code, while running otherwise. A value of the right type that cannot be used there: a division by zero, a `repeat` whose count is below zero, a number too large.

### Dividing by zero {#division-by-zero}

No number can be divided by zero. Here, `rows` is `0` when `/` uses it.

```stepwise error
let rows = 0
print(12 / rows)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [1, 1], facing = "east" }
```

The number on the right of `/` or `%` is never `0`: an `if` can test it first, `if rows != 0:`.

## `RecursionError`

Found while running. A function that calls itself, again and again: Stepwise stops it at 200 calls in progress, one inside the other.

### A function that calls itself without end {#endless-recursion}

A function can call itself, to do a little of the work each time. A function `spin()` whose block holds `turn_left()`, then `spin()`, calls itself after each quarter turn, without end: each call waits for the next one to end, and none ever does.

A function that calls itself needs a situation where it does not. Here, that situation can be `turns` at `0`: `spin()` takes a parameter `turns`, `if turns > 0:` goes around its two lines and the call becomes `spin(turns - 1)`. Each call then has one turn less to do, and the last one does nothing.

## `RobotError`

Found while running. A command that the map refuses: a wall in front of the robot, no item to pick up, an item already carried, nothing to drop or an item already on the cell.

### A wall in the way {#wall-in-the-way}

`forward()` needs a free cell in front of the robot. Here, the loop has already led the robot to the wall: at the `forward()` after the loop, the robot bumps into it.

```stepwise error
while front_is_clear():
    forward()
forward()
```

```map
terrain = '''
.....
...#.
.....
'''
robot = { at = [0, 1], facing = "east" }
```

[`front_is_clear()`](commands#front_is_clear) tells whether the cell in front of the robot is free, before it moves.

### Nothing to pick up {#nothing-to-pick-up}

`pick_up()` needs an item on the robot’s cell. Here, the item is one cell further.

```stepwise error
forward()
pick_up()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
items = [[2, 1]]
```

The robot must stand on the cell of the item: [`item_here()`](commands#item_here) tells whether the robot’s cell has one.

### An item already carried {#already-carrying}

The robot carries one item at a time. Here, it picks up the first item, then tries to pick up the second while its bay is still full.

```stepwise error
pick_up()
forward()
pick_up()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
items = [[0, 1], [1, 1]]
```

With [`drop()`](commands#drop), the robot drops the item that it carries before it picks up another one.
