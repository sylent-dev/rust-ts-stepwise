# Variables

A variable keeps a value under a name, to use it later: a number, a text, a color, `true` or `false`.

## `let`

`let` declares a variable and gives it its first value; its name then stands for that value. A name is written with lowercase letters, digits and `_`, and starts with a letter: `distance`, `paint_color`, `count_2`. Reading a name that is no variable is [an error](errors#misspelled-name), which catches the typos: `distnace`.

```stepwise
let length = 3
let paint = blue
start_painting(paint)
repeat length:
    forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

## Changing a value

`=` alone changes the value of a variable already declared. The value on the right is computed first, with the value that the variable has before: `turns = turns + 1` adds 1 to `turns`. Changing a name that no `let` declared is [an error](errors#nameerror).

```stepwise
let turns = 0
repeat 3:
    turn_right()
    turns = turns + 1
    print("Turns:", turns)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [2, 1], facing = "north" }
```

## Computing

The numbers are whole numbers, without decimals: `0`, `42`, `-7`. They compute with:

- `+`, which adds: `7 + 2` is `9`;
- `-`, which subtracts: `7 - 2` is `5`;
- `*`, which multiplies: `7 * 2` is `14`;
- `/`, which divides, without the decimals: `7 / 2` is `3`;
- `%`, which gives the remainder of that division: `7 % 2` is `1`.

`*`, `/` and `%` come before `+` and `-`, and parentheses group: `(1 + 2) * 3` is `9`. Dividing by zero stops the program with [an error](errors#division-by-zero).

```stepwise
let cells = 7
print(cells + 2, cells - 2, cells * 2)
print(cells / 2, cells % 2)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [2, 1], facing = "east" }
```

A text is written between double quotes, on one line: `"Hello"`. `+` joins two texts. A text and a number are never added: [`print()`](commands#print) takes several values instead, `print("Turns:", turns)`.

```stepwise
let name = "robot"
print("Hello, " + name)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [2, 1], facing = "east" }
```

## Where a variable exists

A variable exists from its `let` to the end of the block where it is declared. Here, `step` is declared in the block of `repeat`, again each time the block runs, and is gone after it; `total`, declared above the loop, still exists after it. A name is declared once where it exists: `=` alone changes its value.

```stepwise
let total = 0
repeat 3:
    let step = 2
    forward()
    total = total + step
print("Total:", total)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

A [function](functions#parameters) sees only its parameters and its own variables, never those of the main program.
