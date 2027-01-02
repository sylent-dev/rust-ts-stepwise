### Les textes de l’interface en français, traduits de l’anglais, la langue de référence
### (`../en/interface.ftl`) : les mêmes messages, dans le même ordre, sous les mêmes titres de
### sections (`##`), copiés en anglais pour que les deux fichiers se lisent côte à côte. Le fichier
### anglais dit où chaque message s’affiche et quelles valeurs il prend : un message n’a pas de
### commentaire ici, sauf pour dire pourquoi le français a demandé un choix que l’anglais
### n’explique pas. Les règles du français sont dans In French, sous Messages de
### `docs/design-system.md`, et ses mots dans la colonne *French* de `docs/glossary.md`.
###
### Les messages sans texte à traduire ne sont pas repris ici, l’anglais en tient lieu : les
### exemples de code du menu des commandes sans nom ni texte (`commands-word-*-example`), la forme
### d’un code de niveau (`home-code-example`) et les noms des langues (`language-*`), écrits chacun
### dans sa propre langue. Un exemple qui a un nom ou un texte est traduit : ses noms en français
### sans accent, ses textes et ses commentaires, les mots de Stepwise restant en anglais, comme
### dans le manuel (voir Interface language dans specs.md).

app-name = Stepwise
# Le premier du mois s’écrit « 1er », et lui seul.
app-day = { $day ->
        [1] 1er
       *[other] { $day }
    } { $month } { $year }
tab-title = { $page } · { app-name }

## The screens, as their links, their menus and their titles name them.

screen-title = Écran titre
screen-home = Tous les niveaux
screen-level = { $number }. { $title }
screen-sandbox = Bac à sable
screen-manual = Manuel
screen-other-tab = (s’ouvre dans un autre onglet du navigateur)

## The title screen: its one button, which leads to the home screen, **Play** until the learner
## has opened a level, then **Continue**.

title-play = Jouer
title-continue = Continuer
title-version = Version { $version }

## The home screen: the path of the levels, a stone for each, in the bands of their chapters, and
## on the right the level chosen, with its one button.

home-about = À propos
home-path-name = Niveaux
home-stone = { $state ->
        [done] { $level }, réussi
        [locked] { $level }, verrouillé
       *[open] { $level }, à jouer
    }
home-licence = Mon permis
home-licence-unearned = Tous les niveaux mènent ici.
home-band-number = Chapitre { $number }
home-chapter = Chapitre { $number } · { $title }
home-play = Jouer
home-locked = Verrouillé
home-code-label = Tu as un code ?
home-code-unlock = Déverrouiller
home-code-about = Un code déverrouille son niveau et tous les niveaux avant lui.
home-code-right = Bon code : il déverrouille { $level }.
home-code-open = Bon code : { $level } est un niveau déjà ouvert.
home-code-wrong = Aucun niveau n’a ce code. Vérifie ses deux mots.
# Au féminin, comme la carte.
home-map-passed = Réussie
home-map-tile-passed = Carte { $map }, réussie

## The bar of the progress, along the bottom of the header of a level and of the home screen.

progress-name = Ta progression
# Le nombre de niveaux réussis choisit la forme, en français, et non le nombre total.
progress-done = { $done ->
        [one] { $done } niveau réussi
       *[other] { $done } niveaux réussis
    } sur { $total }

## The place of a level, in the middle of its header, and its number in its circle: both open the
## bubble of its goal.

place-goal = Afficher l’objectif
place-goal-number = Niveau { $number } : afficher l’objectif

## The bubble of the goal, under the place of a level: the robot says its title, then its goal.

goal-close = Fermer
# Pas un infinitif : le bouton répond au robot, qui vient de dire l’objectif.
goal-start = C’est parti
goal-show-hint = Afficher l’indice
goal-hint = Indice
goal-read-manual = Lire le manuel
goal-new = Nouveautés

## The offer of the hint: at the end of the third try that fails, the robot offers the hint of the
## level once, under its place, and names the manual first. Its words are its links, without
## buttons.

# *Besoin d’aide ?* plutôt que *Bloqué ?*, qui s’accorderait avec l’élève (In French, dans
# docs/design-system.md).
hint-offer = Besoin d’aide ? Le { $manual } peut t’aider, ou je peux te donner un { $hint }.
hint-offer-manual = manuel
hint-offer-hint = indice
hint-offer-refuse = Non, merci

## The menus of the level screen and of the sandbox. A row that leads to a screen takes its name
## above.

menus-name = Menus
menu-level = Niveau
menu-edit = Modifier
menu-run = Exécuter
menu-help = Aide
menu-manual-tab = Manuel dans un nouvel onglet

## The commands of the level screen and of the sandbox, as a row of a menu names them, and also
## the tip of a button, the panel of the keyboard shortcuts and the column **New** of the goal of
## the level that brings the command: `command-<name>` (`commandMessage`).

command-goal = Objectif
command-previous-level = Niveau précédent
command-next-level = Niveau suivant
command-restore-starting-code = Restaurer le code de départ…
command-undo = Annuler
command-redo = Rétablir
command-comment-lines = Commenter les lignes
command-move-line-up = Monter la ligne
command-move-line-down = Descendre la ligne
command-commands = Commandes
command-toggle-breakpoint = Placer ou retirer un point d’arrêt
command-remove-all-breakpoints = Retirer tous les points d’arrêt
command-run = Exécuter
command-pause = Mettre en pause
command-resume = Reprendre
command-step = Exécuter un pas
command-reset = Réinitialiser
command-look-up = Manuel à côté du code
command-legend-of-the-map = Légende de la carte
command-keyboard-shortcuts = Raccourcis clavier
command-about = { about-title }

## The command menu, which Ctrl+Space opens at the cursor: its categories, the line of its keys,
## what it says when nothing matches the letters typed or when Your names has no name, what it
## says of a name of the program, then what it says of each word. Code is
## written between backticks, and shown in the font of the code.

# Des noms, comme les catégories de Scratch, que les élèves connaissent depuis le collège :
# *Mouvement*, *Capteurs*, *Contrôle*.
commands-category-move = Mouvement
commands-category-paint = Peinture
commands-category-carry = Objets
commands-category-sense = Capteurs
commands-category-write = Affichage
commands-category-colors = Couleurs
commands-category-control = Contrôle
commands-category-logic = Logique
commands-category-variables = Variables
commands-category-functions = Fonctions
commands-category-names = Tes noms
commands-list-name = { command-commands }
commands-empty = Aucune commande trouvée avec « { $letters } ».
commands-name-variable = Une variable de ton programme, déclarée à la ligne { NUMBER($line, useGrouping: 0) }.
commands-name-parameter = Un paramètre de `{ $function }()`, à la ligne { NUMBER($line, useGrouping: 0) }.
commands-name-function = Une fonction de ton programme, définie à la ligne { NUMBER($line, useGrouping: 0) }.
commands-read-manual = { goal-read-manual }
commands-names-none = Tes variables et tes fonctions s’affichent ici dès que tu les déclares ou les définis au-dessus du curseur.
commands-names-hidden = Tes variables et tes fonctions s’affichent ici dès que l’erreur de la ligne { NUMBER($line, useGrouping: 0) } est corrigée.
# *parcourir* plutôt que *déplacer* : le mouvement est celui du robot (**Mouvement**).
commands-keys-move = parcourir
commands-keys-category = catégorie
commands-keys-or = ou
commands-keys-insert = insérer
commands-keys-manual = manuel
commands-keys-close = fermer
commands-keys-search = taper pour filtrer
commands-given-color = couleur
commands-given-values = valeur, …
commands-word-forward-text = Fait avancer le robot d’une case.
commands-word-turn-left-text = Fait tourner le robot d’un quart de tour à sa gauche, sur sa case.
commands-word-turn-right-text = Fait tourner le robot d’un quart de tour à sa droite, sur sa case.
commands-word-start-painting-text = Baisse le pinceau avec une couleur : peint la case du robot, puis chaque case où il entre.
commands-word-stop-painting-text = Lève le pinceau : le robot continue sans peindre.
commands-word-start-erasing-text = Baisse la gomme : efface la peinture de la case du robot, puis de chaque case où il entre.
commands-word-stop-erasing-text = Lève la gomme : le robot continue sans effacer.
commands-word-pick-up-text = Ramasse l’objet posé sur la case du robot.
commands-word-drop-text = Dépose sur la case du robot l’objet qu’il porte.
commands-word-front-is-clear-text = `true` quand la case devant le robot est libre.
commands-word-left-is-clear-text = `true` quand la case à la gauche du robot est libre.
commands-word-right-is-clear-text = `true` quand la case à la droite du robot est libre.
commands-word-here-is-text = `true` quand la case du robot a la couleur donnée.
commands-word-front-is-text = `true` quand la case devant le robot a la couleur donnée, `false` pour un mur.
commands-word-left-is-text = `true` quand la case à la gauche du robot a la couleur donnée, `false` pour un mur.
commands-word-right-is-text = `true` quand la case à la droite du robot a la couleur donnée, `false` pour un mur.
commands-word-item-here-text = `true` quand un objet se trouve sur la case du robot.
commands-word-item-in-front-text = `true` quand un objet se trouve sur la case devant le robot.
commands-word-is-carrying-text = `true` quand le robot porte un objet.
commands-word-is-painting-text = `true` quand le pinceau est baissé.
commands-word-is-erasing-text = `true` quand la gomme est baissée.
commands-word-print-text = Affiche ses valeurs dans la console, sur une ligne, séparées par des espaces.
commands-word-print-example =
    let cotes = 4
    print("Côtés :", cotes)
commands-word-red-text = La couleur rouge, pour le pinceau et les capteurs.
commands-word-yellow-text = La couleur jaune, pour le pinceau et les capteurs.
commands-word-blue-text = La couleur bleue, pour le pinceau et les capteurs.
commands-word-if-text = Exécute son bloc quand la condition est `true`.
commands-word-else-if-text = Après un `if` : exécute son bloc quand les conditions au-dessus sont `false` et la sienne `true`.
commands-word-else-text = Après un `if` : exécute son bloc quand toutes les conditions au-dessus sont `false`.
commands-word-while-text = Répète son bloc tant que la condition est `true`.
commands-word-repeat-text = Répète son bloc le nombre de fois indiqué après `repeat`.
commands-word-break-text = Quitte tout de suite la boucle où il se trouve.
commands-word-not-text = `true` quand la condition après `not` est `false`.
commands-word-and-text = `true` quand les conditions des deux côtés sont `true`.
commands-word-and-example =
    let plein = is_carrying()
    if plein and item_here():
        forward()
commands-word-or-text = `true` quand l’une des deux conditions est `true`, ou les deux.
commands-word-or-example =
    let fini = item_here()
    if fini or here_is(blue):
        turn_left()
commands-word-true-text = La valeur d’une condition remplie.
commands-word-true-example =
    let encore = true
    while encore:
        forward()
        if item_here():
            encore = false
commands-word-false-text = La valeur d’une condition qui n’est pas remplie.
commands-word-false-example =
    let trouve = false
    if item_here():
        trouve = true
    print(trouve)
commands-word-let-text = Déclare une variable et lui donne sa première valeur.
commands-word-let-example =
    let cotes = 0
    while cotes < 4:
        forward()
        cotes = cotes + 1
commands-word-function-text = Définit une fonction : un bloc qui s’exécute à chaque fois qu’une ligne l’appelle par son nom.
commands-word-function-example =
    function faire_demi_tour():
        turn_left()
        turn_left()
    faire_demi_tour()
commands-word-return-text = Quitte la fonction, et renvoie la valeur après `return`, s’il y en a une.
commands-word-return-example =
    function double(nombre):
        return nombre * 2
    print(double(3))

## The three controls of a program, in the corner of the editor: each names itself in its tip
## by its command.

control-reset-help = Remet la carte comme au départ. Ton code reste.

## The speed of a program, which the menu **Run** chooses, and the status bar.

speed-name = Vitesse
# *pas* ne change pas au pluriel : une seule forme.
speed-steps = { $steps } pas par seconde
# Au féminin, comme la vitesse.
speed-instant = Instantanée

## The status bar, under the code, as in a code editor: the state of the program, the errors,
## the steps, the speed and the place of the cursor.

status-ready = Prêt
status-running = En cours · Réinitialiser pour modifier
status-paused = En pause à la ligne { NUMBER($line, useGrouping: 0) } · Réinitialiser pour modifier
status-paused-breakpoint = En pause à la ligne { NUMBER($line, useGrouping: 0) } · point d’arrêt · Réinitialiser pour modifier
status-failed = Erreur à la ligne { NUMBER($line, useGrouping: 0) }
status-goal-not-met = Terminé · objectif non atteint
status-map-passed = Terminé · carte { $map } réussie
status-level-done = Terminé · niveau réussi
status-ended = Terminé
status-locked = Appuie sur Réinitialiser pour modifier ton code.
status-errors =
    { $errors ->
        [one] { $errors } erreur
       *[other] { $errors } erreurs
    }
status-steps = { $steps } pas
# *Ln* et *Col*, comme les abrègent les éditeurs de code : la barre d’état n’a pas la place
# de *Ligne* et *Colonne*.
status-cursor = Ln { NUMBER($line, useGrouping: 0) }, Col { NUMBER($column, useGrouping: 0) }
status-errors-show = Afficher dans la console

## The console, under the map: the log of the last Run, what the program printed and the error
## that stopped it, or the errors that kept it from starting.

console-name = Console
console-empty = Exécute ton programme pour voir ce qu’il affiche.
console-cut = Les lignes précédentes ne sont pas affichées : la console garde les { $kept } dernières.
console-line = Ln { NUMBER($line, useGrouping: 0) }
console-read-manual = { goal-read-manual }
console-goal-place = L’objectif n’est pas atteint : le robot n’est pas sur le carré.
# La couleur s’accorde avec le nombre de cases.
console-goal-paint = L’objectif n’est pas atteint : { $count ->
        [one] { $count } case n’est pas { $color ->
            [red] rouge
            [yellow] jaune
           *[blue] bleue
        }
       *[other] { $count } cases ne sont pas { $color ->
            [red] rouges
            [yellow] jaunes
           *[blue] bleues
        }
    }.
console-goal-painted = L’objectif n’est pas atteint : { $count ->
        [one] { $count } case est peinte
       *[other] { $count } cases sont peintes
    } là où l’objectif ne demande pas de peinture.
console-goal-item = L’objectif n’est pas atteint : { $count ->
        [one] { $count } emplacement d’objet est vide
       *[other] { $count } emplacements d’objet sont vides
    }.
console-goal-not-carrying = L’objectif n’est pas atteint : le robot ne porte pas d’objet.
console-goal-carrying = L’objectif n’est pas atteint : le robot porte un objet.
console-goal-last-line = L’objectif n’est pas atteint : la console ne finit pas par la ligne "{ $expected }".
console-map-passed = Carte { $map } réussie. Essaie la carte { $next }.
console-map-passed-done = Carte { $map } réussie. Niveau réussi !
console-level-done = Niveau réussi !
console-fix = Corrige { $errors ->
        [one] cette erreur
       *[other] ces { $errors } erreurs
    } pour exécuter le programme.

## The variables panel, under the map beside the console: the variables of the call shown, and
## the calls in progress. In the font of the code, as the console.

variables-name = Variables
variables-empty = Exécute ton programme pour voir ses variables.
-main-program = programme principal
variables-in-main = dans le { -main-program }
variables-in-function = dans { $function }
variables-none = Aucune variable pour l’instant.
variables-calls = Appels
variables-call-main = { -main-program } · Ln { NUMBER($line, useGrouping: 0) }
variables-call-function = { $function } · Ln { NUMBER($line, useGrouping: 0) }
variables-dot = Contient l’état du programme au moment de l’erreur.

## The two tabs of the console and the variables, under the map, below 1,600 pixels wide.

panels-name = Console et variables

## The keys that a shortcut names by a word, written beside its command: `key-<name>`
## (`keyMessage`). A letter, a sign, an arrow and a function key (F10) are shown as they are.

# Les touches comme les claviers et les logiciels en français les nomment : *Maj*, *Entrée*,
# *Échap*.
key-ctrl = Ctrl
key-cmd = Cmd
key-shift = Maj
key-alt = Alt
key-enter = Entrée
key-tab = Tab
key-space = Espace
key-escape = Échap

## The settings: the panel, which a header opens by its name or by a gear.

# *Réglages* plutôt que *Paramètres* : un paramètre est celui d’une fonction (docs/glossary.md).
settings-title = Réglages
settings-language = Langue
settings-language-note = Dans ton code, les mots de Stepwise restent en anglais.
settings-theme = Thème
settings-theme-note = Seule l’interface change : la carte reste la même.
# *Jour* et *Nuit* plutôt qu’une traduction de *Day Desk* et *Night Desk* : des mots courts et
# courants.
theme-day-desk = Jour
theme-night-desk = Nuit
settings-sounds = Sons
# Au masculin pluriel, comme les sons.
sounds-off = Désactivés
sounds-on = Activés
settings-music = Musique
# Au féminin, comme la musique.
music-off = Désactivée
music-on = Activée
settings-clear = Effacer toute la progression
settings-clear-done = Progression effacée
settings-clear-note = Reste dessus 2 secondes, puis appuie.
settings-clear-done-note = Chaque niveau est revenu à son état de départ.

## The panel About Stepwise, which the signature of the title screen, the header of the home screen and
## the menu Help open.

about-title = À propos de { app-name }
about-author-name = Sylent
about-author = Créé par **{ about-author-name }**
about-sharing = Le programme est un logiciel libre, et les niveaux et les dessins sont partagés sous licence Creative Commons. Sans garantie.
about-version = Version { $version } · { $day }

## The panel of the keyboard shortcuts: the titles of its groups, then the rows that the text of
## a command doesn't name. Its title is the text of the command that opens it.

shortcuts-group-run = Exécuter
shortcuts-group-manual = { screen-manual }
shortcuts-group-edit = Modifier
shortcuts-run = { command-run }, { command-pause }, { command-resume }
shortcuts-indent-lines = Indenter les lignes
shortcuts-unindent-lines = Désindenter les lignes
shortcuts-look-up-with-the-mouse = Voir dans le manuel avec la souris
shortcuts-look-up-with-the-mouse-keys = { $held }+clic
shortcuts-leave-editor = Quitter l’éditeur
shortcuts-leave-editor-keys = { key-escape }, puis { key-tab }

## What a panel over the screen shares.

panel-close = Fermer
panel-cancel = Annuler

## The confirmation of **Restore starting code** (see Code editor in specs.md): the question,
## what is lost for good, then the button that restores, the only one that acts. A level is named
## by its number and its title, the sandbox by its name.

restore-question-level = Restaurer le code de départ de { $level } ?
restore-question-sandbox = Restaurer le code de départ du bac à sable ?
restore-lost-level = Le code de départ du niveau remplacera ton code, comme à ta première visite. Impossible de revenir en arrière.
restore-lost-sandbox = Le code de départ du bac à sable remplacera ton code, comme à ta première visite. Impossible de revenir en arrière.
restore-action = Restaurer le code de départ

## The success panel, in the middle of the screen once a program has made its level done (see
## Level screen in specs.md): the level, its maps, the numbers of the code that passed it and the
## words of the language that this code uses, then where to go. **All levels** is `screen-home`.
## The interface draws the numbers of the code in bold: write them as they are (`{ $lines }`),
## never through `NUMBER()`, which would write them without their bold.

success-title = Niveau { $number } réussi !
success-level = { $title } · { $passed }
success-maps = { $maps ->
        [one] { $maps } carte réussie
       *[other] { $maps } cartes réussies
    }
success-numbers = { $lines ->
        [one] { $lines } ligne
       *[other] { $lines } lignes
    } · { $steps } pas
success-numbers-last-map = { $lines ->
        [one] { $lines } ligne
       *[other] { $lines } lignes
    } · { $steps } pas sur la dernière carte
success-used = # Tu as utilisé
success-next = Niveau suivant : { $level }
success-licence = Obtenir mon permis de conduire un robot
success-stay = Rester sur ce niveau

## The robot driving licence, the reward of the whole game (see Robot driving licence in
## specs.md): the texts of its card, which the learner prints, then those of the panel that makes
## it. The card is drawn: its title, the name and its ribbon are drawn smaller when they are too
## long for their place; the other texts keep their size.

licence-title = Permis de conduire un robot
licence-name = Nom
licence-since = Obtenu le
licence-until = Valable jusqu’au
licence-vehicle = Véhicule
licence-number = Numéro
licence-drives = Conduit avec
licence-next-level = prochain niveau
licence-robot = 1 robot
licence-completed = { $levels ->
        [one] { $levels } niveau réussi
       *[other] { $levels } niveaux réussis
    }
licence-small-print = Valable sur toutes les cartes. Pas sur la route.
licence-file = stepwise-permis-robot.pdf
licence-panel-title = Ton permis de conduire un robot
licence-panel-card = Aperçu de ton permis : obtenu le { $day }, { $completed }
licence-panel-name = Ton nom
licence-panel-name-placeholder = Prénom ou surnom
licence-panel-photo = Ta photo
licence-panel-photo-choose = Choisir une photo
licence-panel-camera-open = Prendre une photo
licence-panel-photo-zoom = Zoom
licence-panel-photo-frame = Ta photo, à déplacer avec les flèches du clavier
licence-panel-photo-remove = Retirer la photo
licence-panel-photo-unreadable = Stepwise ne peut pas ouvrir ce fichier. Essaie une photo au format JPEG ou PNG.
licence-panel-photo-too-large = Cette photo est trop grande. Choisis-en une plus petite.
licence-panel-camera-view = Ce que voit ta caméra
licence-panel-camera-asking = Si ton navigateur demande l’accès à la caméra, autorise-le.
licence-panel-camera-note = Appuie sur { licence-panel-camera-take }, puis regarde la caméra : la photo est prise { $seconds ->
        [one] { $seconds } seconde
       *[other] { $seconds } secondes
    } plus tard. La caméra s’éteint ensuite, et ta photo n’est jamais envoyée.
licence-panel-camera-take = Prendre la photo
licence-panel-camera-look = Regarde la caméra !
licence-panel-camera-missing = Stepwise ne trouve pas de caméra sur cet ordinateur. Choisis plutôt une photo.
licence-panel-camera-refused = La caméra est bloquée. Autorise-la à côté de l’adresse de cette page, ou dans les réglages de cet ordinateur. Tu peux aussi choisir une photo.
licence-panel-camera-unresponsive = La caméra ne répond pas. Vérifie qu’elle est branchée et qu’aucune autre application ne l’utilise, puis réessaie.
licence-panel-note = Les deux sont facultatifs, et ne sont jamais envoyés. Ton nom est enregistré dans ce navigateur. Sans nom, le permis a une ligne pointillée où l’écrire à la main. Ta photo est oubliée quand tu fermes ce panneau.
licence-panel-note-photo = Sur le permis, fais glisser ta photo pour la placer. Elle n’est jamais envoyée, et elle est oubliée quand tu fermes ce panneau.
licence-panel-download = Télécharger mon permis
licence-panel-later = Pas maintenant

## The banner of a browser that refuses to save.

storage-refused = Ce navigateur ne peut pas enregistrer ta progression : elle sera perdue quand tu fermeras ou rechargeras cette page.
storage-refused-hide = Masquer jusqu’à la prochaine visite

## The session journal (see Session journal in specs.md): its page, at `/journal`, which says what it
## keeps, then starts it, exports it and clears it, and its mark on every screen while it runs. Its
## button **All levels** is `screen-home`.

journal-title = Journal de séance
journal-lead = Il note ce qui se passe dans le jeu pendant une séance, pour trouver où Stepwise bloque les élèves.
journal-promise = C’est le jeu qu’on teste, pas toi.
journal-keeps = Ce qu’il garde
journal-keeps-levels = Les niveaux que tu ouvres et ceux que tu réussis
journal-keeps-programs = Les programmes que tu exécutes : leurs erreurs, leurs pas, leur fin
journal-keeps-cells = Les cases parcourues par le robot
journal-keeps-help = Les indices et le manuel, quand tu les ouvres
journal-keeps-times = L’heure de chacun de ces événements
journal-never = Ce qu’il ne garde jamais
journal-never-name = Ton nom
journal-never-code = Ton code
journal-never-output = Ce que tes programmes affichent
journal-never-computer = Des informations sur ton ordinateur
journal-note = Rien n’est envoyé : le journal reste dans ce navigateur, et n’en sort que dans le fichier que tu exportes.
journal-start = Démarrer le journal
journal-running = Le journal est en cours
journal-full = Le journal est plein
journal-started-time = démarré à { $time }
journal-started-day = démarré le { $day } à { $time }
journal-written = { $started } · { $count ->
        [one] { $count } événement
       *[other] { $count } événements
    }
journal-nothing = rien de noté pour l’instant : ouvre un niveau
journal-full-note = Il garde ce qu’il a déjà noté, et ne note plus rien : exporte-le.
journal-refused-note = Ce navigateur ne peut pas garder le journal : exporte-le avant de fermer ou de recharger cette page.
journal-export = Exporter le journal
journal-file = Son fichier : { $name }
journal-clear = Effacer le journal…
journal-clear-question = Effacer le journal ?
journal-clear-nothing = Il n’a encore rien noté : il s’arrêtera, sans rien perdre.
journal-clear-lost = { $count ->
        [one] Son seul événement sera effacé, et le journal s’arrêtera. Impossible de revenir en arrière. Exporte-le d’abord si tu en as encore besoin.
       *[other] Ses { $count } événements seront effacés, et le journal s’arrêtera. Impossible de revenir en arrière. Exporte-le d’abord si tu en as encore besoin.
    }
journal-clear-action = Effacer le journal
journal-mark = Journal
journal-mark-tip = Le journal de séance est en cours

## The numbers of the class (see Numbers of the class in specs.md): the page `/journal/class`, which the
## teacher projects at the end of a session. Its card first asks for the files of the journals, says
## what it has read of them, then shows the class its numbers; a table for the teacher comes last.

class-title = Chiffres de la classe
class-card-title = Contrôle technique
class-ask = Dépose ici les journaux de la classe.
class-drop = Lâche les fichiers ici.
class-private = Rien n’est envoyé : les fichiers restent sur cet ordinateur.
class-choose = Choisir les fichiers
class-ready = journaux prêts
class-journals = { $count ->
        [one] journal
       *[other] journaux
    }
class-few = Il en faut au moins { $fewest }, pour que personne ne soit reconnu.
class-add = Ajouter des fichiers
class-none = Un journal vient du jeu. Son nom ressemble à stepwise-a7f3c2.json.
class-choose-others = Choisir d’autres fichiers
class-left-out-no-journal = { $count ->
        [one] { $count } fichier laissé de côté : ce n’est pas un journal, ou il est abîmé.
       *[other] { $count } fichiers laissés de côté : ce ne sont pas des journaux, ou ils sont abîmés.
    }
class-left-out-other-format = { $count ->
        [one] { $count } journal laissé de côté : il vient d’une autre version de Stepwise.
       *[other] { $count } journaux laissés de côté : ils viennent d’une autre version de Stepwise.
    }
class-left-out-changed = { $count ->
        [one] { $count } journal laissé de côté : il a été modifié après son export.
       *[other] { $count } journaux laissés de côté : ils ont été modifiés après leur export.
    }
class-no-files = Aucun journal pour l’instant
class-files = { $count ->
        [one] { $count } journal
       *[other] { $count } journaux
    }
class-start = Commencer
class-point = Point de contrôle { $point } sur { $points }
class-inspect = Contrôler
class-next-point = Point suivant
class-part-programs = Moteur
class-part-steps = Boîte de vitesses
class-part-cells = Chenilles
class-part-hints = Phares
class-part-manual = Carnet d’entretien
class-part-stops = Freins
class-part-walls = Pare-chocs
class-part-level = Niveau le plus coriace
class-part-error = Panne la plus fréquente
class-count-programs = { $count ->
        [one] programme lancé
       *[other] programmes lancés
    }
class-count-steps = { $count ->
        [one] instruction exécutée
       *[other] instructions exécutées
    }
class-count-cells = { $count ->
        [one] case parcourue
       *[other] cases parcourues
    }
class-count-hints = { $count ->
        [one] indice demandé
       *[other] indices demandés
    }
class-count-manual = { $count ->
        [one] coup d’œil au manuel
       *[other] coups d’œil au manuel
    }
class-count-stops = { $count ->
        [one] arrêt avant la fin
       *[other] arrêts avant la fin
    }
class-count-walls = { $count ->
        [one] mur touché
       *[other] murs touchés
    }
class-see-report = Voir le rapport
class-report = Rapport du contrôle technique
class-end = Terminer le contrôle
# *vous* : le robot parle à toute la classe, alors que le jeu dit *tu* à un élève seul. La classe
# lui répond *toi*.
class-says-thanks = Merci pour votre attention !
class-reply-thanks = Merci à toi !
class-says-care = La prochaine fois, prenez plus soin de moi !
class-reply-care = Promis !
class-says-goodbye = À bientôt !
class-skip = Passer la vidéo
class-again = Revoir depuis le début
class-levels = Progression et statistiques
class-back = Revenir au contrôle
class-level = Niveau
class-done = Réussi
class-programs = Programmes par élève
class-time = Temps médian
class-hints = Indice demandé
class-error = Erreur la plus fréquente
class-seconds = { $seconds } s
class-minutes = { $minutes } min { $seconds }
class-few-levels = { $count ->
        [one] { $count } autre niveau, ouvert par moins de { $fewest } élèves, n’est pas détaillé.
       *[other] { $count } autres niveaux, ouverts par moins de { $fewest } élèves, ne sont pas détaillés.
    }

## The messages in place of the screen (see Error handling in specs.md). The page writes the
## first three itself (`src/app.html`), for a browser where the application can't start: they
## take no value.

page-old-title = Stepwise a besoin d’un navigateur récent
page-old-text = Stepwise ne peut pas fonctionner dans ce navigateur. Mets-le à jour, ou ouvre cette page dans un Firefox, Chrome, Edge ou Safari récent.
page-failed-title = Stepwise n’a pas pu se charger
page-failed-text = La connexion semble perdue. Vérifie-la, puis réessaie.
page-failed-retry = Réessayer
page-no-script-title = Stepwise a besoin de JavaScript
page-no-script-off = Il est désactivé dans ce navigateur.
page-no-script-fix = Active-le pour ce site, puis recharge la page.
page-no-script-mark = JS

missing-title = Cette page n’existe pas
missing-text = Stepwise n’a pas de page à cette adresse.
missing-mark = 404

locked-title = Ce niveau est verrouillé
locked-text = Réussis { $level } pour déverrouiller ce niveau.

window-small-title = Stepwise a besoin d’une fenêtre plus grande
window-small-size = Au moins { $least } pixels. Celle-ci fait { $size }.
window-advice-grow =
    { $platform ->
        [mac] Agrandis la fenêtre, ou réduis le zoom avec Cmd+−.
       *[other] Agrandis la fenêtre, ou réduis le zoom avec Ctrl+−.
    }
window-advice-full-screen = Réduis le zoom avec Ctrl+−, ou appuie sur F11 pour passer en plein écran.
window-advice-zoom =
    { $platform ->
        [mac] Réduis le zoom avec Cmd+−.
       *[other] Réduis le zoom avec Ctrl+−.
    }
window-size = { $width } × { $height }
window-phone-title = Stepwise a besoin d’un ordinateur
window-phone-text = Il est conçu pour une grande fenêtre.

## The level screen and the sandbox.

map-name = La carte
map-tabs-name = Les cartes
map-tab = Carte { $map }
map-tab-passed = Réussie avec ce code

## The legend of the map, in a bubble under its button, against the right end of the row above
## the map: each element of the map shown, its drawing, its name and one sentence.

legend-button = Légende
legend-button-new = Nouveaux éléments
legend-title = { command-legend-of-the-map }
legend-close = Fermer
legend-new = Nouveau
legend-manual = La carte dans le manuel
legend-element-floor-name = Sol
legend-element-floor-text = Le robot peut s’y déplacer.
legend-element-wall-name = Mur
legend-element-wall-text = Le robot s’y cogne.
legend-element-paint-name = Peinture
legend-element-paint-text = Faite par le pinceau du robot, ou sur la carte dès le départ.
legend-element-goal-paint-name = Peinture à faire
legend-element-goal-paint-text = Peins cette case de cette couleur.
legend-element-item-name = Objet
legend-element-item-text = Le robot peut le ramasser et le déposer.
legend-element-goal-item-name = Emplacement d’objet
legend-element-goal-item-text = Dépose un objet ici.
legend-element-robot-name = Robot
legend-element-robot-text = Ses yeux montrent de quel côté il est tourné.
legend-element-goal-stand-name = Carré
legend-element-goal-stand-text = Termine le programme ici.
legend-element-goal-missed-name = Objectif non atteint
legend-element-goal-missed-text = Affiché après une exécution qui l’a manqué.

## The editor of the level screen and of the sandbox.

editor-name = Ton code
editor-locked-line = Ligne verrouillée : écris ton code au-dessus.
editor-long-line = Les lignes de { $length } caractères ou moins sont plus faciles à lire.
editor-read-manual = { goal-read-manual }

## The manual.

manual-sections = Sections du manuel
manual-section-title = { $number }. { $title }
manual-tab-title = { $section } · { screen-manual }
manual-back-level = Retour à { $level }
manual-back-sandbox = Retour au bac à sable
manual-back-home = Retour à Tous les niveaux
manual-example-play = Exécuter l’exemple
manual-example-stop = Arrêter et remettre la carte comme au départ
manual-search = Rechercher dans le manuel
# « Rechercher dans le manuel » ne tient pas dans la colonne des sections : le verbe seul, sans
# points de suspension, qui ne servent qu’à une commande qui pose une question ou à des valeurs.
manual-search-placeholder = Rechercher
manual-search-clear = Effacer la recherche
manual-drawer-close = Fermer
manual-next-section = Section suivante
manual-search-results = Résultats de la recherche
manual-search-count =
    { $count ->
        [one] { $count } résultat
       *[other] { $count } résultats
    }
manual-search-place-manual = { screen-manual }
manual-search-in-explanations = Dans les explications
manual-search-empty = Rien dans le manuel pour « { $letters } ».
manual-search-try = Essaie le nom d’une commande, comme { $command }, ou un mot comme { $word }.
manual-search-try-word = boucle
manual-search-empty-said = { manual-search-empty } { manual-search-try }

## The robot of the large screen, on the right of the text of the manual: one sentence per visit,
## drawn at random, and the next one at each click on its head. Kind winks that a whole class can
## read, without a signature. Each holds on one line: the robot only shows where the longest one
## fits, so a longer translation only shows it in a wider window.

manual-saying-explicit = L’explicite vaut mieux que l’implicite.
manual-saying-impressive = Tu lis le manuel ? Impressionnant.
# *Jamais trois* plutôt que *Pas trois*, où *pas* se lirait comme celui du programme.
manual-saying-four-spaces = Quatre espaces. Jamais trois. Quatre.
manual-saying-readability = La lisibilité compte.
manual-saying-try-again = Essaie. Puis essaie encore.
manual-saying-errors-talk = Les erreurs parlent. Écoute-les.
manual-saying-step = Aucune honte à appuyer sur { command-step }.
manual-saying-simple = Le simple vaut mieux que le complexe.
manual-saying-loops = Les boucles ? Je pourrais en parler à l’infini.
manual-saying-good-name = Un bon nom dit tout.
manual-saying-walls = Je ne me cogne jamais contre les murs. Presque.
manual-saying-errors-silent = Une erreur ne devrait jamais passer en silence.
manual-saying-one-step = Un pas à la fois.
