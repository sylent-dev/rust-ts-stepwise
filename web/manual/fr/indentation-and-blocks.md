# Indentation et blocs

Une ligne qui se termine par `:` ouvre un bloc : les lignes en dessous, indentées de quatre espaces de plus, font partie du bloc.

## Le deux-points {#the-colon}

[`repeat`](loops#repeat), [`while`](loops#while), [`if`](conditions#if), [`else`](conditions#else) et [`function`](functions#function) ouvrent un bloc : leur ligne se termine par `:`, et les lignes en dessous, indentées de quatre espaces de plus, forment leur bloc. Ici, `forward()` est dans le bloc du `repeat`, qui l’exécute deux fois ; `turn_left()` n’y est pas, et s’exécute une fois, après le bloc.

```stepwise
repeat 2:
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

Un bloc contient au moins une ligne, et un commentaire ne compte pas. Rien ne suit le `:` sur sa ligne, sauf un commentaire : le bloc continue sur les lignes en dessous.

## Quatre espaces {#four-spaces}

Chaque ligne d’un bloc est indentée d’exactement quatre espaces de plus que la ligne qui l’ouvre. Dans l’éditeur, **Tab** les écrit. [Une tabulation](errors#tab) collée depuis un autre document, ou [un autre nombre d’espaces](errors#wrong-indentation), est une erreur.

Le bloc se termine à la première ligne qui revient à l’indentation de la ligne qui l’ouvre. Voici les lignes de l’exemple précédent, avec `turn_left()` indenté : il est maintenant dans le bloc, et le robot tourne deux fois.

```stepwise
repeat 2:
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

## Des blocs dans des blocs {#blocks-in-blocks}

Un bloc peut contenir un autre bloc : ses lignes sont indentées de quatre espaces de plus encore. Ici, le `repeat` intérieur fait tourner le robot d’un tour complet, et le `repeat` extérieur l’exécute deux fois, à chaque fois après deux cases.

```stepwise
repeat 2:
    forward()
    forward()
    repeat 4:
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
