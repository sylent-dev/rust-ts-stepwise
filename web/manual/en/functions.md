# Functions

A function gives a name to a few lines: a call of that name runs them, as a command of your own.

## `function`

`function` defines a function: its name, its parentheses, `:`, then its block, the body of the function. A call, the name with its parentheses, runs the body, then the program goes on after the call. A function is defined at the top level of the program, never inside a block. Its line is no step: the robot goes into the body only when a call does.

```stepwise
function turn_around():
    turn_left()
    turn_left()

forward()
turn_around()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [1, 1], facing = "east" }
```

## Parameters

A parameter is a name between the parentheses of the function, which each call gives a value: `paint_here(red)` gives `red` to `color`. A function can have several parameters, separated by commas, and a call gives one value for each. In the body, a parameter is a variable of the function.

```stepwise
function paint_here(color):
    start_painting(color)
    stop_painting()

paint_here(red)
forward()
paint_here(blue)
forward()
paint_here(yellow)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [1, 1], facing = "east" }
```

A function sees only its parameters and its [own variables](variables#where-a-variable-exists), never those of the main program: what it needs is given to it as a value.

## `return`

`return` leaves the function at once. `return` with a value gives that value back to the call, which uses it as any value: in a condition, in a variable, in `print()`. Here, `front_is_painted()` is a sensor of your own. A function that ends without giving back a value gives back nothing: using its result is [an error](errors#typeerror).

```stepwise
function front_is_painted():
    return front_is(red) or front_is(yellow) or front_is(blue)

while not front_is_painted():
    forward()
```

```map
terrain = '''
....
....
....
'''
robot = { at = [0, 1], facing = "east" }
paints = [{ color = "yellow", path = [[3, 1]] }]
```

## Define before calling

A function is defined above the lines that call it, in the reading order of the program: a call above its definition is [an error](errors#call-above-function), found before the program runs. In the body of a function too: a function calls the functions defined above it, and itself.

```stepwise
function turn_around():
    turn_left()
    turn_left()

function step_back():
    turn_around()
    forward()
    turn_around()

forward()
forward()
step_back()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```
