# Erreurs

Un message d’erreur dit ce qui ne va pas dans le programme, et à quelle ligne. Stepwise trouve certaines erreurs avant l’exécution du programme, et les autres pendant.

## Lire une erreur {#reading-an-error}

Une erreur commence par sa famille, comme Python nomme ses erreurs : `NameError`, un nom qui n’existe pas. Puis deux phrases : en gras, ce qui s’est passé dans ce programme ; en dessous, la règle de Stepwise, vraie pour tout programme. `Ln 2` est la ligne de l’erreur : dans un niveau, un clic sur l’erreur dans la console y place le curseur.

Avant l’exécution du programme, les vérifications soulignent chaque erreur d’un trait ondulé, et **Exécuter** ne lance rien tant qu’il en reste une. Ici, `forward` a perdu une lettre.

```stepwise error
forward()
foward()
```

Pendant l’exécution du programme, une erreur l’arrête : sa ligne est marquée en rouge, et la carte reste telle qu’elle était à ce moment. Ici, au quatrième `forward()`, le robot se cogne contre le mur.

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

## Les familles {#the-families}

Chaque famille a sa partie plus bas, avec ses erreurs courantes.

| Famille                                 | Trouvée                      | Ses erreurs courantes                                                                                                                                                                                                                                                                  |
| :-------------------------------------- | :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`SyntaxError`](#syntaxerror)           | Avant l’exécution            | [Un `:` manquant](#missing-colon)<br>[`=` là où `==` compare](#single-equals)<br>[`else` sans son `if`](#else-without-if)<br>[Une `(` non fermée](#unclosed-parenthesis)<br>[Un mot d’un autre langage](#another-language)                                                             |
| [`IndentationError`](#indentationerror) | Avant l’exécution            | [Un mauvais nombre d’espaces](#wrong-indentation)<br>[Une tabulation](#tab)<br>[Un bloc laissé vide](#empty-block)                                                                                                                                                                     |
| [`NameError`](#nameerror)               | Avant l’exécution            | [Un nom mal écrit](#misspelled-name)<br>[Une variable utilisée avant son `let`](#used-before-let)<br>[Une variable utilisée après son bloc](#used-after-block)<br>[Un appel au-dessus de sa définition](#call-above-function)<br>[Un nom qui n’est pas en snake_case](#not-snake-case) |
| [`TypeError`](#typeerror)               | Avant ou pendant l’exécution | [Un texte et un nombre bout à bout](#text-plus-number)<br>[Une condition qui n’est pas un booléen](#condition-not-boolean)<br>[Un mauvais nombre de valeurs](#wrong-number-of-values)<br>[Une fonction sans ses parenthèses](#missing-parentheses)                                     |
| [`ValueError`](#valueerror)             | Avant ou pendant l’exécution | [Diviser par zéro](#division-by-zero)                                                                                                                                                                                                                                                  |
| [`RecursionError`](#recursionerror)     | Pendant l’exécution          | [Une fonction qui s’appelle elle-même sans fin](#endless-recursion)                                                                                                                                                                                                                    |
| [`RobotError`](#roboterror)             | Pendant l’exécution          | [Un mur devant le robot](#wall-in-the-way)<br>[Rien à ramasser](#nothing-to-pick-up)<br>[Un objet déjà porté](#already-carrying)                                                                                                                                                       |

## `SyntaxError`

Trouvée avant l’exécution. La façon dont le programme est écrit : un signe qui manque ou qui n’est pas à sa place, un mot qui n’est pas un mot de Stepwise, une comparaison qui en suit une autre (`1 < distance < 5`), un `break` hors d’une boucle.

### Un `:` manquant {#missing-colon}

Une ligne qui ouvre un bloc, avec `if`, `else`, `while`, `repeat` ou `function`, finit par `:`. Ici, la ligne du `repeat` n’en a pas.

```stepwise error
repeat 3
    forward()
```

Le `:` va à la fin de la ligne qui ouvre le bloc : `repeat 3:`.

### `=` là où `==` compare {#single-equals}

`=` donne une valeur à une variable, et `==` compare deux valeurs. Ici, la condition du `if` contient un `=`.

```stepwise error
let quarts = 0
if quarts = 3:
    turn_left()
```

Une condition compare avec `==` : `if quarts == 3:`.

### `else` sans son `if` {#else-without-if}

Un `else` vient juste après le bloc de son `if`, à la même indentation. Ici, `turn_left()`, revenu à l’indentation du `if`, est en dehors de son bloc : le `else` en dessous ne suit aucun `if`.

```stepwise error
if front_is_clear():
    forward()
turn_left()
else:
    turn_right()
```

Rien ne s’intercale entre le bloc du `if` et son `else` : `turn_left()` va dans l’un des deux blocs, ou après le bloc du `else`.

### Une `(` non fermée {#unclosed-parenthesis}

Chaque `(` est fermée par une `)` sur la même ligne. Ici, l’appel à `start_painting()` a perdu sa `)`.

```stepwise error
start_painting(red
forward()
```

La `)` ferme l’appel, sur sa ligne : `start_painting(red)`.

### Un mot d’un autre langage {#another-language}

Stepwise ressemble à Python, mais quelques mots et signes de Python et d’autres langages ne sont pas ceux de Stepwise : `elif`, `def`, `for`, `var`, `null`, `&&` et d’autres. La deuxième phrase de l’erreur donne la façon de faire de Stepwise. Ici, `elif`.

```stepwise error
if front_is_clear():
    forward()
elif left_is_clear():
    turn_left()
```

Stepwise écrit [`else if`](conditions#else-if) : `else if left_is_clear():`.

## `IndentationError`

Trouvée avant l’exécution. Les espaces au début d’une ligne, qui la placent dans un bloc : [Indentation et blocs](indentation-and-blocks) montre comment s’écrit un bloc.

### Un mauvais nombre d’espaces {#wrong-indentation}

Chaque ligne d’un bloc est indentée d’exactement quatre espaces de plus que la ligne qui l’ouvre. Ici, de trois.

```stepwise error
repeat 2:
   forward()
```

La ligne prend quatre espaces, que **Tab** écrit dans l’éditeur.

### Une tabulation {#tab}

Stepwise indente avec des espaces seulement. Une tabulation ressemble à quelques espaces, mais c’est un seul caractère, et pas une espace ; elle vient souvent d’un autre document, par un copier-coller. Ici, la ligne de `forward()` commence par une tabulation.

```stepwise error
repeat 2:
	forward()
```

Quatre espaces prennent la place de la tabulation : **Tab** les écrit dans l’éditeur.

### Un bloc laissé vide {#empty-block}

Une ligne qui finit par `:` ouvre un bloc d’au moins une ligne, indentée en dessous. Ici, `forward()` n’est pas indenté : le bloc du `if` est vide. Un bloc qui ne contient que des commentaires est vide aussi, puisque le robot les ignore.

```stepwise error
if front_is_clear():
forward()
```

Les lignes du bloc sont indentées de quatre espaces sous la ligne qui l’ouvre.

## `NameError`

Trouvée avant l’exécution. Un nom qui n’existe pas là où il est utilisé : une faute de frappe, une variable utilisée avant son `let` ou après son bloc, une variable modifiée sans son `let`, une fonction appelée au-dessus de sa définition, un nom qui n’est pas en snake_case.

### Un nom mal écrit {#misspelled-name}

Un nom s’écrit de la même façon à chaque fois, lettre pour lettre. Ici, deux lettres de `distance` ont changé de place : aucune variable n’est nommée `distnace`.

```stepwise error
let distance = 3
repeat distnace:
    forward()
```

Le nom s’écrit comme l’écrit son `let` ou son `function` : `repeat distance:`.

### Une variable utilisée avant son `let` {#used-before-let}

Une variable existe à partir de son `let`. Ici, `print()` lit `distance` une ligne trop tôt.

```stepwise error
print(distance)
let distance = 3
```

Le `let` vient au-dessus des lignes qui utilisent la variable.

### Une variable utilisée après son bloc {#used-after-block}

Une variable déclarée dans un bloc existe jusqu’à la fin de ce bloc. Ici, `quarts` est déclaré dans le bloc du `repeat`, et `print()` le lit après.

```stepwise error
repeat 4:
    let quarts = 0
    turn_left()
    quarts = quarts + 1
print(quarts)
```

Le `let` va au-dessus du bloc, pour que la variable existe encore après lui ; dans le bloc, `=` seul modifie sa valeur. `quarts` ne part alors de `0` qu’une fois, et non de nouveau à chaque fois que la boucle s’exécute.

### Un appel au-dessus de sa définition {#call-above-function}

Une fonction se définit au-dessus des lignes qui l’appellent, dans l’ordre de lecture du programme. Ici, `peindre_rangee()` est appelé à la ligne 1, et défini à la ligne 3.

```stepwise error
peindre_rangee()

function peindre_rangee():
    start_painting(red)
    forward()
```

La définition va au-dessus du premier appel, en haut du programme.

### Un nom qui n’est pas en snake_case {#not-snake-case}

Un nom s’écrit avec des lettres minuscules de a à z sans accent, des chiffres et `_`, ses mots reliés par `_` : [snake_case](conventions#names-in-snake_case). Ici, `aParcourir` a une majuscule.

```stepwise error
let aParcourir = 3
repeat aParcourir:
    forward()
```

Les mots sont reliés par `_`, en minuscules : `a_parcourir`.

## `TypeError`

Trouvée avant l’exécution quand Stepwise la voit dans le code, pendant l’exécution sinon. Une valeur du mauvais type : un texte mis bout à bout avec un nombre, un nombre là où une condition a besoin d’un booléen, un appel avec un mauvais nombre de valeurs, le résultat d’une fonction qui ne renvoie rien.

### Un texte et un nombre bout à bout {#text-plus-number}

`+` additionne deux nombres ou met deux textes bout à bout, jamais un texte et un nombre. Ici, `"Distance :"` est un texte, et `distance` un nombre.

```stepwise error
let distance = 3
print("Distance :" + distance)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [1, 1], facing = "east" }
```

[`print()`](commands#print) prend plusieurs valeurs, séparées par `,` : `print("Distance :", distance)`.

### Une condition qui n’est pas un booléen {#condition-not-boolean}

La condition d’un `if`, d’un `else if` ou d’un `while` est un booléen, `true` ou `false` : la valeur d’une comparaison ou d’un capteur. Ici, `distance` est un nombre.

```stepwise error
let distance = 3
while distance:
    forward()
    distance = distance - 1
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

Une [comparaison](conditions#comparisons) donne la condition : `while distance > 0:`.

### Un mauvais nombre de valeurs {#wrong-number-of-values}

Un appel donne une valeur pour chaque paramètre de sa fonction. `forward()` n’en a aucun : il fait avancer le robot d’une case, à chaque fois.

```stepwise error
forward(3)
```

Trois cases demandent trois appels à `forward()`, ou un appel dans un `repeat 3:`.

### Une fonction sans ses parenthèses {#missing-parentheses}

Un appel a toujours ses parenthèses, même sans valeur. Ici, `turn_left` nomme la fonction sans l’appeler.

```stepwise error
forward()
turn_left
forward()
```

Les parenthèses l’appellent : `turn_left()`.

## `ValueError`

Trouvée avant l’exécution quand Stepwise la voit dans le code, pendant l’exécution sinon. Une valeur du bon type qui ne peut pas servir à cet endroit : une division par zéro, un `repeat` dont le nombre de fois est en dessous de zéro, un nombre trop grand.

### Diviser par zéro {#division-by-zero}

Aucun nombre ne peut être divisé par zéro. Ici, `rangees` vaut `0` quand `/` s’en sert.

```stepwise error
let rangees = 0
print(12 / rangees)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [1, 1], facing = "east" }
```

Le nombre à droite de `/` ou de `%` n’est jamais `0` : un `if` peut le tester d’abord, `if rangees != 0:`.

## `RecursionError`

Trouvée pendant l’exécution. Une fonction qui s’appelle elle-même, encore et encore : Stepwise l’arrête à 200 appels en cours, l’un dans l’autre.

### Une fonction qui s’appelle elle-même sans fin {#endless-recursion}

Une fonction peut s’appeler elle-même, pour faire un peu du travail à chaque fois. Une fonction `tourner()` dont le bloc contient `turn_left()`, puis `tourner()`, s’appelle elle-même après chaque quart de tour, sans fin : chaque appel attend que le suivant se termine, et aucun ne se termine jamais.

Une fonction qui s’appelle elle-même a besoin d’une situation où elle ne s’appelle pas. Ici, cette situation peut être `quarts` à `0` : `tourner()` prend un paramètre `quarts`, ses deux lignes passent dans le bloc d’un `if quarts > 0:` et l’appel devient `tourner(quarts - 1)`. Chaque appel a alors un quart de tour de moins à faire, et le dernier ne fait rien.

## `RobotError`

Trouvée pendant l’exécution. Une commande que la carte refuse : un mur devant le robot, aucun objet à ramasser, un objet déjà porté, rien à déposer ou un objet déjà sur la case.

### Un mur devant le robot {#wall-in-the-way}

`forward()` a besoin d’une case libre devant le robot. Ici, la boucle a déjà mené le robot jusqu’au mur : au `forward()` après la boucle, le robot s’y cogne.

```stepwise error
while front_is_clear():
    forward()
forward()
```

```map
terrain = '''
.....
...#.
.....
'''
robot = { at = [0, 1], facing = "east" }
```

[`front_is_clear()`](commands#front_is_clear) dit si la case devant le robot est libre, avant qu’il avance.

### Rien à ramasser {#nothing-to-pick-up}

`pick_up()` a besoin d’un objet sur la case du robot. Ici, l’objet est une case plus loin.

```stepwise error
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
items = [[2, 1]]
```

Le robot doit se trouver sur la case de l’objet : [`item_here()`](commands#item_here) dit si un objet se trouve sur la case du robot.

### Un objet déjà porté {#already-carrying}

Le robot porte un seul objet à la fois. Ici, il ramasse le premier objet, puis essaie de ramasser le second alors que son compartiment est encore plein.

```stepwise error
pick_up()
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
items = [[0, 1], [1, 1]]
```

Avec [`drop()`](commands#drop), le robot dépose l’objet qu’il porte avant d’en ramasser un autre.
