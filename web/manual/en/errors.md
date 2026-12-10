# Errors

An error message says what went wrong in the program, and on which line. Stepwise finds some errors before the program runs, and the others while it runs.

## Reading an error

An error starts with its family, as Python names its errors: `NameError`, a name that does not exist. Then two sentences: in bold, what happened in this program; under it, the rule of Stepwise, true of every program. `Ln 2` is the line of the error: on a level, a click on the error in the console puts the cursor there.

Before the program runs, the checks underline each error with a wave, and **Run** starts nothing while one is left. Here, `forward` lost a letter.

```stepwise error
forward()
foward()
```

While the program runs, an error stops it: its line is marked in red, and the map stays as it was at that moment. Here, the fourth `forward()` meets the wall.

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
