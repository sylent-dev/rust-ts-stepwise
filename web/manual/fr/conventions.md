# Conventions

Les conventions sont les façons d’écrire le code que suivent la plupart des gens qui programment, pour que n’importe qui puisse le lire d’un coup d’œil. Stepwise en vérifie trois : un nom qui n’est pas en snake_case et un bloc qui n’est pas indenté de quatre espaces de plus sont des erreurs, et une ligne longue est soulignée. Les autres sont de bonnes pratiques, à toi de voir.

| Convention                                      | Vérifiée par Stepwise | Sinon                                                  |
| :---------------------------------------------- | :-------------------- | :----------------------------------------------------- |
| [Noms en snake_case](#names-in-snake_case)      | Oui                   | Une erreur, avant l’exécution                          |
| [Noms clairs](#clear-names)                     | Non                   | Un programme plus difficile à lire                     |
| [Quatre espaces](#four-spaces)                  | Oui                   | Une erreur, avant l’exécution                          |
| [Lignes courtes](#short-lines)                  | Oui                   | Une ligne soulignée de pointillés                      |
| [Une idée par fonction](#one-idea-per-function) | Non                   | Des fonctions plus difficiles à nommer et à réutiliser |
| [Commentaires](#comments)                       | Non                   | Des lignes plus difficiles à comprendre                |

## Noms en snake_case {#names-in-snake_case}

Un nom s’écrit avec des lettres minuscules de a à z sans accent, des chiffres et le tiret bas `_`, et commence par une lettre ; ses mots sont reliés par `_` : `a_parcourir`, `peindre_cote`. Cette façon d’écrire s’appelle snake_case, de _snake_, serpent en anglais : ses mots s’étirent le long de la ligne comme un serpent. Python nomme ses variables et ses fonctions de la même façon. Un nom qui n’est pas en snake_case est [une erreur](errors#not-snake-case) : `aParcourir`, avec une majuscule, ou `côté`, avec un accent.

```stepwise
let a_parcourir = 3
while a_parcourir > 0:
    forward()
    a_parcourir = a_parcourir - 1
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

## Noms clairs {#clear-names}

Un nom dit à quoi sert sa valeur ou sa fonction : `cases_peintes` plutôt que `n`. Une fonction fait quelque chose, et son nom dit quoi : `peindre_cote()`, `faire_demi_tour()`. Le nom de ton propre capteur dit ce qu’il regarde, comme celui des [capteurs](commands#sense) du robot : `case_est_peinte()`.

```stepwise
function case_est_peinte():
    return here_is(red) or here_is(yellow) or here_is(blue)

let cases_peintes = 0
repeat 4:
    forward()
    if case_est_peinte():
        cases_peintes = cases_peintes + 1
print("Cases peintes :", cases_peintes)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
paints = [{ color = "red", path = [[1, 1]] }, { color = "blue", path = [[3, 1]] }]
```

## Quatre espaces {#four-spaces}

Chaque ligne d’un bloc est indentée de quatre espaces de plus que la ligne qui l’ouvre, comme en Python. Python se contente de le conseiller, Stepwise l’exige : [une tabulation](errors#tab), ou [un autre nombre d’espaces](errors#wrong-indentation), est une erreur. [Indentation et blocs](indentation-and-blocks#four-spaces) montre comment s’écrit un bloc.

## Lignes courtes {#short-lines}

Une ligne contient 80 caractères au plus, pour se lire d’un coup d’œil, sans faire défiler le code sur le côté : dans l’éditeur, un fin trait vertical marque cette limite. Une ligne plus longue n’est pas une erreur, et le programme s’exécute ; sa fin est soulignée de pointillés, comme un conseil. Une longue condition se raccourcit dans sa propre fonction, dont le nom dit ce qu’elle teste : `case_est_peinte()`, dans [Noms clairs](#clear-names).

## Une idée par fonction {#one-idea-per-function}

Une fonction fait une seule chose, que son nom dit : `avancer()` déplace le robot, `marquer_case()` peint. Le programme principal se lit alors comme une liste d’actions, et chaque fonction peut resservir là où il le faut : ici, chacune deux fois.

```stepwise
function avancer(distance):
    repeat distance:
        forward()

function marquer_case(couleur):
    start_painting(couleur)
    stop_painting()

avancer(2)
marquer_case(red)
avancer(2)
marquer_case(blue)
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 1], facing = "east" }
```

## Commentaires {#comments}

Un [commentaire](your-first-program#comments) dit ce que le code ne peut pas dire tout seul : à quoi servent quelques lignes, ou pourquoi elles s’écrivent ainsi. Le robot l’ignore, mais la prochaine personne qui lit le programme commence par ses commentaires : quelqu’un de ta classe, ton enseignant ou ton enseignante, ou toi une semaine plus tard.

```stepwise
# Contourne le mur, par le haut
turn_left()
forward()
turn_right()
forward()
forward()
# De retour sur la rangée, tourné vers la droite
turn_right()
forward()
turn_left()
```

```map
terrain = '''
.....
.#...
.....
'''
robot = { at = [0, 1], facing = "east" }
```
