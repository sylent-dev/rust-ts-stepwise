# Conditions

A condition is `true` or `false`. It decides whether a block runs: `if` runs it once, [`while`](loops#while) as long as the condition is `true`.

## `if`

`if` runs its block when its condition is `true`, and skips it when it is `false`. Here, the cell in front of the robot is free, so the robot goes forward; once it has turned, a wall is in front of it, the condition is `false` and the block is skipped.

```stepwise
if front_is_clear():
    forward()
turn_right()
if front_is_clear():
    forward()
```

```map
terrain = '''
.....
.....
..#..
'''
robot = { at = [1, 1], facing = "east" }
```

## `else`

`else:` follows the block of an `if`, at the indentation of the `if`, and has no condition. Its block runs when the condition of the `if` is `false`: one of the two blocks runs, never both. Here, at each cell, the program writes in the console what is on the robot’s left.

```stepwise
repeat 4:
    forward()
    if left_is_clear():
        print("open")
    else:
        print("wall")
```

```map
terrain = '''
.#.#.
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

## `else if`

`else if` gives another condition, tested only when the conditions above it are `false`. An `if` can have any number of them, then one `else` at most, which comes last. The block of the first condition that is `true` runs, and the others are skipped; when none is `true`, the block of `else` runs. Here, the robot looks to its left first, then to its right.

```stepwise
repeat 4:
    forward()
    if left_is_clear():
        print("open on the left")
    else if right_is_clear():
        print("open on the right")
    else:
        print("closed")
```

```map
terrain = '''
..###
.....
...#.
'''
robot = { at = [0, 1], facing = "east" }
```

## `true` and `false`

A value that is `true` or `false` is a boolean. The robot’s [sensors](commands#sense) and the [comparisons](#comparisons) give a boolean, and a condition takes nothing else: `if 3:` is [an error](errors#condition-not-boolean). `true` and `false` can also be written as they are: `while true:` runs its block until a [`break`](loops#break) leaves it.

## Comparisons

A comparison gives `true` or `false`:

- `a == b` is `true` when `a` and `b` are equal, and `a != b` when they are not. `==` and `!=` compare two values of the same type: two numbers, two texts, two colors or two booleans.
- `a < b`, `a <= b`, `a > b` and `a >= b` are `true` when `a` is smaller than `b`, smaller than or equal to `b`, greater than `b`, greater than or equal to `b`. They compare two whole numbers.

`=` gives a value to a variable, and `==` compares two values: `if distance = 3:` is [an error](errors#single-equals). A comparison compares two values only: `1 < distance < 5` is [an error](errors#syntaxerror), and two comparisons are joined with `and`.

Here, the robot counts the cells it moves into, and paints from the third one.

```stepwise
let distance = 0
repeat 4:
    forward()
    distance = distance + 1
    if distance > 2:
        start_painting(red)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

## `and`, `or`, `not`

They build a condition from other conditions:

- `a and b` is `true` when `a` and `b` are both `true`.
- `a or b` is `true` when at least one of them is `true`.
- `not a` is `true` when `a` is `false`.

Their truth tables give the result for every value of `a` and `b`:

| `a`     | `b`     | **`a and b`** | **`a or b`** |
| ------- | ------- | ------------- | ------------ |
| `true`  | `true`  | `true`        | `true`       |
| `true`  | `false` | `false`       | `true`       |
| `false` | `true`  | `false`       | `true`       |
| `false` | `false` | `false`       | `false`      |

| `a`     | **`not a`** |
| ------- | ----------- |
| `true`  | `false`     |
| `false` | `true`      |

They are read from left to right, and stop as soon as the result is known. The comparisons are computed first, then `not`: `not distance == 3` is `not (distance == 3)`. Parentheses group conditions as they group numbers: `(a or b) and c`.

Here, the robot goes forward as long as the cell in front of it is neither red nor blue.

```stepwise
while not front_is(red) and not front_is(blue):
    forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
paints = [{ color = "blue", path = [[3, 1]] }]
```
