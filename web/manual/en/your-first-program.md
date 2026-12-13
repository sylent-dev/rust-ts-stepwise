# Your first program

A program is a list of instructions for the robot. Write it in the code, then press **Run**: the robot follows it on the map.

## One instruction per line

Each line holds one instruction. Here, `forward()` moves the robot one cell forward, and `turn_right()` turns it a quarter turn to the right, on its cell. The [commands](commands) list them all.

```stepwise
forward()
forward()
turn_right()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 0], facing = "east" }
```

## From top to bottom

The robot runs the lines in their order: the first one, then the next, down to the last one. The same lines in another order lead the robot somewhere else.

```stepwise
forward()
turn_right()
forward()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 0], facing = "east" }
```

## Comments

A line that starts with `#` is a comment: the robot skips it. A comment is a note for the people who read the program, you first.

```stepwise
# Go to the end of the hall
forward()
forward()
forward()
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

## The keyboard

In the code, **Tab** indents a line. To leave the code with the keyboard, press **Escape**, then, within two seconds, **Tab** to go on to the next block, or **Shift+Tab** to go back to the header.

**F1** opens this manual beside the code, at the word under the cursor: `forward()`, `repeat`, a color. On a name of your program, it goes to where the name is declared: the definition of a function, the `let` of a variable, or a parameter in its function. With the mouse, hold **Ctrl** and click the word, or **Cmd** on a Mac: the word under the mouse is underlined when it leads somewhere.
