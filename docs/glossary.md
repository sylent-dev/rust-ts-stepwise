# Glossary

One word for each thing that the texts of Stepwise name, so that a learner never takes two words for two things, nor one word for two things, and so that the translation has one word to translate. Read by whoever writes a text and by the reviewer of the texts (`i18n-reviewer`, see `docs/agents.md`), which checks the texts against it.

Drawn up at step 30a from the inventory of every English text, the interface, the errors, the levels, the manual, the starting codes and the guide for the teachers (2026-12-18). A thing that isn't here takes the word that the screen shows, then joins the glossary. The column *Not* lists the words that the texts used for the same thing, and that they no longer use. The French column comes with the translation, at step 31.

How a text is written (its voice, its capitals, its punctuation, its numbers) is in Messages in [`docs/design-system.md`](design-system.md).

## The screens

| Thing | Word | Not | Note |
|---|---|---|---|
| The first screen, with the name | *title screen* | | Its name, in the tip of the name of the home screen. |
| The screen of every level | **All levels** | | *home screen* in the documents alone. |
| The levels drawn on the home screen | *path* | | In the documents alone: the learner reads no name for it. |
| The screen of one level | *level* | | |
| The screen without a goal | *sandbox* | | |
| Where the learner writes | *the editor* | *the code*, for the place | *Leave the editor*, *the line under the cursor*. |
| The numbers of the lines, the padlocks, the breakpoints | *margin* | | |
| The bar under the editor | *status bar* | | |
| The bar at the top | *header* | | |
| A tab of the screen | *tab* | | The maps, **Console**, **Variables**. The character is the *tab character*, the key **Tab**, the tab of the browser the *browser tab*. |
| What the elements of the map mean | *legend* | | **Legend of the map**, **New elements**. |
| Where the program writes | *console* | | A program *writes in the console*. |
| The names of the program and their values | **Variables** | | The name of its tab. |
| What the level asks | *goal* | | The text of the task in its bubble, and each condition that the run checks (*The goal is not met*). |
| The help earned by trying | *hint* | | |
| The help of the language | *manual*, *section*, *entry*, *example* | | The drawer beside the editor is *the manual* too. |
| Finding the word at the cursor in the manual (F1, Ctrl+click) | *look up* | | **Look up in the manual**: the verb of a dictionary, which never meets those of the sensors (*look*, *look at*, *look for*). |
| The list of the words, opened with Ctrl+Space | **Commands** | | *No command found with “pizza”.* |
| The panel after a level done | *success panel* | | In the documents alone. |
| The language of the interface (English, French) | *language* | | The row **Language** of the settings, each language named in its own language (**English**, **Français**). Never the language of the programs, which a text names *Stepwise*: *a word of Stepwise*. |

## The map

| Thing | Word | Not | Note |
|---|---|---|---|
| One of the grounds of a level, up to three | *map* | *variant* | *variant* in the code and the documents alone. |
| The squares of the map | *grid* | | |
| One square of the grid | *cell* | *tile*, *square*, *case*, *box* | |
| Where the robot can go | *floor* | | |
| Where it cannot go | *wall* | | The *edge of the map* counts as a wall. |
| A cell that the robot can move into | *free cell* | *floor cell*, *clear* | What `front_is_clear()` tests: a floor cell, inside the map. Defined once in the manual, since *free* also reads *at no cost*. |
| A line of cells across the map | *row* | | A *column* is the one of the editor (the 80th column). |
| What the brush leaves on a cell | *paint* | | |
| Its tint, and the value that names it (`red`) | *color* | | What a sensor of color is given is *the color given*: *`true` when the robot’s cell has the color given*. |
| The joint drawn between two painted cells | *painted passage* | *stroke* | |
| What the robot carries | *item* | | |
| Where an item must lie | *slot* | | *Item slot* in the legend. |
| A sign of a goal on the map | *mark* | | Never a cell painted before the run: *the blue cell*. |
| The mark where the robot must end | *the square* | *Where to stand*, *the right place* | The word that the goals use from the first level; **Square** in the legend (decided on 2026-12-18). A square painted on the map is named with its color and its side: *a yellow square of side four*. |
| A cell to paint | *paint to do* | | |
| A goal that a run missed | *red flag* | *the map flags* | A noun: *the cells with a red flag*. |
| A step of a staircase | *stair* | *step* | *Step* is the one of the program. Its top is named by what stands there, *the square at the top*: *landing* is rare. |
| A long straight hall, a narrow way that turns, a room as wide as deep | *hall*, *corridor*, *room* | | |
| A way that opens on a side of a hall | *street* | *turning* | *Street lights*: *turning* is British. |
| A line of paint to follow | *the red line*, *a line in yellow and blue* | *path*, *the line* alone | Named with its color, since *line* alone is one of the code. The titles keep *path* (*Take the red path*). |
| A straight band of paint of one color over several cells | *stripe* | | *The flag*, *New record!*. One cell alone is a *dot*. |
| A cell painted alone, which the map draws round | *dot* | *stripe* | The word of the titles *Blue dots* and *Red and yellow dots*; *the yellow and blue dots* of *Garland*. |
| Paint that turns around itself and grows | *spiral* | | *the tight spiral* of *Cinnamon roll*, against the one of *Bigger and bigger*. |
| A cell of a hall with a wall on each side | *door* | | Defined by the goal of *Blue doors*. The robot stands *in* a door (*Stop in the third door*). A cell painted before the run is named with its color (*the red cell* of *Escape the maze*), never a door. |
| A painted cell that turns or stops the robot | *sign* | | Set by the title *Follow the signs*. A *sign* is also `+` or `:` (see Programming): the two never meet in a level. |
| A gap in a wall | *opening* | *passage* | |
| The rising and falling ground of *Big waves* | *wave* | | The robot *crosses* the waves, never *rides* them. The underline of an error is a *wavy line*. |

## The robot

| Thing | Word | Not | Note |
|---|---|---|---|
| The character of the game | *the robot* | | It, never he nor she. |
| Where it carries an item | *bay* | | *the bay at its back*. |
| What paints, what erases | *brush*, *eraser* | | |
| One move forward or one quarter turn | *move* | *step* | The group **Move** of the commands. |
| Its turns | *a quarter turn to its left*, *to its right* | *to the left* | Its own left: the robot may face down. |
| The sides of the screen | *up*, *down*, *left*, *right* | *east*, *north* | The compass belongs to the level files alone. |
| Taking, leaving, holding an item | *pick up*, *drop*, *carry* | | |
| Meeting a wall | *bump into* | *meet* | |
| Taking paint away | *erase* | *remove*, *take away* | The verb of `start_erasing()`. |
| What tells the robot what is around it | *sensor* | | Its verbs: *look*, *look at*, *look for* (*Look and decide*); never *read*, *ask* nor *see*. A function of the learner that gives `true` or `false` is *a sensor of your own*. |

## Running

| Thing | Word | Not | Note |
|---|---|---|---|
| Running the program from the start | **Run**; *a run* | | The command in bold, the noun plain. |
| Stopping, going on | **Pause**, **Resume** | | *Resume* is a French false friend (*résumer*): see its translation. |
| One instruction run | *step* | | **Step**, *58 steps*, *steps per second*. Never the robot's way (*cells*) nor a stair. |
| Putting the map back | **Reset** | | The code stays. |
| The code a level starts with | *starting code* | | **Restore starting code…** |
| Where a run pauses | *breakpoint* | | |
| A goal reached, a map that passed, a level that every map passed | *met*, *passed*, *done* | *finished* | *Level 18 done!* *Finish* is the verb of the screen (*Finish 3. The long way to unlock this level.*); the state is *done*. |

## Progress

| Thing | Word | Not | Note |
|---|---|---|---|
| A stage of the game | *level* | | Never the depth of blocks in blocks: *nests 6 deep*. |
| A group of levels | *chapter* | | |
| The state of a level | *open*, *locked* | | **Unlock** with a level code. A screen reader hears *to play* for an open stone of the path, where *open* alone would sound like an order. |
| The two words that open a level (`GREEN-OWL`) | *level code* | | *code* alone in the field of a locked level, where nothing else is a code. |
| What the browser keeps | *progress* | | |

## Programming

| Thing | Word | Not | Note |
|---|---|---|---|
| What runs | *program* | | |
| What the learner writes | *code* | | *your code*. |
| A line of the code or of the console | *line* | | A line of paint on the map is named with its color (*the red line*, see The map). |
| What a line says to do | *instruction* | *statement* | *One instruction per line.* |
| A function that Stepwise gives (`forward()`) | *command* | *built-in function* | Defined once in the manual: *a function that Stepwise gives*. |
| A word that Stepwise knows (`while`, `forward`, `red`) | *word of Stepwise* | *keyword* | *`elif` is not a word of Stepwise.* *In your code, the words of Stepwise stay in English.* *Word of the language* in the documents alone: in a text, *the language* reads as English or French, since the row **Language** of the settings. |
| Lines indented under a line that ends with `:` | *block* | *body* | A block of code alone: never a part of the screen, nor a group of houses. |
| The spaces at the start of a line | *indentation* | | *indented by four spaces*. |
| Text that the robot skips | *comment* | | |
| What the learner names | *name* | | **Your names** in the command menu. |
| What a name holds, what a call gives | *value* | *argument*, *expression* | *A call gives one value for each parameter.* |
| A name that a function receives, running a function, lines named to run them again | *parameter*, *call*, *function* | *a call of* | *A call to `forward()`*: *of* is a trace of French. |
| Writing a function, giving a variable its first value | *define*, *declare* | | A function is defined, a variable declared. |
| What a function gives back | *return* | *tells*, for a number | *gives back* to explain it once, and for a number in a goal (*Measuring tape*); a sensor *tells whether* (*Is it even?*). *Tell* alone is to print (*Tell me how far*). |
| What an operation or a function gives | *result* | | |
| What decides whether a block runs | *condition* | | A condition is *tested*: *checked* belongs to the checks before running. |
| `true` or `false` | *boolean* | | The errors say it: the manual defines it (Conditions). |
| `==`, `<`, `>`… | *comparison* | | |
| `+`, `:`, `(`… | *sign* | *operator* | *A sign alone*. `and`, `or` and `not` are words of the language, never signs: a text that names both writes *a sign such as '+'* and *a word such as `if`*. A *character* is any one of a line; an *ordinary space*, the one of the space bar, against a character that only looks like one (a non-breaking space). |
| A value between quotes | *text* | *string* | |
| `0`, `42`, `-7` | *number* | | The only numbers of version 1 are whole: *whole number* where the difference matters. `/` *rounds down*: `-7 / 2` is `-4`. |
| What a value is (number, text…) | *type* | *kind* | As `TypeError`. |
| A name that holds a value and may change | *variable* | | |
| The lines outside any function | *main program* | *top level* | |
| A block that runs again | *loop* | | One time through it: *each time*, or *round* for a noun; never *turn*, the robot's. |
| How many times a `repeat` runs | *count* | *number* | The variable that counts, whose name the learner chooses, is *your count* in the hints: it becomes the count of a `repeat` (*As high as far*). |
| What Stepwise says is wrong | *error* | | |
| What is wrong in the code | *mistake* | | *This program has two mistakes.* A *typo* is a mistake of a letter. |
| What Stepwise reads before running | *checks* | | |

## Words to avoid

| Word | Why | Instead |
|---|---|---|
| *case* | A French learner reads *une case*, a cell. | *a situation*, *every pair of values*, *capitals or not* |
| *step*, for the robot | The status bar counts the steps of the program. | *cells*, *moves*; `distance` for a count of cells in a program |
| *turn*, for a loop | The robot turns. | *each time* |
| *left*, for *remaining*, near a direction | Read as the side. | *remain*, *still to do* |
| *flag*, as a verb | The red flag is a noun of the map. | *shows a red flag on* |
| *eventually*, *actually*, *location* | French false friends (`en.md` of the reviewer). | *in the end*, *in fact*, *place* |
