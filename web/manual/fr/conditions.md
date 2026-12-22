# Conditions

Une condition est `true` ou `false`. Elle décide si un bloc s’exécute : `if` l’exécute une fois, [`while`](loops#while) tant que la condition est `true`.

## `if`

`if` exécute son bloc quand sa condition est `true`, et le saute quand elle est `false`. Ici, la case devant le robot est libre, donc le robot avance ; une fois qu’il a tourné, un mur est devant lui, la condition est `false` et le bloc est sauté.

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

`else:` suit le bloc d’un `if`, à l’indentation du `if`, et n’a pas de condition. Son bloc s’exécute quand la condition du `if` est `false` : l’un des deux blocs s’exécute, jamais les deux. Ici, à chaque case, le programme affiche dans la console ce qui se trouve à la gauche du robot.

```stepwise
repeat 4:
    forward()
    if left_is_clear():
        print("ouvert")
    else:
        print("mur")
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

`else if` donne une autre condition, testée seulement quand les conditions au-dessus d’elle sont `false`. Un `if` peut en avoir autant qu’il faut, puis un `else` au plus, qui vient en dernier. Le bloc de la première condition `true` s’exécute, et les autres sont sautés ; quand aucune n’est `true`, le bloc du `else` s’exécute. Ici, le robot regarde d’abord à sa gauche, puis à sa droite.

```stepwise
repeat 4:
    forward()
    if left_is_clear():
        print("ouvert à gauche")
    else if right_is_clear():
        print("ouvert à droite")
    else:
        print("fermé")
```

```map
terrain = '''
..###
.....
...#.
'''
robot = { at = [0, 1], facing = "east" }
```

## `true` et `false` {#true-and-false}

Une valeur `true` ou `false` est un booléen. Les [capteurs](commands#sense) du robot et les [comparaisons](#comparisons) donnent un booléen, et une condition n’accepte rien d’autre : `if 3:` est [une erreur](errors#condition-not-boolean). `true` et `false` s’écrivent aussi tels quels : `while true:` exécute son bloc jusqu’à ce qu’un [`break`](loops#break) quitte la boucle.

## Comparaisons {#comparisons}

Une comparaison donne `true` ou `false` :

- `a == b` est `true` quand `a` et `b` sont égaux, et `a != b` quand ils ne le sont pas. `==` et `!=` comparent deux valeurs du même type : deux nombres, deux textes, deux couleurs ou deux booléens.
- `a < b`, `a <= b`, `a > b` et `a >= b` sont `true` quand `a` est inférieur à `b`, inférieur ou égal à `b`, supérieur à `b`, supérieur ou égal à `b`. Ils comparent deux nombres entiers.

`=` donne une valeur à une variable, et `==` compare deux valeurs : `if distance = 3:` est [une erreur](errors#single-equals). Une comparaison ne compare que deux valeurs : `1 < distance < 5` est [une erreur](errors#syntaxerror), et deux comparaisons se relient par `and`.

Ici, le robot compte les cases où il entre, et peint à partir de la troisième.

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

Ils construisent une condition à partir d’autres conditions :

- `a and b` est `true` quand `a` et `b` sont tous les deux `true`.
- `a or b` est `true` quand au moins l’un des deux est `true`.
- `not a` est `true` quand `a` est `false`.

Leurs tables de vérité donnent le résultat pour chaque valeur de `a` et de `b` :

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

Ils se lisent de gauche à droite, et s’arrêtent dès que le résultat est connu. Les comparaisons sont calculées d’abord, puis `not` : `not distance == 3` vaut `not (distance == 3)`. Les parenthèses regroupent des conditions comme elles regroupent des nombres : `(a or b) and c`.

Ici, le robot avance tant que la case devant lui n’est ni rouge ni bleue.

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
