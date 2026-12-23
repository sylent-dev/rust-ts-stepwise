# La carte

La carte est une grille de cases vue de dessus, où le robot se déplace. Voici tous les éléments du monde. Le bouton **Légende**, au-dessus de la carte d’un niveau, montre ceux de sa carte.

## Sol et murs {#floor-and-walls}

### Sol {#floor}

```drawing
floor
```

Le robot se déplace sur le sol, une case à la fois ; un trait plus épais toutes les cinq cases aide à les compter.

### Mur {#wall}

```drawing
wall
```

Le robot ne peut pas traverser un mur, ni passer le bord de la carte, qui compte comme un mur : un [`forward()`](commands#forward) face à un mur est [une erreur](errors#wall-in-the-way).

## Peinture {#paint}

### Peinture {#painted-cells}

```drawing
paint
```

Le [pinceau](commands#start_painting) du robot la laisse sur chaque case où il entre, en rouge, en jaune ou en bleu ; certaines cartes ont aussi de la peinture dès le départ. La [gomme](commands#start_erasing) l’efface.

### Passages peints {#painted-passages}

```drawing
painted-passages
```

Un passage peint relie deux cases quand le robot est passé de l’une à l’autre le pinceau baissé, pour que la peinture montre le trajet du robot ; la peinture qu’une carte a dès le départ a aussi ses passages. Chaque moitié d’un passage prend la couleur de sa case.

## Objets {#items}

### Objet {#item}

```drawing
item
```

Le robot le ramasse avec [`pick_up()`](commands#pick_up) et le dépose avec [`drop()`](commands#drop) ; il en porte un seul à la fois, dans son dos.

## Le robot {#the-robot}

### Robot {#robot}

```drawing
robot
```

Ses yeux montrent de quel côté il est tourné : [`forward()`](commands#forward) le fait avancer de ce côté, [`turn_left()`](commands#turn_left) et [`turn_right()`](commands#turn_right) le font tourner sur sa case.

## Objectifs {#goals}

Les cases marquées d’un objectif montrent ce que demande le niveau, avant l’exécution du programme. Une carte est réussie quand chaque objectif est atteint à la fin d’une exécution.

### Carré {#where-to-stand}

```drawing
goal-stand
```

Le robot doit terminer le programme sur cette case.

### Peinture à faire {#paint-to-do}

```drawing
goal-paint
```

Cette case doit être peinte de cette couleur à la fin.

### Emplacement d’objet {#item-slot}

```drawing
goal-item
```

Un objet doit être posé sur cette case à la fin.

### Objectif non atteint {#goal-not-met}

```drawing
goal-missed
```

Après une exécution, un petit drapeau rouge se dresse sur chaque case marquée dont le programme a manqué l’objectif, et sur chaque case peinte là où l’objectif ne demande pas de peinture.
