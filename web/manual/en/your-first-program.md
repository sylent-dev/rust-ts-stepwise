# Your first program

A program is a list of instructions for the robot. Write it in the editor, then press **Run**: the robot follows it on the map.

## One instruction per line

Each line holds one instruction. Here, `forward()` moves the robot one cell forward, and `turn_right()` turns it a quarter turn to its right, on its cell. Both are [commands](commands): the next section lists them all.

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

A line that starts with `#` is a comment: the robot skips it. A comment is a note for the people who read the program, starting with you.

```stepwise
# Go to the end of the row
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

In the editor, **Tab** indents a line. To leave the editor with the keyboard, press **Esc**, then, within 2 seconds, **Tab** to go on to the rest of the screen, or **Shift+Tab** to go back to the header.

**F1** looks up the word under the cursor, such as `forward()`, `repeat` or a color, in this manual, which opens beside the editor. Press **F1** again to close it. On a name of your program, **F1** takes the cursor to where you defined or declared that name: the definition of a function, the `let` of a variable or a parameter in its function. With the mouse, hold **Ctrl** and click the word, or **Cmd** on a Mac: the word under the mouse is underlined when it leads somewhere.
