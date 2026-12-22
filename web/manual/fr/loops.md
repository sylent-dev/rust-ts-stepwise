# Boucles

Une boucle exécute son bloc encore et encore : un nombre de fois donné, ou tant qu’une condition est `true`.

## `repeat`

`repeat` exécute son bloc le nombre de fois indiqué après lui. Ce nombre de fois est un nombre entier, 0 ou plus, et `repeat 0:` n’exécute rien. Il est calculé une seule fois, au départ, et peut être une variable : `repeat distance:`. Sa ligne s’allume de nouveau à chaque fois, avant le bloc, pour compter. Ici, sur chacune des trois cases, le robot fait un quart de tour à sa gauche, puis revient.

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

`while` exécute son bloc tant que sa condition est `true`. Sa ligne s’allume à chaque fois, avant le bloc, pour tester la condition, et une dernière fois, quand la condition est `false` : le programme continue alors après le bloc. Quand la condition est `false` dès le départ, le bloc ne s’exécute jamais. Ici, le robot tourne jusqu’à ce que la case bleue soit devant lui, puis il y entre.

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

`break` quitte tout de suite la boucle, où qu’il se trouve dans son bloc : le programme continue après la boucle. Dans une boucle à l’intérieur d’une autre, il ne quitte que la boucle intérieure. Hors d’une boucle, c’est [une erreur](errors#syntaxerror).

Ici, `repeat 4:` ferait avancer le robot de quatre cases, mais `break` quitte la boucle sur la case bleue. Avec `while true:`, dont la condition est toujours `true`, `break` est la seule façon de sortir de la boucle.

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

## Un programme sans fin {#a-program-that-never-ends}

Une boucle dont la condition reste `true` ne se termine jamais : `while true:` sans `break`, ou un `while` dont le bloc ne change rien de ce que regarde sa condition. Sur un niveau, le robot continue, et le nombre de pas de la barre d’état ne cesse de monter. **Mettre en pause** arrête le programme là où il en est, pour que tu puisses observer la carte et les variables ; **Réinitialiser** le termine.

Ici, le robot tourne sur sa case, et la condition de la boucle regarde cette case, qui ne change jamais : la boucle ne se termine jamais. ■ l’arrête.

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
