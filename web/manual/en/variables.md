# Variables

A variable keeps a value under a name, so that the program can use it later: a number, a text, a color or a boolean, `true` or `false`.

## `let`

`let` declares a variable and gives it its first value; its name then stands for that value. A name is written with lowercase letters from a to z, digits and `_`, and starts with a letter: `distance`, `paint_color`, `count_2`. Reading a name that is not a variable is [an error](errors#misspelled-name), which catches typos: `distnace`.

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

`=` alone changes the value of a variable already declared. The value on the right is computed first, from the value that the variable has before the change: `turns = turns + 1` adds 1 to `turns`. Changing a name that no `let` declared is [an error](errors#nameerror).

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

Numbers in Stepwise are whole numbers, without decimals: `0`, `42`, `-7`. Five signs compute with them:

- `+`, which adds: `7 + 2` is `9`;
- `-`, which subtracts: `7 - 2` is `5`;
- `*`, which multiplies: `7 * 2` is `14`;
- `/`, which divides and rounds down: `7 / 2` is `3`;
- `%`, which gives the remainder of that division: `7 % 2` is `1`.

`*`, `/` and `%` are computed before `+` and `-`: `1 + 2 * 3` is `7`. Parentheses group what is computed first: `(1 + 2) * 3` is `9`. Dividing by zero stops the program with [an error](errors#division-by-zero).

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

A text is written between double quotes, on one line: `"Hello"`. `+` joins two texts, and a text joined to a number is [an error](errors#text-plus-number): [`print()`](commands#print) takes several values instead, `print("Turns:", turns)`.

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

A variable exists from its `let` to the end of the block where it is declared. Here, `points` is declared in the block of `repeat`, again each time the block runs, and no longer exists after the loop; `total`, declared above the loop, still exists after it. `let` declares a variable once where it exists, then `=` alone changes its value.

```stepwise
let total = 0
repeat 3:
    let points = 2
    forward()
    total = total + points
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
