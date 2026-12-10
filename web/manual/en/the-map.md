# The map

The map is a grid of cells seen from above, where the robot moves. Here is every element of the world; **Legend**, above the map of a level, shows those of its map.

## Floor and walls

### Floor {#floor}

```drawing
floor
```

The robot moves on the floor, one cell at a time; a thicker line every five cells helps to count them.

### Wall {#wall}

```drawing
wall
```

The robot can't go through a wall, nor past the edge of the map, which counts as one: [`forward()`](commands#forward) toward it is [an error](errors#wall-in-the-way).

## Paint

### Paint {#painted-cells}

```drawing
paint
```

The [brush](commands#start_painting) of the robot leaves it on each cell it moves into, in red, yellow or blue; the [eraser](commands#start_erasing) takes it away.

### Painted passages {#painted-passages}

```drawing
painted-passages
```

A stroke joins two cells only where the robot crossed from one to the other with its brush down, so that it follows its path; each cell draws its half in its own color.

## Items

### Item {#item}

```drawing
item
```

The robot picks it up with [`pick_up()`](commands#pick_up) and drops it with [`drop()`](commands#drop); it carries one at a time, at its back.

## The robot

### Robot {#robot}

```drawing
robot
```

Its eyes show where it faces: [`forward()`](commands#forward) moves it that way, [`turn_left()`](commands#turn_left) and [`turn_right()`](commands#turn_right) turn it on its cell.

## Goals

The marks of a goal show what the level asks, before the program runs. A map is passed when every mark is met at the end of a run.

### Where to stand {#where-to-stand}

```drawing
goal-stand
```

The robot must end the program on this cell.

### Paint to do {#paint-to-do}

```drawing
goal-paint
```

This cell must end painted in this color.

### Item slot {#item-slot}

```drawing
goal-item
```

An item must end on this cell.

### Goal not met {#goal-not-met}

```drawing
goal-missed
```

After a run, a small red flag stands on each mark of a goal that the program missed.
