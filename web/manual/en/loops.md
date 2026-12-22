# Loops

A loop runs its block again and again: as many times as a count says, or as long as a condition is `true`.

## `repeat`

`repeat` runs its block as many times as its count says. The count is a whole number, 0 or more, and `repeat 0:` runs nothing. The count is computed once, before the first time, and can be a variable: `repeat distance:`. Its line is lit again before each time, to count. Here, at each of three cells, the robot turns to its left, then back.

```stepwise
repeat 3:
    forward()
    turn_left()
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

## `while`

`while` runs its block as long as its condition is `true`. Its line is lit before each time, to test the condition, and one last time, when the condition is `false`: the program then goes on after the block. When the condition is `false` at first, the block never runs. Here, the robot turns until the blue cell is in front of it, then moves onto it.

```stepwise
while not front_is(blue):
    turn_right()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [2, 1], facing = "north" }
paints = [{ color = "blue", path = [[1, 1]] }]
```

## `break`

`break` leaves the loop at once, wherever it stands in the block: the program goes on after the loop. In a loop inside another loop, it leaves the inner one only. Outside a loop, it is [an error](errors#syntaxerror).

Here, `repeat 4:` would move the robot four cells, but `break` leaves the loop on the blue cell. With `while true:`, whose condition is always `true`, `break` is the only way out of the loop.

```stepwise
repeat 4:
    forward()
    if here_is(blue):
        break
turn_left()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
paints = [{ color = "blue", path = [[2, 1]] }]
```

## A program that never ends

A loop whose condition stays `true` never ends: `while true:` without a `break`, or a `while` whose block changes nothing that its condition looks at. On a level, the robot goes on, and the number of steps in the status bar keeps going up. **Pause** stops the program where it is, so that you can look at the map and the variables; **Reset** ends it.

Here, the robot turns on its cell, and the condition of the loop looks at that cell, which never changes: the loop never ends. ■ stops it.

```stepwise endless
while not here_is(blue):
    turn_right()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [1, 1], facing = "east" }
paints = [{ color = "blue", path = [[3, 1]] }]
```
