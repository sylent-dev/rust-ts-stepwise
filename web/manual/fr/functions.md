# Fonctions

Une fonction donne un nom à quelques lignes : un appel à la fonction les exécute, comme ta propre commande.

## `function`

`function` sert à créer une fonction : il la définit par son nom, ses parenthèses, `:`, puis son bloc. Un appel, le nom avec ses parenthèses, exécute le bloc, puis le programme continue après l’appel. Une fonction se définit dans le programme principal, hors de tout bloc. Sa ligne ne compte jamais comme un pas : le bloc ne s’exécute que quand un appel l’exécute.

```stepwise
function faire_demi_tour():
    turn_left()
    turn_left()

forward()
faire_demi_tour()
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

## Paramètres {#parameters}

Un paramètre est un nom entre les parenthèses de la fonction. Chaque appel lui donne une valeur : `peindre_ici(red)` donne `red` à `couleur`. Une fonction peut avoir plusieurs paramètres, séparés par des virgules, et un appel donne une valeur pour chacun. Dans son bloc, un paramètre est une variable de la fonction.

```stepwise
function peindre_ici(couleur):
    start_painting(couleur)
    stop_painting()

peindre_ici(red)
forward()
peindre_ici(blue)
forward()
peindre_ici(yellow)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [1, 1], facing = "east" }
```

Une fonction ne voit que ses paramètres et ses [propres variables](variables#where-a-variable-exists), jamais celles du programme principal : elle reçoit comme valeur ce dont elle a besoin.

## `return`

`return` quitte tout de suite la fonction. `return` avec une valeur renvoie cette valeur à l’appel (on dit aussi « retourner une valeur »), qui s’en sert comme de n’importe quelle valeur : dans une condition, dans une variable, dans `print()`. Ici, `case_est_peinte()` est ton propre capteur. Quand une fonction ne renvoie aucune valeur, se servir de son résultat est [une erreur](errors#typeerror).

```stepwise
function case_est_peinte():
    return here_is(red) or here_is(yellow) or here_is(blue)

while not case_est_peinte():
    forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
paints = [{ color = "yellow", path = [[3, 1]] }]
```

## Définir avant d’appeler {#define-before-calling}

Une fonction se définit au-dessus des lignes qui l’appellent, dans l’ordre de lecture du programme : un appel au-dessus de sa définition est [une erreur](errors#call-above-function), trouvée avant l’exécution du programme. Dans le bloc d’une fonction aussi : une fonction appelle les fonctions définies au-dessus d’elle, et elle-même. Ici, `reculer()` appelle `faire_demi_tour()`, défini au-dessus de lui.

```stepwise
function faire_demi_tour():
    turn_left()
    turn_left()

function reculer():
    faire_demi_tour()
    forward()
    faire_demi_tour()

forward()
forward()
reculer()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```
