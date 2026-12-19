# Conventions

Conventions are the ways most programmers write their code, so that anyone reads it at a glance. Stepwise refuses a program that breaks two of them, and points out a long line; the others are good practice, up to you.

| Convention                                      | Checked by Stepwise | Otherwise                             |
| :---------------------------------------------- | :------------------ | :------------------------------------ |
| [Names in snake_case](#names-in-snake_case)     | Yes                 | An error, before running              |
| [Clear names](#clear-names)                     | No                  | A program harder to read              |
| [Four spaces](#four-spaces)                     | Yes                 | An error, before running              |
| [Short lines](#short-lines)                     | Yes                 | A line underlined with dots           |
| [One idea per function](#one-idea-per-function) | No                  | Functions harder to name and to reuse |
| [Comments](#comments)                           | No                  | Lines harder to understand            |

## Names in snake_case

A name is written in lowercase letters from a to z, digits and `_`, and starts with a letter; its words are joined by `_`: `cells_to_go`, `paint_side`. This way of writing is called snake_case, as its words lie along the line like a snake, and Python names its variables and its functions so too. A name that is not in snake_case is [an error](errors#not-snake-case): `cellsToGo`, with a capital letter, or `café`, with an accent.

```stepwise
let cells_to_go = 3
while cells_to_go > 0:
    forward()
    cells_to_go = cells_to_go - 1
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

## Clear names

A name says what its value or its function is for: `cells_painted` rather than `n`. A function does something, and its name says what: `paint_side()`, `turn_around()`. A sensor of your own asks a question, as the [sensors](commands#sense) of the robot do: `here_is_painted()`.

```stepwise
function here_is_painted():
    return here_is(red) or here_is(yellow) or here_is(blue)

let cells_painted = 0
repeat 4:
    forward()
    if here_is_painted():
        cells_painted = cells_painted + 1
print("Painted cells:", cells_painted)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
paints = [{ color = "red", path = [[1, 1]] }, { color = "blue", path = [[3, 1]] }]
```

## Four spaces

Each line of a block is indented by four more spaces than the line that opens it, as in Python. Python only advises it; Stepwise asks for it: [a tab](errors#tab), or [another number of spaces](errors#wrong-indentation), is an error. [Indentation and blocks](indentation-and-blocks#four-spaces) shows how a block is written.

## Short lines

A line holds 80 characters at most, so that it reads at a glance, without scrolling sideways: a thin line in the code stands after the 80th column. A longer line is no error, and the program runs; its end is underlined with dots, as advice. A long condition gets shorter as a function of its own, whose name says it: `here_is_painted()`, in [Clear names](#clear-names).

## One idea per function

A function does one thing, which its name says: `go_forward()` moves, `mark_cell()` paints. The program then reads as a list of steps, and each function serves again where it is needed: here, twice.

```stepwise
function go_forward(distance):
    repeat distance:
        forward()

function mark_cell(color):
    start_painting(color)
    stop_painting()

go_forward(2)
mark_cell(red)
go_forward(2)
mark_cell(blue)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

## Comments

A [comment](your-first-program#comments) says what the code cannot say by itself: what a few lines are for, or why they are written so. The robot skips it; the next reader, a classmate, the teacher or you a week later, reads it first.

```stepwise
# Go around the wall, above it.
turn_left()
forward()
turn_right()
forward()
forward()
# Back on the row, facing east again.
turn_right()
forward()
turn_left()
```

```map
terrain = '''
.....
.#...
.....
'''
robot = { at = [0, 1], facing = "east" }
```
