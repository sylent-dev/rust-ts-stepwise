# Variables

Une variable garde une valeur sous un nom, pour que le programme puisse s’en servir plus tard : un nombre, un texte, une couleur ou un booléen, `true` ou `false`.

## `let`

`let` sert à créer une variable : il la déclare et lui donne sa première valeur ; son nom vaut ensuite cette valeur. Un nom s’écrit avec des lettres minuscules de a à z sans accent, des chiffres et le tiret bas `_`, et commence par une lettre : `distance`, `couleur_pinceau`, `compteur_2`. Lire un nom qui n’est pas une variable est [une erreur](errors#misspelled-name), ce qui repère les fautes de frappe : `distnace`.

```stepwise
let longueur = 3
let couleur = blue
start_painting(couleur)
repeat longueur:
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

## Changer une valeur {#changing-a-value}

`=` seul change la valeur d’une variable déjà déclarée. La valeur à droite est calculée d’abord, avec la valeur de la variable avant le changement : `quarts = quarts + 1` ajoute 1 à `quarts`. Changer un nom qu’aucun `let` n’a déclaré est [une erreur](errors#nameerror).

```stepwise
let quarts = 0
repeat 3:
    turn_right()
    quarts = quarts + 1
    print("Quarts :", quarts)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [2, 1], facing = "north" }
```

## Calculer {#computing}

Les nombres de Stepwise sont des nombres entiers, sans virgule : `0`, `42`, `-7`. Cinq signes calculent avec eux :

- `+`, qui additionne : `7 + 2` vaut `9` ;
- `-`, qui soustrait : `7 - 2` vaut `5` ;
- `*`, qui multiplie : `7 * 2` vaut `14` ;
- `/`, qui divise et arrondit vers le bas : `7 / 2` vaut `3` ;
- `%`, qui donne le reste de cette division : `7 % 2` vaut `1`.

`*`, `/` et `%` sont calculés avant `+` et `-` : `1 + 2 * 3` vaut `7`. Les parenthèses regroupent ce qui est calculé d’abord : `(1 + 2) * 3` vaut `9`. Diviser par zéro arrête le programme sur [une erreur](errors#division-by-zero).

```stepwise
let cases = 7
print(cases + 2, cases - 2, cases * 2)
print(cases / 2, cases % 2)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [2, 1], facing = "east" }
```

Un texte s’écrit entre guillemets doubles, sur une ligne : `"Bonjour"`. `+` met deux textes bout à bout, mais pas un texte et un nombre : c’est [une erreur](errors#text-plus-number). [`print()`](commands#print) accepte plutôt plusieurs valeurs : `print("Quarts :", quarts)`.

```stepwise
let nom = "robot"
print("Bonjour, " + nom)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [2, 1], facing = "east" }
```

## Où une variable existe {#where-a-variable-exists}

Une variable existe de son `let` jusqu’à la fin du bloc où elle est déclarée. Ici, `points` est déclaré dans le bloc du `repeat`, de nouveau à chaque fois que le bloc s’exécute, et n’existe plus après la boucle ; `total`, déclaré au-dessus de la boucle, existe encore après elle. `let` déclare une variable une seule fois là où elle existe, puis `=` seul change sa valeur.

```stepwise
let total = 0
repeat 3:
    let points = 2
    forward()
    total = total + points
print("Total :", total)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

Une [fonction](functions#parameters) ne voit que ses paramètres et ses propres variables, jamais celles du programme principal.
