### Les textes des niveaux en français, traduits de l’anglais, la langue de référence
### (`../en/levels.ftl`) : les mêmes messages, dans le même ordre, sous les mêmes titres de
### sections (`##`), copiés en anglais pour que les deux fichiers se lisent côte à côte. Le
### fichier anglais dit comment les messages sont nommés et comment un texte marque son code et
### les commandes de l’écran : un message n’a pas de commentaire ici, sauf pour dire pourquoi le
### français a demandé un choix que l’anglais n’explique pas. Les règles du français sont dans In
### French, sous Messages de `docs/design-system.md`, et ses mots dans la colonne *French* de
### `docs/glossary.md`. Les commentaires des codes de départ sont dans `starting-codes.toml`.
###
### Les titres des chapitres et des niveaux ont été choisis le 2026-11-29 : seule une faute de
### frappe les change.

## The chapters, in the order of the list: their title, on the band of the chapter on the home
## screen and in the header of its levels. No idea beside it: the learner meets the words of the
## language in its levels, and the path doesn't tell ahead where each comes (the owner, 2026-12-06).

chapter-first-steps-title = Salut, robot
chapter-repeat-title = Encore et encore
chapter-paint-title = De toutes les couleurs
chapter-decide-title = Regarde et décide
chapter-combine-title = Et, ou, non
chapter-loop-until-title = Jusqu’au bout
chapter-carry-title = Livraison spéciale
chapter-remember-title = Compte et retiens
chapter-calculate-title = Fais le calcul
chapter-functions-title = Une fois pour toutes
chapter-challenges-title = Relève le défi

## The levels, in the order of the list: their title, their goal and their hint, if they have one.

level-first-steps-title = Premiers pas
level-first-steps-goal = Amène le robot sur le carré, trois cases devant lui.
level-first-steps-hint = Appuie sur **{ command-run }** : où le robot s’arrête-t-il, et pourquoi là ?

level-around-the-corner-title = Au coin de la rue
level-around-the-corner-goal = Emmène le robot jusqu’au carré, en tournant aux deux coins du couloir.
level-around-the-corner-hint = Suis le couloir du doigt depuis le robot : compte les cases tout droit, puis dis de quel côté le robot tourne, à sa propre gauche ou à sa propre droite.

level-mixed-up-lines-title = Lignes en vrac
level-mixed-up-lines-goal = Remets ces lignes dans le bon ordre, pour que le robot atteigne le carré.
level-mixed-up-lines-hint = Au départ, le robot est tourné vers le bas : de quel côté de l’écran est sa gauche ? Exécute le programme et repère la ligne où il se cogne.

level-a-long-way-title = Un long chemin
level-a-long-way-goal = Amène le robot sur le carré, loin devant lui.
level-a-long-way-hint = As-tu lu l’entrée de `repeat`, dans la colonne à côté de cet indice ? Ton `repeat` ressemble-t-il exactement à son exemple, avec son deux-points et ses lignes indentées ?

level-step-by-step-title = Pas à pas
level-step-by-step-goal = Monte l’escalier jusqu’au carré.
level-step-by-step-hint = Suis une marche du doigt : quels mouvements amènent le robot sur la marche suivante, de nouveau tourné vers la droite comme au départ ? Puis observe ce qui reste après la dernière marche.

level-bug-hunt-title = Chasse aux bugs
level-bug-hunt-goal = Corrige les deux erreurs de ce programme.
level-bug-hunt-hint = La ligne où le robot se cogne n’est pas toujours la ligne à corriger : observe ce que le robot a fait avant.

level-big-waves-title = Grosses vagues
level-big-waves-goal = Traverse les vagues, puis suis le couloir jusqu’au carré.
level-big-waves-hint = Appuie sur **{ command-step }** jusqu’au bout de la première vague : quand le bloc se termine, le robot est-il au pied de la vague suivante, tourné vers la droite comme au départ ?

level-small-waves-title = Petites vagues
level-small-waves-goal = Des vagues plus petites cette fois : traverse-les jusqu’au carré.
level-small-waves-hint = Suis une vague du doigt, du robot jusqu’au pied de la suivante : en quoi est-elle différente d’une vague du niveau { level-big-waves-title } ? Puis compte les vagues sur la carte.

level-red-carpet-title = Tapis rouge
level-red-carpet-goal = Peins en rouge les quatre cases marquées, en commençant par celle du robot, puis va jusqu’au carré sans peindre aucune autre case.
level-red-carpet-hint = Observe les cases au drapeau rouge après l’exécution, puis appuie sur **{ command-step }** : après quelle case le robot doit-il lever le pinceau ?

level-sunny-square-title = Le carré d’or
level-sunny-square-goal = Peins un carré jaune de côté quatre.
level-sunny-square-hint = Le robot est déjà sur la première case d’un côté : combien de mouvements vers l’avant l’amènent à la quatrième ?

level-oops-wrong-row-title = Oups, mauvaise rangée
level-oops-wrong-row-goal = Efface la ligne rouge, puis peins-la en bleu sur la rangée du dessous.
level-oops-wrong-row-hint = Une fois le rouge effacé, appuie sur **{ command-step }** : où est le robot, et de quel côté est-il tourné, quand le pinceau se baisse ?

level-where-is-the-wall-title = Où est le mur ?
level-where-is-the-wall-goal = Va jusqu’au carré près du mur. Ce niveau a trois cartes, et le mur n’est jamais au même endroit : un seul programme doit toutes les réussir.
level-where-is-the-wall-hint = Exécute ton programme sur chaque carte : où le robot se cogne-t-il ? Regarde-t-il devant lui avant d’avancer ?

level-always-left-title = Toujours à gauche
level-always-left-goal = Suis le couloir jusqu’au carré : il tourne à gauche, jamais au même endroit.
level-always-left-hint = Appuie sur **{ command-step }** jusqu’au premier coin : que fait faire ton programme au robot quand la case devant lui n’est pas libre ?

level-on-the-red-line-title = Le fil rouge
level-on-the-red-line-goal = Une ligne rouge au sol, différente sur chaque carte, ne tourne qu’à gauche : suis-la jusqu’au carré tout au bout.
level-on-the-red-line-hint = Ton programme du niveau { level-always-left-title } suivait les murs d’un couloir, et rien ne bloque le robot ici : que peut-il regarder devant lui à la place ?

level-no-red-left-title = Décapage
level-no-red-left-goal = Suis la ligne rouge jusqu’au carré tout au bout, en l’effaçant entièrement : elle tourne maintenant des deux côtés, différente sur chaque carte.
level-no-red-left-hint = Appuie sur **{ command-step }** jusqu’à ce que le robot parte du mauvais côté : de quel côté la ligne rouge continue-t-elle, et quelle condition de ton programme regarde ce côté ?

level-blue-doors-title = Les portes bleues
level-blue-doors-goal = Peins en bleu chaque porte, et rien d’autre : une porte a un mur de chaque côté.
level-blue-doors-hint = Observe les cases au drapeau rouge après l’exécution : qu’y a-t-il de chaque côté ?

level-street-lights-title = Éclairage public
level-street-lights-goal = Peins en jaune chaque case où une rue s’ouvre à la gauche du robot ou à sa droite, et rien d’autre.
level-street-lights-hint = Observe les cases au drapeau rouge : de quel côté une rue s’ouvre-t-elle sur chacune, et ta condition y est-elle vraie ?

level-two-colors-one-path-title = Deux couleurs, un chemin
level-two-colors-one-path-goal = Une ligne jaune et bleue, différente sur chaque carte : suis-la jusqu’au carré tout au bout.
level-two-colors-one-path-hint = Appuie sur **{ command-step }** jusqu’à l’endroit où le robot quitte la ligne jaune et bleue : quelle couleur, de quel côté, tes conditions n’ont-elles pas cherchée ?

level-corner-to-corner-title = D’un coin à l’autre
level-corner-to-corner-goal = Va jusqu’au coin opposé de la pièce : elle n’a jamais la même taille.
level-corner-to-corner-hint = Où le robot s’arrête-t-il sur chaque carte, et, de là, de quel côté est le coin opposé ?

level-blue-frame-title = Le cadre bleu
level-blue-frame-goal = Peins en bleu le bord de la pièce, et rien d’autre : la pièce n’a jamais la même taille.
level-blue-frame-hint = Ton carré d’or avait des côtés de quatre cases : qu’est-ce qui termine un côté ici ?

level-wave-after-wave-title = Vague après vague
level-wave-after-wave-goal = Traverse les vagues, puis suis le couloir jusqu’au carré : un nombre de vagues différent sur chaque carte.
level-wave-after-wave-hint = Ton `repeat` du niveau { level-small-waves-title } comptait les vagues : combien y en a-t-il sur chaque carte, et que peut regarder le robot au lieu de compter ?

level-stop-at-blue-title = Stop au bleu
level-stop-at-blue-goal = Peins le couloir en jaune jusqu’à la case bleue, sans peindre dessus. Sur une carte sans case bleue, peins-le jusqu’au mur.
level-stop-at-blue-hint = Observe le robot avec **{ command-step }** quand il approche de la case bleue : regarde-t-il la case devant lui avant d’y avancer, ou après ?

level-no-red-left-again-title = Décapage, le retour
level-no-red-left-again-goal = Efface encore la ligne rouge en la suivant jusqu’au carré tout au bout : elle n’a jamais la même longueur.
level-no-red-left-again-hint = Observe le robot au bout de la ligne rouge : que lui fait faire ton programme là ?

level-to-the-top-title = Tout en haut
level-to-the-top-goal = Monte l’escalier jusqu’au carré tout en haut : un nombre de marches différent sur chaque carte.
level-to-the-top-hint = À chaque fois, le robot apprend-il que l’escalier est fini avant d’avancer, ou après ?

level-first-delivery-title = Première livraison
level-first-delivery-goal = Un objet est posé dans le couloir, jamais au même endroit : apporte-le à l’emplacement près du mur.
level-first-delivery-hint = Que peut regarder le robot, sur chaque case, pour savoir s’il est sur l’objet ?

level-which-side-title = De quel côté ?
level-which-side-goal = L’objet est posé là où s’ouvre un couloir latéral, à gauche ou à droite, jamais au même endroit : apporte-le à l’emplacement au bout de ce couloir.
level-which-side-hint = Observe les murs autour de l’objet sur chaque carte : qu’est-ce qui dit au robot de quel côté tourner ?

level-fetch-title = Va chercher !
level-fetch-goal = L’objet est posé devant, dans le couloir, jamais au même endroit : va le chercher et rapporte-le à l’emplacement près du mur, derrière le robot.
level-fetch-hint = Le robot n’a pas de demi-tour : comment peut-il se tourner vers l’emplacement derrière lui, avec les quarts de tour qu’il connaît ?

level-take-the-red-path-title = Suis le rouge
level-take-the-red-path-goal = Porte l’objet le long de la ligne rouge jusqu’à l’emplacement tout au bout : la ligne est différente sur chaque carte.
level-take-the-red-path-hint = Le robot suit déjà n’importe quelle ligne rouge avec ta boucle du niveau { level-no-red-left-again-title } : que doit-il faire avant cette boucle, et après ?

level-empty-or-full-title = Vide ou plein ?
level-empty-or-full-goal = Dépose un objet sur l’emplacement près du mur : sur une carte, le robot en porte déjà un, et sur les autres, il va en chercher un dans le couloir.
level-empty-or-full-hint = Sur la carte où le robot porte déjà un objet, quelle partie de ton programme du niveau { level-first-delivery-title } doit-il sauter ?

level-everything-in-its-place-title = Chaque chose à sa place
level-everything-in-its-place-goal = Décale chaque objet d’une case vers la droite, sur l’emplacement à côté, puis arrête-toi sur le carré au bout du couloir. Les objets sont à des endroits différents sur chaque carte.
level-everything-in-its-place-hint = Sur chaque case, comment le robot peut-il savoir s’il doit ramasser ou déposer ?

level-as-high-as-far-title = Aussi haut que loin
level-as-high-as-far-goal = Va jusqu’au mur, puis monte d’autant de cases que le robot en a parcouru, jusqu’au carré. Le mur est à une distance différente sur chaque carte.
level-as-high-as-far-hint = Jusqu’ici, tu écrivais toi-même le nombre de fois de chaque `repeat` : quel nombre le robot a-t-il retenu en arrivant au mur ?

level-tell-me-how-far-title = C’est encore loin ?
level-tell-me-how-far-goal = Va jusqu’au mur, puis affiche le nombre de cases parcourues par le robot : le mur est à une distance différente sur chaque carte.
level-tell-me-how-far-hint = Quel nombre la **{ console-name }** affiche-t-elle après l’exécution, et combien de cases le robot a-t-il parcourues sur la carte ?

level-copy-and-paste-title = Copier-coller
level-copy-and-paste-goal = Peins une ligne bleue sur la rangée du dessous, aussi longue que le couloir du dessus, à partir de la case sous l’ouverture. Le couloir a une longueur différente sur chaque carte.
level-copy-and-paste-hint = Observe les cases au drapeau rouge après l’exécution : sont-elles au début de ta ligne bleue, ou à sa fin ?

level-just-as-far-title = Autant de pas
level-just-as-far-goal = Un objet est posé dans le couloir, jamais au même endroit : apporte-le à l’emplacement, autant de cases plus loin que le robot en a parcouru pour l’atteindre.
level-just-as-far-hint = Appuie sur **{ command-step }** et observe ton compteur dans **{ variables-name }** quand le robot ramasse l’objet : est-ce bien le nombre de cases parcourues ?

level-door-number-three-title = La troisième porte
level-door-number-three-goal = Arrête-toi sur la troisième porte : elle n’est jamais au même endroit.
level-door-number-three-hint = Appuie sur **{ command-step }** et observe ton compteur dans **{ variables-name }** : augmente-t-il à chaque porte, et seulement là ?

level-off-by-one-title = Un de trop
level-off-by-one-goal = Ce programme compte les portes du couloir, puis, au bout, descend d’autant de cases que de portes comptées, jusqu’au carré. Corrige ses deux erreurs, sur chaque carte.
level-off-by-one-hint = Appuie sur **{ command-step }** jusqu’à ce que `doors` apparaisse dans **{ variables-name }** : par combien de portes le robot est-il passé à ce moment-là ?

level-bigger-and-bigger-title = De plus en plus grand
level-bigger-and-bigger-goal = Peins la spirale jaune jusqu’au mur : elle a une taille différente sur chaque carte.
level-bigger-and-bigger-hint = Quel nombre change d’un côté au suivant, et où le robot peut-il le garder ?

level-halfway-title = À mi-chemin
level-halfway-goal = Arrête-toi au milieu du couloir : il a une longueur différente sur chaque carte.
level-halfway-hint = Observe le robot au mur avec **{ command-step }** : de quel côté est-il tourné avant de revenir, et combien de cases parcourt-il ensuite ?

level-twice-as-high-title = Deux fois plus haut
level-twice-as-high-goal = Va jusqu’au mur, puis monte de deux fois plus de cases que le robot en a parcouru, jusqu’au carré. Le mur est à une distance différente sur chaque carte.
level-twice-as-high-hint = Appuie sur **{ command-step }** jusqu’au pied de la montée et observe ton compteur dans **{ variables-name }** : de combien de cases le robot doit-il encore monter ?

level-right-in-the-middle-title = En plein milieu
level-right-in-the-middle-goal = Arrête-toi au centre de la pièce : elle n’a jamais la même taille.
level-right-in-the-middle-hint = Au coin opposé, de quel côté le robot est-il tourné, et quels sont les deux nombres dans **{ variables-name }** ?

level-square-meters-title = Mètres carrés
level-square-meters-goal = Va jusqu’au coin opposé de la pièce, puis affiche son aire, le nombre de ses cases : la pièce n’a jamais la même taille.
level-square-meters-hint = Compte les cases d’un côté sur la carte, puis les mouvements du robot le long de ce côté : est-ce le même nombre ?

level-garland-title = Guirlande
level-garland-goal = Peins les points jaunes et bleus jusqu’au mur : le couloir a une longueur différente sur chaque carte.
level-garland-hint = Appuie sur **{ command-step }** et observe ton compteur dans **{ variables-name }** à chaque case : quelle couleur va avec un nombre impair, et laquelle avec un nombre pair ?

level-blue-dots-title = Points bleus
level-blue-dots-goal = Peins en bleu une case sur trois du couloir, jusqu’au mur : le couloir a une longueur différente sur chaque carte.
level-blue-dots-hint = Place un point d’arrêt sur la ligne qui peint, puis appuie sur **{ command-run }** : ton compteur est-il un multiple de 3 à chaque pause du programme sur cette ligne ?

level-red-and-yellow-dots-title = Points rouges et jaunes
level-red-and-yellow-dots-goal = Peins une case sur trois du couloir, en rouge, puis en jaune, et ainsi de suite, jusqu’au mur : le couloir a une longueur différente sur chaque carte.
level-red-and-yellow-dots-hint = Que peut compter le robot pour savoir si le prochain point est rouge ou jaune ?

level-odd-or-even-title = Pair ou impair
level-odd-or-even-goal = Au bout du couloir, monte quand le couloir a un nombre pair de cases rouges, descends quand il en a un nombre impair : ce nombre change sur chaque carte.
level-odd-or-even-hint = Appuie sur **{ command-step }** et observe ton compteur dans **{ variables-name }** : augmente-t-il sur chaque case rouge, et seulement là ?

level-the-vote-title = Le vote
level-the-vote-goal = Au bout du couloir, monte quand le couloir a plus de cases rouges que de bleues, descends quand il en a plus de bleues et reste là quand il en a autant des deux : les cases changent sur chaque carte.
level-the-vote-hint = Exécute ton programme sur la carte 3 : que fait le robot au bout du couloir, et doit-il tourner ?

level-fizz-buzz-title = Fizz buzz
level-fizz-buzz-goal = Numérote les cases du couloir, la case 1 étant celle devant le robot, et peins en jaune chaque multiple de 3, en bleu chaque multiple de 5 et en rouge chaque multiple des deux. Le couloir a une longueur différente sur chaque carte.
level-fizz-buzz-hint = Sur la quinzième case de la carte 1, lesquelles de tes conditions sont vraies, et dans quel ordre ton programme les teste-t-il ?

level-two-sunny-squares-title = Deux carrés d’or
level-two-sunny-squares-goal = Écris la fonction `square()`, pour que chaque appel peigne un carré jaune de côté quatre.
level-two-sunny-squares-hint = Observe les cases au drapeau rouge après l’exécution : que fait le pinceau pendant que le robot va d’un carré à l’autre ?

level-the-four-corners-title = Aux quatre coins
level-the-four-corners-goal = Écris la fonction `corner()`, pour que chaque appel peigne un carré bleu de côté deux dans son coin de la pièce. La pièce n’a jamais la même taille.
level-the-four-corners-hint = Appuie sur **{ command-step }** jusqu’au bout du premier appel à `corner()` : le robot finit-il là où il a commencé, tourné du même côté ?

level-over-the-hill-title = Par-dessus la colline
level-over-the-hill-goal = Écris les fonctions `step_up()` et `step_down()`, pour que `step_up()` monte une marche de la colline, et que `step_down()` en descende une.
level-over-the-hill-hint = Quels mouvements montent une marche, et lesquels tournent dans l’autre sens pour en descendre une ?

level-delivery-day-title = La tournée
level-delivery-day-goal = Écris la fonction `deliver()`, pour que chaque appel apporte l’objet de la case du robot à l’emplacement, en haut de son couloir latéral. Les objets changent sur chaque carte.
level-delivery-day-hint = Place un point d’arrêt sur `deliver()`, appuie sur **{ command-run }**, puis sur **{ command-step }** jusqu’au bout de l’appel : où est le robot, et de quel côté est-il tourné, quand il revient dans le couloir ?

level-parameterized-upgrade-title = Amélioration paramétrée
level-parameterized-upgrade-goal = Écris la fonction `walk(distance)`, pour que `walk(3)` fasse avancer le robot de trois cases, `walk(4)` de quatre, et ainsi de suite.
level-parameterized-upgrade-hint = Dans la fonction, `distance` contient la valeur de chaque appel : quel mot que tu connais déjà exécute des lignes autant de fois ?

level-small-medium-large-title = Petit, moyen, grand
level-small-medium-large-goal = Écris la fonction `square(side)`, pour que chaque appel peigne un carré jaune de côté `side`.
level-small-medium-large-hint = Observe les cases au drapeau rouge après l’exécution : combien de mouvements le robot fait-il le long d’un côté de `side` cases, en partant de sa première case ?

level-the-flag-title = Le drapeau
level-the-flag-goal = Écris la fonction `stripe(color, length)`, pour que chaque appel peigne une bande de la couleur et de la longueur données.
level-the-flag-hint = Appuie sur **{ command-step }** jusqu’au bout de l’appel à `stripe(red, 7)` : où est le robot à ce moment-là, et où `stripe(yellow, 5)` l’attend-il ?

level-is-it-a-door-title = C’est une porte ?
level-is-it-a-door-goal = Écris le capteur `is_door()`, qui dit si le robot est sur une porte.
level-is-it-a-door-hint = Comment ton programme du niveau { level-blue-doors-title } savait-il que le robot était sur une porte ?

level-is-it-even-title = C’est pair ?
level-is-it-even-goal = Écris la fonction `is_even(number)`, qui dit si son nombre est pair.
level-is-it-even-hint = Comment ton programme du niveau { level-garland-title } savait-il si son compteur était pair ?

level-measuring-tape-title = Le mètre ruban
level-measuring-tape-goal = Écris la fonction `walk_to_wall()`, qui emmène le robot jusqu’au mur et renvoie le nombre de cases parcourues.
level-measuring-tape-hint = Appuie sur **{ command-step }** jusque dans `walk_to_wall()` et observe **{ variables-name }** : quel compteur la fonction garde-t-elle, et le renvoie-t-elle quand elle se termine ?

level-the-lost-count-title = Le compte perdu
level-the-lost-count-goal = Ce programme compte les portes du couloir avec une fonction, puis, au bout, descend d’autant de cases que de portes comptées, jusqu’au carré. Corrige ses deux erreurs, sur chaque carte.
level-the-lost-count-hint = Place un point d’arrêt dans `count_doors()`, appuie sur **{ command-run }**, puis clique sur **{ -main-program }** sous **{ variables-calls }** dans **{ variables-name }** : quel `doors` augmente ?

level-your-own-flag-title = Ton propre drapeau
level-your-own-flag-goal = Peins le drapeau de trois bandes : elles ont des longueurs différentes sur chaque carte. Écris ta propre fonction pour cela.
level-your-own-flag-hint = Qu’est-ce qui reste pareil d’une bande à la suivante, et qu’est-ce qui change ?

level-where-am-i-title = Où suis-je ?
level-where-am-i-goal = Arrête-toi au centre de la pièce, qui n’a jamais la même taille, puis affiche les coordonnées du robot, `x y`, à partir de `0 0` dans son coin de départ. Écris ta propre fonction pour cela.
level-where-am-i-hint = Observe la **{ console-name }** après l’exécution : quels deux nombres ton programme a-t-il affichés, et où est le robot sur la carte ?

## The levels of Challenges: their title and their goal, without a hint, the basics known, the
## learner working alone there, and a goal that gives no way either (see Levels and progression
## in specs.md).

level-follow-the-signs-title = Jeu de piste
level-follow-the-signs-goal = Des panneaux sont peints au sol, différents sur chaque carte. Quand la case devant le robot a un panneau, le jaune le fait tourner à sa gauche, le bleu à sa droite et le rouge l’arrête. Suis-les jusqu’au rouge.

level-the-longer-side-title = Le côté le plus long
level-the-longer-side-goal = Va au bout du couloir, du côté où il est le plus long. S’il est aussi long des deux côtés, reviens sur la case de départ du robot et peins-la en rouge. Le robot est à un endroit différent sur chaque carte.

level-cinnamon-roll-title = Pain aux raisins
level-cinnamon-roll-goal = Peins la spirale jaune serrée jusqu’au mur : elle a une taille différente sur chaque carte.

level-keep-the-rhythm-title = Garde le rythme
level-keep-the-rhythm-goal = Longe les murs de la pièce jusqu’à revenir au coin de départ du robot, et peins en bleu une case sur trois : la pièce n’a jamais la même taille.

level-dashed-line-title = Pointillés
level-dashed-line-goal = Peins une ligne bleue en pointillés jusqu’au mur : le couloir a une longueur différente sur chaque carte.

level-new-record-title = Nouveau record !
level-new-record-goal = Va jusqu’au mur, puis affiche la longueur de la plus longue bande rouge du couloir : les bandes changent sur chaque carte.

level-moving-day-title = Le déménagement
level-moving-day-goal = Apporte tous les objets aux emplacements, un objet par emplacement. Les objets changent sur chaque carte.

level-the-snail-title = L’escargot
level-the-snail-goal = Peins toute la pièce en bleu : elle n’a jamais la même taille.

level-christmas-tree-title = Le sapin de Noël
level-christmas-tree-goal = Peins le sapin de Noël : des branches bleues au bout rouge, et une étoile jaune au sommet. Le sapin est aussi large que la pièce, et n’a jamais la même taille.

level-escape-the-maze-title = Le labyrinthe
level-escape-the-maze-goal = Arrête-toi devant la case rouge du labyrinthe : il n’est jamais le même.
