# Commandes

Les commandes sont les fonctions que Stepwise fournit. Avec elles, le robot se déplace, peint, porte un objet et regarde autour de lui, et le programme affiche dans la console. Une commande s’écrit toujours avec ses parenthèses, même sans valeur : `forward()`.

## Mouvement {#move}

### `forward()`

Fait avancer le robot d’une case.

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

Fait tourner le robot d’un quart de tour à sa gauche, sur sa case.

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

Fait tourner le robot d’un quart de tour à sa droite, sur sa case.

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

## Peinture {#paint}

Le robot tient un pinceau et une gomme. Une fois baissé, un outil agit sur chaque case où le robot entre, jusqu’à ce qu’il le lève ; baisser l’un lève l’autre.

### `start_painting(couleur)`

Baisse le pinceau pour peindre avec la couleur : peint tout de suite la case du robot, puis chaque case où il entre, par-dessus la peinture déjà là. Un appel pendant que le pinceau est baissé change sa couleur.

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

Lève le pinceau pour arrêter de peindre : le robot continue sans laisser de peinture.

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

Baisse la gomme : efface tout de suite la peinture de la case du robot, puis de chaque case où il entre.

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

Lève la gomme pour arrêter d’effacer : le robot continue, et la peinture reste.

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

## Objets {#carry}

Le robot porte un objet à la fois, dans le compartiment de son dos.

### `pick_up()`

Ramasse l’objet posé sur la case du robot : le robot le prend avec lui.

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

Dépose l’objet que le robot porte, pour le poser sur sa case.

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

## Capteurs {#sense}

Les capteurs regardent autour du robot sans le déplacer. Chacun donne `true` ou `false`, pour un `if` ou un `while`.

### `front_is_clear()` `left_is_clear()` `right_is_clear()`

`true` quand la case de ce côté du robot est libre : le robot peut y entrer. `false` pour un mur ou le bord de la carte.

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

### `here_is(couleur)`

`true` quand la case du robot a la couleur donnée.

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

### `front_is(couleur)` `left_is(couleur)` `right_is(couleur)`

`true` quand la case de ce côté du robot a la couleur donnée, `false` pour un mur ou le bord de la carte.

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

`true` quand un objet se trouve sur la case du robot, ou sur la case devant lui pour `item_in_front()`.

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

`true` quand le robot porte un objet.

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

`true` quand le pinceau est baissé, ou la gomme pour `is_erasing()`.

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

## Affichage {#write}

### `print(valeur, …)`

Affiche ses valeurs dans la console, séparées par des espaces, sur une ligne.

```stepwise
let distance = 0
repeat 3:
    forward()
    distance = distance + 1
print("Distance :", distance)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

## Couleurs {#colors}

Les trois couleurs de la peinture.

### `red` `yellow` `blue`

Une couleur est une valeur, écrite sans guillemets. Donne-la à `start_painting()`, ou à `here_is()` et aux autres capteurs de couleur.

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
