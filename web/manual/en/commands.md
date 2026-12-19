# Commands

The commands are the functions that Stepwise gives: they move the robot, paint, carry an item, look around the robot and write in the console. A command is always written with its parentheses, even without a value: `forward()`.

## Move

### `forward()`

Moves the robot one cell forward.

```stepwise
forward()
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

### `turn_left()`

Turns the robot a quarter turn to its left, on its cell.

```stepwise
turn_left()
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
robot = { at = [3, 2], facing = "east" }
```

### `turn_right()`

Turns the robot a quarter turn to its right, on its cell.

```stepwise
repeat 4:
    forward()
    turn_right()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [1, 0], facing = "east" }
```

## Paint

The robot holds a brush and an eraser. Once down, a tool works on every cell the robot moves into, until it is lifted; putting one down lifts the other.

### `start_painting(color)`

Puts the brush down with the color: paints the robot’s cell at once, then every cell it moves into, over any paint already there. Called while painting, it changes the color.

```stepwise
start_painting(blue)
forward()
forward()
start_painting(red)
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

### `stop_painting()`

Lifts the brush: the robot moves on without painting.

```stepwise
start_painting(yellow)
forward()
stop_painting()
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

### `start_erasing()`

Puts the eraser down: erases the paint on the robot’s cell at once, then on every cell it moves into.

```stepwise
forward()
start_erasing()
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
paints = [{ color = "red", path = [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1]] }]
```

### `stop_erasing()`

Lifts the eraser: the robot moves on without erasing.

```stepwise
start_erasing()
forward()
stop_erasing()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
paints = [{ color = "red", path = [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1]] }]
```

## Carry

The robot carries one item at a time, in the bay at its back.

### `pick_up()`

Picks up the item on the robot’s cell.

```stepwise
forward()
forward()
pick_up()
forward()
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

### `drop()`

Drops the item that the robot carries, on its cell.

```stepwise
pick_up()
forward()
forward()
forward()
drop()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
items = [[0, 1]]
```

## Sense

The sensors look around the robot without moving it. Each one gives `true` or `false`, for an `if` or a `while`.

### `front_is_clear()` `left_is_clear()` `right_is_clear()`

`true` when the cell on that side of the robot is free: the robot can move into it. `false` for a wall or the edge of the map.

```stepwise
while left_is_clear():
    forward()
```

```map
terrain = '''
...##
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

### `here_is(color)`

`true` when the robot’s cell has the color given.

```stepwise
while not here_is(red):
    forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
paints = [
    { color = "red", path = [[3, 0]] },
    { color = "red", path = [[3, 1]] },
    { color = "red", path = [[3, 2]] },
]
```

### `front_is(color)` `left_is(color)` `right_is(color)`

`true` when the cell on that side of the robot has the color given; `false` for a wall or the edge of the map.

```stepwise
while not front_is(blue):
    forward()
turn_left()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
paints = [{ color = "blue", path = [[4, 1]] }]
```

### `item_here()` `item_in_front()`

`true` when the robot’s cell, or the cell in front of it, has an item.

```stepwise
while not item_in_front():
    forward()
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
items = [[3, 1]]
```

### `is_carrying()`

`true` when the robot carries an item.

```stepwise
forward()
if not is_carrying():
    pick_up()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
items = [[1, 1]]
```

### `is_painting()` `is_erasing()`

`true` when the brush, or the eraser, is down.

```stepwise
start_painting(red)
forward()
if is_painting():
    stop_painting()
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

## Write

### `print(value, …)`

Writes its values in the console, separated by spaces, on one line.

```stepwise
let distance = 0
repeat 3:
    forward()
    distance = distance + 1
print("Distance:", distance)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

## Colors

The three colors of the paint.

### `red` `yellow` `blue`

A color is a value, written without quotes. Give it to `start_painting()`, or to `here_is()` and the other sensors of color.

```stepwise
start_painting(red)
forward()
start_painting(yellow)
forward()
start_painting(blue)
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
