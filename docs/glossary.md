# Glossary

One word for each thing that the texts of Stepwise name, so that a learner never takes two words for two things, nor one word for two things, and so that the translation has one word to translate. Read by whoever writes a text and by the reviewer of the texts (`i18n-reviewer`, see `docs/agents.md`), which checks the texts against it.

Drawn up at step 30a from the inventory of every English text, the interface, the errors, the levels, the manual, the starting codes and the guide for the teachers (2026-12-18). A thing that isn't here takes the word that the screen shows, then joins the glossary. The column *Not* lists the words that the texts used for the same thing, and that they no longer use. The column *French* gives the word of the French texts, from step 31b1 (2026-12-20): the words of the interface first; a word that only the levels, the errors or the manual use gets its French with them, at steps 31c, 31d and 31e. A note that starts with *French* is about the French word alone.

How a text is written (its voice, its capitals, its punctuation, its numbers) is in Messages in [`docs/design-system.md`](design-system.md).

## The screens

| Thing | Word | French | Not | Note |
|---|---|---|---|---|
| The first screen, with the name | *title screen* | *écran titre* | | Its name, in the tip of the name of the home screen. |
| The screen of every level | **All levels** | **Tous les niveaux** | | *home screen* in the documents alone. |
| The levels drawn on the home screen | *path* | *chemin* | | In the documents alone: the learner reads no name for it. French: a screen reader hears **Niveaux**. |
| The screen of one level | *level* | *niveau* | | |
| The screen without a goal | *sandbox* | *bac à sable* | | |
| Where the learner writes | *the editor* | *l’éditeur* | *the code*, for the place | *Leave the editor*, *the line under the cursor*. French: *Quitter l’éditeur*; the code is *modifié*, never *édité*, which is to publish. But **Manual beside the code**, **Manuel à côté du code**, in the menu **Help** (the owner, 2026-12-24). |
| The numbers of the lines, the padlocks, the breakpoints | *margin* | *marge* | | |
| The bar under the editor | *status bar* | *barre d’état* | | |
| The bar at the top | *header* | *en-tête* | | |
| A tab of the screen | *tab* | *onglet* | | The maps, **Console**, **Variables**. The character is the *tab character*, the key **Tab**, the tab of the browser the *browser tab*. French: the *tabulation*, without *caractère*, since *onglet* names the tab of the screen (decided on 2026-12-22, at step 31d), the key **Tab**, the *onglet du navigateur*. But **Manual in a new tab**, **Manuel dans un nouvel onglet**, the words of the browsers themselves. |
| What the elements of the map mean | *legend* | *légende* | | **Legend of the map**, **New elements**. French: **Légende de la carte**, **Nouveaux éléments**. |
| Where the program writes | *console* | *console* | | A program *writes in the console*. French: a program *affiche* in the console, the verb of `print()` in French. |
| The names of the program and their values | **Variables** | **Variables** | | The name of its tab. |
| What the level asks | *goal* | *objectif* | | The text of the task in its bubble, and each condition that the run checks (*The goal is not met*). |
| The help earned by trying | *hint* | *indice* | | |
| The help of the language | *manual*, *section*, *entry*, *example* | *manuel*, *section*, *entrée*, *exemple* | | The drawer beside the editor is *the manual* too. |
| The first section of the manual | **Getting started** | **Prise en main** | *Your first program*, *First steps* | The name that the documentation of a package gives its first section (the owner, 2026-12-31). *First steps* is the first level, whose goal links to it. French: never *Premiers pas*, the title of that level. |
| What the manual says under its names | *explanations* | *explications* | *texts* | The results of its search, after the names: **In the explanations**. A *text* is a value between quotes. |
| Finding the word at the cursor in the manual (F1, Ctrl+click) | *look up* | *voir dans le manuel* | | *look up*: the verb of a dictionary, which never meets those of the sensors (*look*, *look at*, *look for*). French: *voir dans le manuel*, since *chercher* and *regarder* belong to the sensors (*Regarde et décide*, *Va chercher !*); the field of the manual is *Rechercher dans le manuel*, the word of software for a search (decided on 2026-12-20). The rows of the menu **Help** say where the manual shows instead, **Manual beside the code** and **Manual in a new tab**, **Manuel à côté du code** and **Manuel dans un nouvel onglet**: *Manual* and *Look up in the manual* read as the same thing twice (the owner, 2026-12-24). |
| The list of the words, opened with Ctrl+Space | **Commands** | **Commandes** | | *No command found with “pizza”.* |
| The panel after a level done | *success panel* | *panneau de réussite* | | In the documents alone. |
| What opens over the screen and closes (the licence, the settings) | *panel* | *panneau* | | *when you close this panel*. French: also the painted sign of a level; the two never meet. Never *fenêtre*, the window of the browser. |
| The language of the interface (English, French) | *language* | *langue* | | The row **Language** of the settings, each language named in its own language (**English**, **Français**). Never the language of the programs, which a text names *Stepwise*: *a word of Stepwise*. French: never *langage*, which is the one of the programs: *un mot de Stepwise*, *le langage* in the documents alone. |

## The map

| Thing | Word | French | Not | Note |
|---|---|---|---|---|
| One of the grounds of a level, up to three | *map* | *carte* | *variant* | *variant* in the code and the documents alone. |
| The squares of the map | *grid* | *grille* | | |
| One square of the grid | *cell* | *case* | *tile*, *square*, *case*, *box* | French: the false friend of English is the French word; never *cellule*, nor *carré*, the mark. |
| Where the robot can go | *floor* | *sol* | | |
| Where it cannot go | *wall* | *mur* | | The *edge of the map* counts as a wall. French: *le bord de la carte*. |
| A cell that the robot can move into | *free cell* | *case libre* | *floor cell*, *clear* | What `front_is_clear()` tests: a floor cell, inside the map. Defined once in the manual, since *free* also reads *at no cost*. |
| A line of cells across the map | *row* | *rangée* | | A *column* is the one of the editor (the 80th column). French: never *ligne*, the one of the code (*Oups, mauvaise rangée*). |
| What the brush leaves on a cell | *paint* | *peinture* | | |
| Its tint, and the value that names it (`red`) | *color* | *couleur* | | What a sensor of color is given is *the color given*: *`true` when the robot’s cell has the color given*. French: *la couleur donnée*. |
| The joint drawn between two painted cells | *painted passage* | *passage peint* | *stroke* | French: the robot crosses *le pinceau baissé*, and its way is its *trajet*, never *chemin*, the path of the home screen. |
| What the robot carries | *item* | *objet* | | |
| Where an item must lie | *slot* | *emplacement* | | *Item slot* in the legend. French: **Emplacement d’objet** in the legend. |
| A sign of a goal on the map | *mark* | *case marquée* | | Never a cell painted before the run: *the blue cell*. French: the cell that has one, *les quatre cases marquées*. |
| The mark where the robot must end | *the square* | *le carré* | *Where to stand*, *the right place* | The word that the goals use from the first level; **Square** in the legend (decided on 2026-12-18). A square painted on the map is named with its color and its side: *a yellow square of side four*. French: **Carré** in the legend, *un carré jaune de côté quatre*. |
| A cell to paint | *paint to do* | *peinture à faire* | | |
| A goal that a run missed | *red flag* | *drapeau rouge* | *the map flags* | A noun: *the cells with a red flag*. French: **Objectif non atteint** in the legend. |
| A step of a staircase | *stair* | *marche* | *step* | *Step* is the one of the program. Its top is named by what stands there, *the square at the top*: *landing* is rare. French: the staircase is *l’escalier*; near the stairs, *walk* is *aller* or *avancer*, never *marcher*. |
| A long straight hall, a narrow way that turns, a room as wide as deep | *hall*, *corridor*, *room* | *couloir*, *couloir*, *pièce* | | French: *couloir* for both, which the map tells apart, and *couloir latéral* for a side corridor; a text that names both names the second by its place, never by a second *couloir* alone (decided on 2026-12-21); *the far corner* of a room is *le coin opposé*. |
| A way that opens on a side of a hall | *street* | *rue* | *turning* | *Street lights*: *turning* is British. French: *une rue s’ouvre à la gauche du robot*. |
| A line of paint to follow | *the red line*, *a line in yellow and blue* | *la ligne rouge*, *une ligne jaune et bleue* | *path*, *the line* alone | Named with its color, since *line* alone is one of the code. The titles keep *path* (*Take the red path*). French: *au sol* for *on the floor*. |
| A straight band of paint of one color over several cells | *stripe* | *bande* | | *The flag*, *New record!*. One cell alone is a *dot*. French: *une bande de la couleur et de la longueur données*. |
| A cell painted alone, which the map draws round | *dot* | *point* | *stripe* | The word of the titles *Blue dots* and *Red and yellow dots*; *the yellow and blue dots* of *Garland*. French: *Points bleus*, *les points jaunes et bleus*; *every third cell* is *une case sur trois*, and a *dashed line* a line *en pointillés*. |
| Paint that turns around itself and grows | *spiral* | *spirale* | | *the tight spiral* of *Cinnamon roll*, against the one of *Bigger and bigger*. French: *la spirale serrée*. |
| The parts of the tree of *Christmas tree* | *branch*, *the end of a branch*, *star* | *branche*, *le bout d’une branche*, *étoile* | *tip* | The star is the yellow cell at the top, a *dot* anywhere else. |
| A cell of a hall with a wall on each side | *door* | *porte* | | Defined by the goal of *Blue doors*. The robot stands *in* a door (*Stop in the third door*). A cell painted before the run is named with its color (*the red cell* of *Escape the maze*), never a door. French: the robot is *sur* une porte, as *sur une case*, where English says *in* (*Arrête-toi sur la troisième porte*; decided with the owner on 2026-12-22). |
| A painted cell that turns or stops the robot | *sign* | *panneau* | | Set by the title *Follow the signs*. A *sign* is also `+` or `:` (see Programming): the two never meet in a level. French: *des panneaux peints au sol*; never *signe*, the one of the code. |
| A gap in a wall | *opening* | *ouverture* | *passage* | |
| The rising and falling ground of *Big waves* | *wave* | *vague* | | The robot *crosses* the waves, never *rides* them. The underline of an error is a *wavy line*. French: *traverser* les vagues, *le pied de la vague*; the underline of an error is a *trait ondulé*, and every line drawn on the screen or on the map a *trait* (*un fin trait vertical* after the 80th column, *un trait plus épais* every five cells), never a *ligne*, the one of the code. |

## The robot

| Thing | Word | French | Not | Note |
|---|---|---|---|---|
| The character of the game | *the robot* | *le robot* | | It, never he nor she. French: *il*, as the grammar of *le robot* wants. |
| Where it carries an item | *bay* | *compartiment* | | *the bay at its back*. French: *le compartiment de son dos*; *son compartiment est encore plein*. |
| What paints, what erases | *brush*, *eraser* | *pinceau*, *gomme* | | Each a *tool*, French *outil*. French: both *baissés* and *levés*, one verb for the gesture and its state: *Baisse le pinceau*, *le pinceau est baissé*. |
| One move forward or one quarter turn | *move* | *mouvement* | *step* | The group **Move** of the commands. French: never *pas*, the one of the program. The title *Autant de pas* keeps it, as the English titles keep *path*. |
| Going over cells | *walk* | *aller*, *parcourir* | | French: *Va jusqu’au mur* for *Walk to the wall*; *parcourir* for the cells walked (*le nombre de cases parcourues par le robot*); never *marcher* (see *stair*). |
| Its turns | *a quarter turn to its left*, *to its right* | *un quart de tour à sa gauche*, *à sa droite* | *to the left* | Its own left: the robot may face down. French: *tour* alone is never a loop; *the turns it knows* are *les quarts de tour qu’il connaît*, and it has no *demi-tour*; *a whole turn* of the robot is *un tour complet*. |
| The sides of the screen | *up*, *down*, *left*, *right* | *haut*, *bas*, *gauche*, *droite* | *east*, *north* | The compass belongs to the level files alone. |
| Taking, leaving, holding an item | *pick up*, *drop*, *carry* | *ramasser*, *déposer*, *porter* | | French: *déposer*, to leave what the robot carried, as a parcel is delivered (decided on 2026-12-22, at step 31d, over *poser*, the plainest, and *lâcher*); an item that lies on a cell is *posé*, and a sensor tells whether one *se trouve* on a cell (*un objet se trouve sur la case du robot*). *Porter* is for an item alone, never for a cell, which *a* a sign or a number (*la case devant le robot a un panneau*); *bring* is *apporter*, *bring back* *rapporter*. The manual also says *prendre* and *poser*, once each, in the entries of `pick_up()` and `drop()`: the words that a learner types in its search (decided on 2026-12-25). |
| Meeting a wall | *bump into* | *se cogner contre* | *meet* | French: *Le robot s’est cogné contre un mur.* On the card of the class, *murs touchés*, since *se cogner contre* gives no participle for the wall. |
| Taking paint away | *erase* | *effacer* | *remove*, *take away* | The verb of `start_erasing()`. |
| What tells the robot what is around it | *sensor* | *capteur* | | Its verbs: *look*, *look at*, *look for* (*Look and decide*); never *read*, *ask* nor *see*. A function of the learner that gives `true` or `false` is *a sensor of your own*. French: *ton propre capteur*, as *ta propre commande* and *ta propre fonction* (decided on 2026-12-22, at step 31e1, over *un capteur à toi*); its verbs *regarder* and *chercher*, as the titles *Regarde et décide* and *Va chercher !* |

## Running

| Thing | Word | French | Not | Note |
|---|---|---|---|---|
| Running the program from the start | **Run**; *a run* | **Exécuter**; *une exécution* | | The command in bold, the noun plain. French: the name of a command in a sentence keeps its infinitive, as on its button: *Appuie sur **Exécuter**.* |
| Stopping, going on | **Pause**, **Resume** | **Mettre en pause**, **Reprendre** | | *Resume* is a French false friend (*résumer*): see its translation. |
| One instruction run | *step* | *pas* | | **Step**, *58 steps*, *steps per second*. Never the robot's way (*cells*) nor a stair. French: **Exécuter un pas**, *58 pas*, *pas par seconde*. On the card of the class, *instructions exécutées*, since *pas exécutés* reads as a negation. |
| The line of the step that runs, marked in the editor | *lit* | *s’allumer* | | *Its line is lit again before each time.* French: *Sa ligne s’allume de nouveau à chaque fois.* |
| Putting the map back | **Reset** | **Réinitialiser** | | The code stays. French: *Réinitialiser pour modifier* in the status bar. |
| The code a level starts with | *starting code* | *code de départ* | | **Restore starting code…** French: **Restaurer le code de départ…** |
| Where a run pauses | *breakpoint* | *point d’arrêt* | | **Toggle breakpoint**, **Remove all breakpoints**. French: **Placer ou retirer un point d’arrêt**, **Retirer tous les points d’arrêt**. |
| A goal reached, a map that passed, a level that every map passed | *met*, *passed*, *done* | *atteint*, *réussie*, *réussi* | *finished* | *Level 18 done!* *Finish* is the verb of the screen (*Finish 3. The long way to unlock this level.*); the state is *done*. French: a goal *atteint*, a condition *remplie*, a map *réussie*, a level *réussi* (*Niveau 18 réussi !*); a program that ends is *terminé*: *Terminé · niveau réussi*. |

## Progress

| Thing | Word | French | Not | Note |
|---|---|---|---|---|
| A stage of the game | *level* | *niveau* | | Never the depth of blocks in blocks: *nests 6 deep*. French: *une profondeur de 50*, never *niveau* (*Les blocs s’imbriquent jusqu’à une profondeur de 50.*). |
| A group of levels | *chapter* | *chapitre* | | |
| The state of a level | *open*, *locked* | *ouvert*, *verrouillé* | | **Unlock** with a level code. A screen reader hears *to play* for an open stone of the path, where *open* alone would sound like an order. French: **Déverrouiller** with a level code, *verrouillé* as a line of the editor; a screen reader hears *à jouer*. |
| The two words that open a level (`GREEN-OWL`) | *level code* | *code de niveau* | | *code* alone in the field of a locked level, where nothing else is a code. French: *code* alone in the field. |
| What the browser keeps | *progress* | *progression* | | In **Progress and statistics**, how far a class went, read from its journals. |
| Who plays, who teaches | *learner*, *teacher* | *élève*, *enseignant ou enseignante* | *student*, *player* | In the numbers of the class, a learner is one journal. A *classmate* is another learner. French: *les élèves*, which has no gender, and *Si tu es élève*, without an article; a *classmate* is *quelqu’un de ta classe* (*de leur classe* in the guide for the teachers), never *un camarade*, which has a gender; a text that names the teacher names both (*ton enseignant ou ton enseignante*), and the guide for the teachers says *vous* to them. |

## Menus, keys and settings

| Thing | Word | French | Not | Note |
|---|---|---|---|---|
| Starting the game from the title screen | **Play**, **Continue** | **Jouer**, **Continuer** | | **Play** until the learner has opened a level. |
| Answering the robot, which has said the goal | **Let’s go** | **C’est parti** | | French: no infinitive, since the button answers the robot. |
| The menus of a level and of the sandbox | **Level**, **Edit**, **Run**, **Help** | **Niveau**, **Modifier**, **Exécuter**, **Aide** | | The groups of the panel of the shortcuts take the same names. French: a menu in the infinitive (In French, in `docs/design-system.md`), never *Édition* nor *Exécution*. |
| Taking an edit back, making it again, giving up a panel | **Undo**, **Redo**, **Cancel** | **Annuler**, **Rétablir**, **Annuler** | | French: *Annuler* for both, as French software writes them; they never show together, and the confirmation says *Impossible de revenir en arrière*, never *annuler*. |
| Moving lines to the left | **Unindent lines** | **Désindenter les lignes** | | French: the word of the programming courses, beside **Indenter les lignes**. |
| The groups of the command menu | **Move**, **Paint**, **Carry**, **Sense**, **Write**, **Colors**, **Control**, **Logic**, **Variables**, **Functions**, **Your names** | **Mouvement**, **Peinture**, **Objets**, **Capteurs**, **Affichage**, **Couleurs**, **Contrôle**, **Logique**, **Variables**, **Fonctions**, **Tes noms** | | French: nouns, as the categories of Scratch, which the learners know from middle school; *Contrôle* kept as Scratch names it, though *contrôler* is a false friend. |
| Going through the command menu with the arrows | *move* | *parcourir* | | In the line of its keys. French: never *déplacer*, the move being the robot’s. |
| Typing in the command menu | *type to search* | *taper pour filtrer* | | French: *filtrer*, shorter than *rechercher*, keeps the line of the keys within the menu in a window of 1,280 pixels. |
| The keys named by a word | **Shift**, **Enter**, **Esc**, **Space** | **Maj**, **Entrée**, **Échap**, **Espace** | | **Ctrl**, **Cmd**, **Alt** and **Tab** are the same in both. French: as French keyboards and software name them. |
| The panel that says who made Stepwise | **About Stepwise** | **À propos de Stepwise** | | From the signature of the title screen, the menu **Help**, and **About**, **À propos**, in the header of the home screen. *Made by Sylent*, *Créé par Sylent*. |
| Which Stepwise this is | *version* | *version* | | **Version 0.1.0** on the title screen, with the day the website was built in the panel **About Stepwise**. |
| How Stepwise is shared | *free software*, *Creative Commons* | *logiciel libre*, *licence Creative Commons* | | In the panel **About Stepwise**. French: *libre*, never *gratuit*, the other meaning of *free*; *licence*, with a *c*. |
| The reward of the whole game | *robot driving licence*, *licence* | *permis de conduire un robot*, *permis* | *diploma*, *certificate* | It says nowhere that it certifies something. French: never *licence*, which shares the program and its content. |
| Opening the panel of the licence, downloading its file | **Get my robot driving licence**, **Download my licence** | **Obtenir mon permis de conduire un robot**, **Télécharger mon permis** | | The two buttons say *my*, the title of the panel *your*: the learner acts, then Stepwise speaks. **Not now** (**Pas maintenant**) closes the panel, **Close** once the file is downloaded; **Cancel** turns the camera off. |
| The end of the path: the licence, and what is there until it is earned | **My licence**; *a gray card with a question mark*, whose tip is *Every level leads here.* | **Mon permis**; *un rectangle gris avec un point d’interrogation*, *Tous les niveaux mènent ici.* | | *My*, as on the two buttons. The gray card, which opens nothing, is named in the guide for the teachers alone. French: never *carte grise*, the registration document of a car. |
| The day the licence was earned, on its card | *Earned on* | *Obtenu le* | *Passed on* | *Passed* is a map; *to pass on* is also to die. |
| The photo on the licence, and what is done with it | *photo*, *camera*; **Choose a photo**, **Take a photo**, **Take the photo**, **Remove the photo**, **Zoom** | *photo*, *caméra*; **Choisir une photo**, **Prendre une photo**, **Prendre la photo**, **Retirer la photo**, **Zoom** | *picture*, *image*, *webcam* | **Take a photo** opens the camera, **Take the photo** takes it. No text says that the photo becomes a *manga*: it is a surprise. *Drag* the photo to *place* it, *move* it with the *arrow keys*. A text says *on the licence*: *card*, its drawing, is in the documents alone. French: *faire glisser*, *placer*, *déplacer*, *les flèches du clavier*; *sur le permis*, never *carte*, the map of a level. |
| Another program of the computer | *application* | *application* | *program*, *app* | A video call that holds the camera. A *program* is the one that the learner writes. |
| Having done every level, on the licence | *70 levels completed* | *70 niveaux réussis* | | On its ribbon alone; everywhere else, a level is *done*. |
| The panel of the settings | **Settings** | **Réglages** | | French: never *Paramètres*, the parameters of a function. |
| The two themes | **Day Desk**, **Night Desk** | **Jour**, **Nuit** | | French: two short and common words rather than a translation. |
| A sound setting turned off or on | **Off**, **On** | **Désactivés**, **Activés**; **Désactivée**, **Activée** | | French: agreed with *les sons* and *la musique*. |
| Taking away all the progress, the letters of a search, the session journal | *clear* | *effacer* | *delete* | **Clear all progress**, **Clear the search**, **Clear the journal…**; its events *are erased*. French: the verb of the eraser too; they never meet. |
| What writes down what happens in the game during a session with a class | *session journal*, *journal* | *journal de séance*, *journal* | *log*, *diary*, *tracking* | The journal *starts*, *runs*, is *full* and is *cleared*, which *turns it off*; it *writes down* what happens and *keeps* events. Its mark on the screens says **Journal** alone. French: it *démarre*, est *en cours*, est *plein* and *s’arrête* once cleared; it *note* what happens and *garde* events. |
| A time when a class plays with its teacher | *session* | *séance* | *lesson* | French: the word of the teachers; never *session*, the one of a computer. |
| One thing that the journal has written down | *event* | *événement* | *entry* | *128 events*. An *entry* is one of the manual. |
| Giving the journal as a file | *export* | *exporter* | *download*, *save* | **Export the journal**. The licence is *downloaded*, since the learner keeps it; the file of the journal is for someone else. |
| The page of a class, its card and its table | *Numbers of the class*; *Technical inspection*; **Progress and statistics** | *Chiffres de la classe*; *Contrôle technique*; **Progression et statistiques** | *results*, *ranking* | The address that the owner alone types (`/journal/class`). The robot is inspected, never the class. French: the *contrôle technique* of a vehicle, after its *permis*. |
| A file that the page does not count | *not counted* | *laissé de côté* | *left out*, *invalid*, *rejected* | *1 journal not counted: it was changed after its export.* A journal when the file is one, a file otherwise. English: never *left* beside a number, which also says how many remain; the documents write *left out*. |
| What the class inspects, one number at a time | *point*; **Inspect**, **Next point** | *point de contrôle*; **Contrôler**, **Point suivant** | *question*, *score* | Its clue is a part of a vehicle (*Engine*, *Gearbox*, *Brakes*), but for the last two, which lead to a name (*Hardest level*, *Most frequent breakdown*). A *breakdown*, French *panne*, is an *error* there alone. French: *point* never meets the one painted on the map; the report is the one of the *contrôle technique*, since *contrôle* alone is a test at school (the owner, 2027-01-01). |
| The film of the robot that parks, before the first point | *video*; **Skip the video**, **Replay from the start** | *vidéo*; **Passer la vidéo**, **Revoir depuis le début** | *film*, *animation*, *intro* | The word that everyone reads on a player. **Replay from the start** plays the whole inspection again, not the video alone. The documents say *film*. |
| What the robot says at the end of the inspection | *Thank you all for your attention!*, *Next time, take better care of me!*, *See you soon!* | *Merci pour votre attention !*, *La prochaine fois, prenez plus soin de moi !*, *À bientôt !* | | The robot speaks to the whole class, and the button is what the class answers, aloud: **Thank you!**, **We promise!**. French: *vous*, where the game says *tu* to a learner; the class answers **Merci à toi !**, **Promis !**. |
| The programs of a class, those refused by the checks included | *programs run* | *programmes lancés* | | French: *lancés* rather than *exécutés*, since a program refused runs no step (the owner, 2027-01-01); the command stays **Exécuter**. |
| Opening the manual, counted for a class | *visit to the manual* | *coup d’œil au manuel* | *look* | *Look at* belongs to the sensors. |
| A program that the learner stops before its end, counted for a class | *program stopped early* | *arrêt avant la fin* | *stop* | English: *stops* at the start of a line reads as a verb. |
| What tells a journal changed by hand | *fingerprint* | *empreinte* | *signature*, *key* | In the documents alone: the page says what happened, *it was changed after its export*. |
| The middle value of the times of a level | *median* | *médian* | *average* for a time | **Median time**: of the learners who finished the level, half took less. The programs of a learner are an average. |
| What a level brings | **New** | **Nouveautés**; **Nouveau** | | The column of the goal of a level; the mark of an element of the legend. French: two words for two uses, the title of a column and a mark, *Nouveau* written as French software writes its mark, whatever it marks. |

## Programming

| Thing | Word | French | Not | Note |
|---|---|---|---|---|
| What runs | *program* | *programme* | | In the panel **About Stepwise** alone, *the program* is Stepwise itself. |
| What the learner writes | *code* | *code* | | *your code*. |
| A line of the code or of the console | *line* | *ligne* | | A line of paint on the map is named with its color (*the red line*, see The map). French: a line, a block or a text *contient* what it holds; a cell *a* its item (*Une case a un seul objet à la fois.*). |
| What a line says to do | *instruction* | *instruction* | *statement* | *One instruction per line.* |
| A function that Stepwise gives (`forward()`) | *command* | *commande* | *built-in function* | Defined once in the manual: *a function that Stepwise gives*. French: *une fonction que Stepwise fournit*. |
| A word that Stepwise knows (`while`, `forward`, `red`) | *word of Stepwise* | *mot de Stepwise* | *keyword* | *`elif` is not a word of Stepwise.* *In your code, the words of Stepwise stay in English.* *Word of the language* in the documents alone: in a text, *the language* reads as English or French, since the row **Language** of the settings. French: *Dans ton code, les mots de Stepwise restent en anglais.* *Mot du langage* in the documents alone. |
| Lines indented under a line that ends with `:` | *block* | *bloc* | *body* | A block of code alone: never a part of the screen, nor a group of houses. A block in a block is the *inner* one, in the *outer* one, a loop too. French: blocks *s’imbriquent*, and one too deep is *trop imbriqué*; *intérieur*, *extérieur*. |
| The spaces at the start of a line | *indentation* | *indentation* | | *indented by four spaces*. French: *indentée de quatre espaces*, **Indenter les lignes**. |
| Text that the robot skips | *comment* | *commentaire* | | French: *le robot l’ignore*; a part of the program that a condition skips is *sautée*. |
| What the learner names | *name* | *nom* | | **Your names** in the command menu. French: **Tes noms**; *des lettres minuscules de a à z sans accent, des chiffres et `_`*, since a French learner reads *é* as a letter between them; `_` is a *tiret bas*, never *underscore* nor *tiret du 8*, the key of a French keyboard alone. |
| What a name holds, what a call gives | *value* | *valeur* | *argument*, *expression* | *A call gives one value for each parameter.* |
| A name that a function receives, running a function, lines named to run them again | *parameter*, *call*, *function* | *paramètre*, *appel*, *fonction* | *a call of* | *A call to `forward()`*: *of* is a trace of French. French: *un appel à `forward()`*. |
| Writing a function, giving a variable its first value | *define*, *declare* | *définir*, *déclarer* | | A function is defined, a variable declared. The French manual also says *créer*, once each, in the entries of `function` and `let`, for its search (decided on 2026-12-25). |
| What a function gives back | *return* | *renvoyer* | *tells*, for a number | *gives back* to explain it once, and for a number in a goal (*Measuring tape*); a sensor *tells whether* (*Is it even?*). *Tell* alone is to print (*Tell me how far*). French: never *retourner*, which also reads as the robot turning round (*se retourner*); a sensor *dit si* (*qui dit si son nombre est pair*). One exception, quoted once in the entry of `return` of the French manual, for its search, since many courses say it: *(on dit aussi « retourner une valeur »)* (the owner, 2026-12-25). |
| What an operation or a function gives | *result* | *résultat* | | |
| What decides whether a block runs | *condition* | *condition* | | A condition is *tested*: *checked* belongs to the checks before running. |
| `true` or `false` | *boolean* | *booléen* | | The errors say it: the manual defines it (Conditions). |
| The result of `and`, `or` or `not` for every value | *truth table* | *table de vérité* | | In Conditions. |
| `==`, `<`, `>`… | *comparison* | *comparaison* | | `<` is *smaller than*, `>` *greater than*. French: *inférieur à*, *supérieur à*, *ou égal à*, the words of the lessons of mathematics. |
| `+`, `:`, `(`… | *sign* | *signe* | *operator* | *A sign alone*. `and`, `or` and `not` are words of the language, never signs: a text that names both writes *a sign such as '+'* and *a word such as `if`*. A *character* is any one of a line; an *ordinary space*, the one of the space bar, against a character that only looks like one (a non-breaking space). French: *signe* never meets *panneau*, the sign of the map; *une espace ordinaire*, *une espace insécable*; a sign quoted alone takes the gender of its French name (*une ','*, *cette '('*, *un ':'*); `:` named in words is *le deux-points*, masculine and invariable; `and` and `or` *relient* two booleans, where `+` *met bout à bout* two texts, English *joins* both; `\` is a *barre oblique inversée*, never *antislash*. |
| A value between quotes | *text* | *texte* | *string* | French: never *chaîne*; `"` is a *guillemet*, the straight one of the code, never « », those of the interface; *guillemets doubles* against `'`, the *apostrophe*, the name of its key; `\n` writes a *retour à la ligne*. |
| `0`, `42`, `-7` | *number* | *nombre* | | The only numbers of version 1 are whole: *whole number* where the difference matters. `/` *rounds down*: `-7 / 2` is `-4`. French: *nombre entier*, *sans virgule*; `/` *arrondit vers le bas*, `%` gives the *reste*. |
| What a value is (number, text…) | *type* | *type* | *kind* | As `TypeError`. |
| A name that holds a value and may change | *variable* | *variable* | | |
| The lines outside any function | *main program* | *programme principal* | *top level* | |
| A block that runs again | *loop* | *boucle* | | One time through it: *each time*, or *round* for a noun; never *turn*, the robot's. French: *à chaque fois*, never *tour*, the robot’s quarter turn; `break` *quitte* the loop, as `return` the function. French: `repeat` and `while` *répètent* their block, where the block of an `if` *s’exécute*. |
| How many times a `repeat` runs | *count* | *nombre de fois* | *number* | The variable that counts, whose name the learner chooses, is *your count* in the hints: it becomes the count of a `repeat` (*As high as far*). French: the variable that counts, *ton compteur*. |
| What Stepwise says is wrong | *error* | *erreur* | | |
| What is wrong in the code | *mistake* | *erreur* | | *This program has two mistakes.* A *typo* is a mistake of a letter. French: *erreur* for the *error* that Stepwise says too, as everyday French has it (*faute* judges and sounds of school); a typo is a *faute de frappe*. |
| What Stepwise reads before running | *checks* | *vérifications* | | |

## Words to avoid

| Word | Why | Instead |
|---|---|---|
| *case* | A French learner reads *une case*, a cell. | *a situation*, *every pair of values*, *capitals or not* |
| *step*, for the robot | The status bar counts the steps of the program. | *cells*, *moves*; `distance` for a count of cells in a program |
| *turn*, for a loop | The robot turns. | *each time* |
| *left*, for *remaining*, near a direction | Read as the side. | *remain*, *still to do* |
| *flag*, as a verb | The red flag is a noun of the map. | *shows a red flag on* |
| *eventually*, *actually*, *location* | French false friends (`en.md` of the reviewer). | *in the end*, *in fact*, *place* |

## Words to avoid in French

| Word | Why | Instead |
|---|---|---|
| *tour*, for a loop | The robot turns a quarter turn. | *à chaque fois* |
| *pas*, for the robot | The status bar counts the steps of the program. | *cases*, *mouvements* |
| *ligne*, for the map | The lines are the ones of the code. | *rangée*; a line of paint named with its color |
| *retourner*, for a function | Also read as the robot turning round. | *renvoyer* |
| *chercher*, *regarder*, but for the sensors | The verbs of the sensors. | *voir dans le manuel*; in a hint, *observer* what the learner looks at, *repérer* a line or a cell among others |
| *niveau*, for a depth | The level is the one of the game. | *une profondeur de 50*, *trop imbriqué* |
| *langage*, for the interface | The language of the programs. | *langue* |
| *éditer*, *supporter*, *initier* | Anglicisms: to publish, to bear, to teach the first steps. | *modifier*, *accepter*, *lancer* |
| *s’il te plaît*, *désolé*, *oups*, *invalide*, *illégal* | As in English (Voice in [`docs/design-system.md`](design-system.md)); *désolé* agrees with Stepwise too. | the rule itself |
