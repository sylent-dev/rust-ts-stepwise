# Ton premier programme

Un programme est une liste d’instructions pour le robot. Écris-le dans l’éditeur, puis appuie sur **Exécuter** : le robot le suit sur la carte.

## Une instruction par ligne {#one-instruction-per-line}

Chaque ligne contient une instruction. Ici, `forward()` fait avancer le robot d’une case, et `turn_right()` le fait tourner d’un quart de tour à sa droite, sur sa case. Ce sont deux [commandes](commands) : la section suivante les présente toutes.

```stepwise
forward()
forward()
turn_right()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 0], facing = "east" }
```

## De haut en bas {#from-top-to-bottom}

Le robot exécute les lignes dans l’ordre : la première, puis la suivante, jusqu’à la dernière. Les mêmes lignes dans un autre ordre mènent le robot ailleurs.

```stepwise
forward()
turn_right()
forward()
forward()
```

```map
terrain = '''
.....
.....
.....
'''
robot = { at = [0, 0], facing = "east" }
```

## Commentaires {#comments}

Une ligne qui commence par `#` est un commentaire : le robot l’ignore. Un commentaire est une note pour les personnes qui lisent le programme, à commencer par toi.

```stepwise
# Va tout au bout de la rangée
forward()
forward()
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

## Le clavier {#the-keyboard}

Dans l’éditeur, **Tab** indente une ligne. Pour quitter l’éditeur au clavier, appuie sur **Échap**, puis, dans les 2 secondes, sur **Tab** pour passer au reste de l’écran, ou sur **Maj+Tab** pour revenir à l’en-tête.

**F1** ouvre ce manuel à côté de l’éditeur, à l’entrée du mot sous le curseur, comme `forward()`, `repeat` ou une couleur. Appuie encore sur **F1** pour le refermer. Sur un nom de ton programme, **F1** emmène le curseur là où tu as défini ou déclaré ce nom : la définition d’une fonction, le `let` d’une variable ou un paramètre dans sa fonction. À la souris, maintiens **Ctrl** et clique sur le mot, ou **Cmd** sur un Mac : le mot sous la souris est souligné quand il mène quelque part.
