# Indentation and blocks

A line that ends with `:` opens a block: the lines under it, indented by four more spaces, belong to the block.

## The colon

[`repeat`](loops#repeat), [`while`](loops#while), [`if`](conditions#if), [`else`](conditions#else) and [`function`](functions#function) open a block: their line ends with `:`, and the lines under it, indented by four more spaces, are their block. Here, `forward()` is in the block of `repeat`, which runs it twice; `turn_left()` is not, and runs once, after the block.

```stepwise
repeat 2:
    forward()
turn_left()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 2], facing = "east" }
```

A block holds at least one line, and a comment does not count as one. Nothing comes after the `:` on its line, except a comment: the block goes on the lines under it.

## Four spaces

Each line of a block is indented by exactly four more spaces than the line that opens it. In the editor, **Tab** writes them. [A tab character](errors#tab) pasted from another document, or [another number of spaces](errors#wrong-indentation), is an error.

The block ends at the first line back at the indentation of the line that opens it. These are the lines of the example above, with `turn_left()` indented: it is now in the block, and the robot turns twice.

```stepwise
repeat 2:
    forward()
    turn_left()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 2], facing = "east" }
```

## Blocks in blocks

A block can hold another block: its lines are indented by four more spaces again. Here, the inner `repeat` turns the robot a whole turn, and the outer one runs it twice, each time after two cells.

```stepwise
repeat 2:
    forward()
    forward()
    repeat 4:
        turn_right()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```
