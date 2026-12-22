### Les erreurs des programmes en français, traduites de l’anglais, la langue de référence
### (`../en/errors.ftl`) : les mêmes messages, dans le même ordre, sous les mêmes titres de
### sections (`##`), copiés en anglais pour que les deux fichiers se lisent côte à côte. Le
### fichier anglais dit ce qu’une erreur peut dire et quelles valeurs chaque message prend : un
### message n’a pas de commentaire ici, sauf pour dire pourquoi le français a demandé un choix
### que l’anglais n’explique pas. Les règles du français sont dans In French, sous Messages de
### `docs/design-system.md`, et ses mots dans la colonne *French* de `docs/glossary.md`.

## The characters of the code.

error-tab-title = Cette ligne contient un caractère de tabulation.
error-tab-rule = En dehors d’un texte ou d’un commentaire, le code utilise des espaces, jamais de caractères de tabulation.

# La forme *one* du français vaut pour 0 et 1 : elle écrit le nombre, et non *1 espace*.
error-wrong-indent-title = Cette ligne est indentée de { $found ->
        [one] { $found } espace
       *[other] { $found } espaces
    }, pas de { $below } ni de { $above }.
error-wrong-indent-rule = Un bloc est indenté d’exactement quatre espaces de plus que la ligne qui l’ouvre.

error-unclosed-text-title = Ce texte n’a pas de guillemet fermant sur sa ligne.
error-unclosed-text-rule = Un texte commence et finit par '"' sur la même ligne.

error-unknown-escape-title = \{ $escape } ne veut rien dire dans un texte.
error-unknown-escape-rule = Dans un texte, \" écrit un guillemet, \\ une barre oblique inversée et \n un retour à la ligne.

error-single-quote-title = Cette ligne contient une apostrophe.
error-single-quote-rule = Un texte s’écrit entre guillemets doubles : "Hello".

error-number-too-large-title = Ce nombre est trop grand.
error-number-too-large-rule = Un nombre s’écrit jusqu’à { $limit }.

error-name-starts-with-digit-title = { $word } commence par un chiffre.
error-name-starts-with-digit-rule = Un nom commence par une lettre.

error-symbol-for-keyword-title = '{ $symbol }' n’est pas un signe de Stepwise.
error-symbol-for-keyword-rule = Stepwise écrit { $keyword } à la place de '{ $symbol }'.

error-unexpected-character-title = { $look ->
        [blank] Cette ligne contient un caractère qui ressemble à une espace, mais qui n’en est pas une.
        [hidden] Cette ligne contient un caractère qui ne se voit pas.
       *[seen] Le caractère '{ $character }' n’a pas de sens ici.
    }
error-unexpected-character-rule = En dehors d’un texte ou d’un commentaire, le code utilise des lettres, des chiffres, des espaces ordinaires et les signes de Stepwise.

## The order of the words.

error-expected-value-title = Il manque une valeur ici.
error-expected-value-rule = Une valeur est attendue après un signe comme '+', ',' ou '=', et après un mot comme if, while ou repeat.

error-trailing-comma-title = Une ',' vient après la dernière valeur.
error-trailing-comma-rule = Une ',' sépare deux valeurs, ou deux paramètres, et ne termine jamais leur liste.

error-not-after-operator-title = not vient juste après un signe.
error-not-after-operator-rule = not s’écrit au début d’une valeur, entre parenthèses, après and ou après or.

error-unexpected-token-title = Ceci n’a pas sa place après ce qui le précède.
error-unexpected-token-rule = Une ligne contient une seule instruction, et une ',' sépare deux valeurs.

error-unclosed-paren-title = Cette '(' n’est pas fermée.
error-unclosed-paren-rule = Chaque '(' est fermée par une ')' sur la même ligne.

error-unmatched-paren-title = Cette ')' ne ferme aucune '('.
error-unmatched-paren-rule = Chaque ')' ferme une '(' ouverte avant elle sur la ligne.

error-assign-in-expression-title = Ce '=' est à l’intérieur d’une valeur.
error-assign-in-expression-rule = '=' donne une valeur à une variable, et '==' compare deux valeurs.

error-chained-comparison-title = Cette comparaison en suit une autre.
error-chained-comparison-rule = Les comparaisons ne s’enchaînent pas : deux comparaisons sont reliées par and.

error-foreign-word-elif-title = elif n’est pas un mot de Stepwise.
error-foreign-word-elif-rule = Stepwise écrit else if.
error-foreign-word-def-title = def n’est pas un mot de Stepwise.
error-foreign-word-def-rule = Stepwise définit une fonction avec function.
error-foreign-word-var-title = var n’est pas un mot de Stepwise.
error-foreign-word-var-rule = Stepwise déclare une variable avec let.
error-foreign-word-const-title = const n’est pas un mot de Stepwise.
error-foreign-word-const-rule = Stepwise déclare une variable avec let.
error-foreign-word-for-title = for n’est pas un mot de Stepwise.
error-foreign-word-for-rule = Stepwise écrit ses boucles avec repeat et while.
error-foreign-word-continue-title = continue n’est pas un mot de Stepwise.
error-foreign-word-continue-rule = Une boucle de Stepwise exécute tout son bloc à chaque fois, ou le quitte avec break.
error-foreign-word-pass-title = pass n’est pas un mot de Stepwise.
error-foreign-word-pass-rule = Un bloc de Stepwise contient au moins une ligne de code.
error-foreign-word-none-title = none n’est pas un mot de Stepwise.
error-foreign-word-none-rule = Une valeur de Stepwise est un nombre, un texte, un booléen ou une couleur, jamais rien.
error-foreign-word-null-title = null n’est pas un mot de Stepwise.
error-foreign-word-null-rule = Une valeur de Stepwise est un nombre, un texte, un booléen ou une couleur, jamais rien.

error-expected-name-title = Il manque un nom après let.
error-expected-name-rule = let est suivi du nom de la variable, puis de '=' et de sa première valeur.

error-keyword-as-name-title = { $keyword } est un mot de Stepwise.
error-keyword-as-name-rule = Les mots de Stepwise sont réservés : ils ne peuvent pas servir de nom à une variable, une fonction ou un paramètre.

error-expected-equal-title = Il manque le '=' après le nom.
error-expected-equal-rule = Une variable se déclare avec sa première valeur : let, son nom, '=' et la valeur.

error-unexpected-indent-title = Cette ligne est indentée, mais aucun bloc ne s’ouvre au-dessus d’elle.
error-unexpected-indent-rule = Seules les lignes sous une ligne qui finit par ':' sont plus indentées.

error-expected-colon-title = Il manque un ':' à la fin de la ligne.
error-expected-colon-rule = Une ligne qui ouvre un bloc, avec if, else, while, repeat ou function, finit par ':'.

error-after-colon-title = Quelque chose suit le ':' sur sa ligne.
error-after-colon-rule = Le bloc d’un ':' va sur les lignes en dessous, indentées de quatre espaces de plus.

error-empty-block-title = Aucune ligne n’est indentée sous cette ligne.
error-empty-block-rule = Une ligne qui finit par ':' ouvre un bloc d’au moins une ligne, indentée de quatre espaces de plus.

error-comment-only-block-title = Ce bloc ne contient que des commentaires.
error-comment-only-block-rule = Un bloc contient au moins une ligne de code : les commentaires ne comptent pas.

error-else-without-if-title = Ce else ne suit aucun if.
error-else-without-if-rule = Un else vient juste après le bloc d’un if ou d’un else if, à l’indentation de son if.

error-else-after-else-title = Ce else suit un autre else.
error-else-after-else-rule = Le else d’un if vient en dernier, une seule fois.

error-expected-function-name-title = Il manque un nom après function.
error-expected-function-name-rule = function est suivi du nom de la fonction, puis de ses parenthèses.

error-expected-parentheses-title = Il manque les parenthèses après le nom.
error-expected-parentheses-rule = Une fonction se définit avec ses parenthèses, même quand elle n’a pas de paramètre.

error-invalid-parameter-title = Ceci ne peut pas être un paramètre.
error-invalid-parameter-rule = Les paramètres d’une fonction sont des noms séparés par ','.

# *une profondeur de*, et non *niveaux* : le niveau est celui du jeu.
error-expression-too-deep-title = Cette valeur est imbriquée trop profondément.
error-expression-too-deep-rule = Une valeur s’imbrique jusqu’à une profondeur de { $limit }, en comptant les blocs autour d’elle.

error-blocks-too-deep-title = Ce bloc est imbriqué trop profondément.
error-blocks-too-deep-rule = Les blocs s’imbriquent jusqu’à une profondeur de { $limit }.

## The names and the structure.

error-break-outside-loop-title = Ce break n’est dans aucune boucle.
error-break-outside-loop-rule = break quitte le while ou le repeat qui l’entoure, dans la même fonction.

error-return-outside-function-title = Ce return n’est dans aucune fonction.
error-return-outside-function-rule = return quitte une fonction, et s’écrit à l’intérieur de l’une d’elles.

error-nested-function-title = Cette fonction est définie à l’intérieur d’un bloc.
error-nested-function-rule = Les fonctions se définissent dans le programme principal, en dehors de tout bloc.

# *sans accent* : un élève francophone tape `côtés`, dont le é est, pour lui, une lettre entre a
# et z.
error-not-snake-case-title = { $name } n’est pas en snake_case.
error-not-snake-case-rule = Un nom s’écrit en lettres minuscules de a à z, sans accent, avec des chiffres et des tirets bas, et commence par une lettre.

error-reserved-name-title = { $word } est { $belongsTo ->
        [color] une couleur
       *[function] une commande
    } de Stepwise.
error-reserved-name-rule = Les noms des commandes et des couleurs sont réservés : ils ne peuvent pas servir de nom à une variable, une fonction ou un paramètre.

error-duplicate-parameter-title = La fonction a déjà un paramètre nommé { $name }.
error-duplicate-parameter-rule = Deux paramètres d’une fonction ne peuvent pas avoir le même nom.

error-unknown-name-title = Le nom { $name } n’existe pas.
error-unknown-name-rule = Une variable se déclare avec let avant d’être utilisée.

error-undeclared-variable-changed-title = { $name } est modifié, mais aucune variable n’a ce nom.
error-undeclared-variable-changed-rule = Une variable se déclare avec let, puis '=' seul change sa valeur.

error-variable-before-let-title = { $name } est utilisé avant son let, qui est à la ligne { NUMBER($declared, useGrouping: 0) }.
error-variable-before-let-rule = Une variable existe de son let jusqu’à la fin de son bloc.

error-variable-after-block-title = { $name } est utilisé après la fin de son bloc, qui le déclare à la ligne { NUMBER($declared, useGrouping: 0) }.
error-variable-after-block-rule = Une variable existe de son let jusqu’à la fin de son bloc.

error-main-variable-in-function-title = { $name } est une variable du programme principal, utilisée dans une fonction.
error-main-variable-in-function-rule = Une fonction ne voit que ses paramètres et ses propres variables.

error-already-declared-title = { $name } est déjà déclaré, à la ligne { NUMBER($first, useGrouping: 0) }.
error-already-declared-rule = let déclare une variable une seule fois, puis '=' seul change sa valeur.

error-duplicate-function-title = Une fonction nommée { $name } est déjà définie, à la ligne { NUMBER($first, useGrouping: 0) }.
error-duplicate-function-rule = Un nom désigne une seule chose dans tout le programme : deux fonctions ne peuvent pas le partager.

error-name-of-function-title = { $name } est le nom d’une fonction, définie à la ligne { NUMBER($defined, useGrouping: 0) }.
error-name-of-function-rule = Une variable ou un paramètre ne peut pas prendre le nom d’une fonction définie dans le programme.

error-called-before-definition-title = { $name } est appelé à la ligne { NUMBER($line, useGrouping: 0) }, mais défini à la ligne { NUMBER($defined, useGrouping: 0) }.
error-called-before-definition-rule = Une fonction se définit au-dessus des lignes qui l’appellent.

error-wrong-value-count-title = { $name } { $expected ->
        [0] ne prend aucune valeur
        [one] prend 1 valeur
       *[other] prend { $expected } valeurs
    }, pas { $given }.
error-wrong-value-count-rule = Un appel donne une valeur pour chaque paramètre de la fonction.

error-function-without-parentheses-title = { $name } est une fonction, écrite sans ses parenthèses.
error-function-without-parentheses-rule = Une fonction s’écrit toujours avec ses parenthèses.

error-variable-called-title = { $name } est une variable, appelée comme une fonction.
error-variable-called-rule = Seule une fonction peut être appelée : une variable s’écrit sans parenthèses.

# *nommée*, et non *ne s’appelle* : l’appel est celui d’une fonction.
error-unknown-function-title = Aucune fonction n’est nommée { $name }.
error-unknown-function-rule = Un appel demande une fonction : une commande, ou une fonction définie au-dessus de lui.

error-expression-alone-title = Cette ligne contient une valeur seule, qui ne fait rien.
error-expression-alone-rule = Parmi les valeurs, seul un appel peut occuper une ligne à lui seul.

## The errors while the program runs: only the values decide them, so the checks before running
## can't find them.

error-condition-not-boolean-title = Cette condition est { $found ->
        [number] un nombre
        [text] un texte
       *[color] une couleur
    }, pas un booléen.
error-condition-not-boolean-rule = La condition d’un if, d’un else if ou d’un while est un booléen : true ou false.

error-repeat-count-not-number-title = Le nombre de fois de ce repeat est { $found ->
        [text] un texte
        [boolean] un booléen
       *[color] une couleur
    }, pas un nombre.
error-repeat-count-not-number-rule = Le nombre de fois d’un repeat est un nombre entier, 0 ou plus.

error-negative-repeat-count-title = Le nombre de fois de ce repeat est { $count }, en dessous de 0.
error-negative-repeat-count-rule = Le nombre de fois d’un repeat est un nombre entier, 0 ou plus.

error-unary-operand-title = { $group ->
        [not] not se trouve devant { $found ->
            [number] un nombre
            [text] un texte
           *[color] une couleur
        }.
       *[negate] '-' se trouve devant { $found ->
            [text] un texte
            [boolean] un booléen
           *[color] une couleur
        }.
    }
error-unary-operand-rule = { $group ->
        [not] not prend un booléen : true ou false.
       *[negate] '-' devant une valeur prend un nombre.
    }

error-binary-operands-title = '{ $operator }' a { $left ->
        [number] un nombre
        [text] un texte
        [boolean] un booléen
       *[color] une couleur
    } à sa gauche et { $right ->
        [number] un nombre
        [text] un texte
        [boolean] un booléen
       *[color] une couleur
    } à sa droite.
error-binary-operands-rule = { $group ->
        [plus] '+' additionne deux nombres ou met deux textes bout à bout.
        [order] '{ $operator }' compare deux nombres.
        [equality] '{ $operator }' compare deux valeurs du même type.
        [logic] { $operator } relie deux booléens : true ou false.
       *[arithmetic] '{ $operator }' prend un nombre de chaque côté.
    }

error-logic-operand-title = Ce côté de { $operator } est { $found ->
        [number] un nombre
        [text] un texte
       *[color] une couleur
    }, pas un booléen.
error-logic-operand-rule = { $operator } relie deux booléens : true ou false.

error-division-by-zero-title = Le programme a divisé par zéro.
error-division-by-zero-rule = '/' et '%' ont besoin d’un nombre autre que 0 à leur droite.

error-overflow-title = Ce résultat ne tient pas dans un nombre.
error-overflow-rule = Un nombre reste entre { $smallest } et { $largest }.

error-text-too-long-title = Ce texte ferait plus de { $limit } caractères.
error-text-too-long-rule = Deux textes mis bout à bout avec '+' font { $limit } caractères au plus.

error-no-value-title = { $function } ne renvoie pas de valeur.
error-no-value-rule = Un appel ne sert de valeur que si sa fonction en renvoie une.

error-too-many-calls-title = { $limit } appels en cours : la limite est atteinte.
error-too-many-calls-rule = Une fonction qui s’appelle elle-même a besoin d’une situation où elle ne s’appelle pas.

error-bump-title = Le robot s’est cogné contre un mur.
error-bump-rule = forward() a besoin d’une case libre devant le robot.

error-already-carrying-title = Le robot porte déjà un objet.
error-already-carrying-rule = Le robot porte un seul objet à la fois.

error-no-item-here-title = Il n’y a rien à ramasser ici.
error-no-item-here-rule = pick_up() a besoin d’un objet sur la case du robot.

error-not-carrying-title = Le robot n’a rien à poser.
error-not-carrying-rule = drop() a besoin d’un objet porté par le robot.

error-item-already-here-title = Il y a déjà un objet ici.
error-item-already-here-rule = Une case contient un seul objet à la fois.

error-value-not-color-title = { $function } reçoit { $found ->
        [number] un nombre
        [text] un texte
       *[boolean] un booléen
    }, pas une couleur.
error-value-not-color-rule = { $function } prend une couleur : red, yellow ou blue.

error-line-too-long-title = La ligne que print affiche ferait plus de { $limit } caractères.
error-line-too-long-rule = print() affiche { $limit } caractères au plus sur une ligne, en comptant les espaces entre ses valeurs.

error-internal-title = Stepwise a arrêté le programme par erreur.
error-internal-rule = C’est une erreur de Stepwise, pas du programme.
