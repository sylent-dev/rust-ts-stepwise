# Design system

The visual choices of the interface, written once as named tokens, so that the application and its future screens stay consistent. The principles they follow are in [specs.md](../specs.md#design-principles).

- The mock-up, [`docs/mockups/interface.html`](mockups/interface.html), is the reference of the interface. Its blocks use nothing else than these tokens.
- The tokens are CSS variables, written once, in the application: [`web/src/lib/styles/tokens.css`](../web/src/lib/styles/tokens.css) imports one file per kind (`colors.css`, `typography.css`, `spacing.css` with the radii, `layout.css`, `motion.css`). The mock-up loads that same file, as it loads the fonts, so that a value changes in one place and the two never drift apart (decided on 2026-11-17).
- The map isn't part of it: its shades are those of [Look of the world](../specs.md#look-of-the-world), the same in both themes. Most of them are in the drawings of the world elements; the few that the map draws itself, and the robot where the interface draws its face, are tokens shared by both themes.

## Colors

Two themes, chosen in the settings: **Day Desk**, light, by default, and **Night Desk**, dark. The zones of a screen meet without any line, each in its own tone; color is kept for what carries a meaning.

### Names

- A token names a role, never a shade: `--error`, not `--red`.
- `--on-<role>` is the text and the icons drawn on the fill `<role>`.
- `--<role>-soft` is the pale tone of a role, a background under the text of the page.
- `--<role>-hover` is the role under the pointer.
- `--<role>-text` is the role as a text on a zone, when its fill can't be read as a text there.
- A token that both themes share is written once.
- A part of the interface with tones of its own keeps them under its name: `--code-…`, `--goal-…`, `--home-…`.
- Each theme tells the browser whether it is light or dark (`color-scheme`), so that what the browser draws itself follows it: a native control, the list it opens, a field. Without it, a native button of Night Desk kept its light fill under the light text of the theme (seen on the bench of the animations, step 14d, 2026-11-19).

### Shared by both themes

| Token | Value | Role |
|---|---|---|
| `--accent` | `--paint-yellow` | The amber of the yellow paint, what to do: the main button of a screen (**Let's go**, **Play**), **Run**, the path of the home screen, the state *Paused*; and where the learner is on a page (the line of the part in view in the column of the manual, the thumb of a scroll bar). |
| `--accent-hover` | `#ffd25e` | A main button under the pointer. |
| `--on-accent-weak` | `#3a4250` | A quiet icon on the amber: the magnifier of the search. |
| `--new` | `#3fc3ff` | The cyan of the eyes of the robot, what is new: the title *New* of a goal, the dot of **Legend**, the label *New* of the legend. |
| `--passed` | `#5fd0b0` | The teal of the item, what has passed: a level done, a map passed, the status bar once a map has passed, the progress under the header. It is the only color of what has passed: a green of its own for the progress and the console was rejected, two greens side by side that didn't go together (decided on 2026-11-16). |
| `--on-passed` | `#222935` | The text on the teal, the ink of the world. |
| `--passed-soft` | `--passed` at 28 % over `--band` | The tab of a map that has passed, on the level screen and on the home screen. |
| `--manual-column` | `--text` at 2 % over `--band` | The column of the pictures in the drawer of the manual, behind its search too (tuned by the owner on the mock-up, 2026-12-31). |
| `--picture-main`, `--picture-second`, `--picture-key`, `--picture-outline` | `--weak`; `--weak` at 45 %; `--text` at 55 % over `--weak`; `--weak` at 60 % | The inks of the picture of a section of the manual: the drawing, what comes second in it, the piece that says the idea, the outline. The picture of the section read, and the one under the pointer or the keyboard, take `--accent-text` for all of them, without a gray behind it. |
| `--picture-second-lit` | `--accent-text` at 45 % | What comes second in a picture all in amber. |
| `--danger` | `--paint-red` | The red of the paint, what can't be undone: **Clear all progress** as it fills, the main button of a confirmation (**Restore starting code**). Also the cross on the corner of the photo of the licence, under the pointer. |
| `--on-danger` | `#ffffff` | The text on it. |
| `--chosen` | `--text` | What is chosen in a list is filled with the color of the text: the theme in the settings, a command. |
| `--veil` | `#0007` | The veil over the screen under a panel. |
| `--shade` | `#0001` | A light shade under the pointer, on a colored zone: the **×** of the banner and of the offer of the hint. |
| `--drawer-shadow` | `-12px 0 34px #22293530` | The shadow of the drawer of the manual on the screen. |
| `--offer-robot-shadow` | `drop-shadow(0 2px 4px #00000040)` | The shadow of the head of the robot that offers the hint, which stands over the code. |
| `--goal-link` | `#5d687a` | A link of the goal (**Show hint**, **Read the manual**), which the legend takes for *The map in the manual*: a slate, the one of the walls until they turned graphite (step 32), kept by the owner on 2026-12-23, on the mock-up. Set aside: the graphite of the walls, lost on the bubble of Night Desk and heavier than a second link should be in Day Desk, and one color per theme (the class `goal-link`, `web/src/lib/styles/goal-link.css`). |
| `--goal-link-hover` | `#6b778a` | The same under the pointer. |
| `--on-goal-link`, `--on-goal-side` | `#ffffff` | The text on a link of the goal, and on its dark side. |
| `--goal-side-veil` | `#ffffff1a` | A veil of `--on-goal-side` at 10% on the dark side of a goal, the column **New**, the same in both themes, as the side is dark in both: the chip of a word of the language (see Code in a message), and the fill of the cross under the pointer when it lies there. |
| `--goal-side-key-edge` | `#ffffff59` | The edge of the cap of a key on the dark side of a goal, `--on-goal-side` at 35%. |
| `--goal-side-weak` | `#ffffffa6` | What comes second on the dark side of a goal, `--on-goal-side` at 65%: the `+` between two caps. |
| `--goal-side-line` | `#ffffff33` | The thin line between the words of the language and the commands of the screen on the dark side of a goal, `--on-goal-side` at 20%. |
| `--goal-side-link` | `--accent` | A word of the language on the dark side of a goal, a link to its entry of the manual: the amber of a link of the manual on a dark ground, `--on-goal-side` under the pointer (chosen by the owner on 2026-12-12, at step 22e2, on the mock-up). Set aside: its chip lighter under the pointer, as the links under the goal, and a line under the word under the pointer. |
| `--licence-card`, `--licence-weak`, `--licence-line`, `--licence-chip`, `--licence-band`, `--licence-shadow` | `#ffffff`, `#5c6675`, `#98a3b2`, `#e3e7ec`, `#eceff3`, `#22293555` | The [robot driving licence](../specs.md#robot-driving-licence), a sheet of paper: its card, its labels, the dotted line to write a name on, the words that the learner drives with and the paper of a photo, the band of its last two lines, and the shadow of the card on the sheet. Its dark is `--world-ink`, its yellow `--accent`. |
| `--stage`, `--stage-weak`, `--stage-line`, `--stage-here`, `--stage-shadow-near`, `--stage-shadow-far` | `#ffffff`, `#5b6675`, `#22293529`, `#22293573`, `#3a557033`, `#3a55704d` | What is projected to a class, the [numbers of the class](../specs.md#numbers-of-the-class), white in both themes as the wall it is projected on: the stage and its card, what comes second there, a line of the report and a stroke of the progress, the stroke of the point shown, the two shadows of the card. Its dark is `--world-ink`, its yellow `--accent`. |
| `--garage-wall`, `--garage-shutter`, `--garage-slab`, `--garage-line`, `--garage-sun`, `--garage-shade`, `--garage-shadow` | `#e3e8ee`, `#d5dbe3`, `#f4f6f8`, `#d0d8e2`, `#fffcf2`, `#1f54b8`, `#3a5570` | The garage of the film projected to a class, drawn on a canvas in the light of its sun: its wall, its shutter, the slab of the map that it stands on and its lines, the floor in the sun, what the sun leaves dark (at 13%), and the shadow of the slab on the white of the stage. Its ink is `--world-ink`; the colors of the robot are in its drawing. |
| `--world-ink` | `#222935` | The ink of the world: the dark of the robot, where the interface draws its face (the level to play on the home screen, the map shown), and what the map draws, translucent, over its ground: the checkerboard of its floor, its lines every five cells, the lines and the darker cells of its walls and their shadow. |
| `--robot-body`, `--robot-eyes`, `--robot-eyes-dim` | `#ffffff`, `#3fc3ff`, `#7d8798` | The other shades of the robot. The white of its body, translucent, also makes the lighter cells of the walls. The gray of the dimmed eyes is also the ring of the eraser put down. |
| `--paint-red`, `--paint-yellow`, `--paint-blue` | `#dc2f34`, `#ffb300`, `#2459d6` | The three paints, each named as a program names it, which the map draws as strokes. |
| `--floor` | `#f4f6f8` | The floor of the map under the corners of the walls, the color of its drawing (`floor.svg`). |
| `--wall`, `--wall-rim`, `--wall-front` | `#444c5a`, `#717782`, `#2b313c` | The walls, which the map draws itself: their top, its light rim and their front. |

### Zones

| Token | Day Desk | Night Desk | Role |
|---|---|---|---|
| `--app-bg` | `#c9d0d9` | `#39424f` | The window, behind its blocks. |
| `--band` | `#eceff3` | `#171b21` | The header, the status bar, the rows of tabs, the sides of the manual and its examples of code, the bubble of its robot on a large screen; the columns of a table of the manual that hold a result, apart from the values they come from. |
| `--band-hover` | `#dde2e8` | `#2a313b` | A button of a band under the pointer; **All levels** at rest along the bottom of the success panel, so that it stands apart from **Stay on this level**, in `--band`, without a line between them (decided on 2026-12-05). |
| `--surface` | `#fafbfc` | `#1e232b` | The editor and the content of a screen. |
| `--hover` | `#e4e8ed` | `#333b47` | A row under the pointer, on a surface or in what opens over the screen; in a menu, the row chosen with the keys, the row of the screen already shown, lit as if already chosen, and the row whose choices show beside it; a thin line between two rows, and the one at the 80th column of the editor; the fill of the pair of parentheses at the cursor; the track of a scroll bar; the console under the map of an example of the manual, and the side of its map, the map centered in it when the code is taller (decided by the owner on 2026-12-09, over the grey of the code, so that the map reads apart from it); every line of a table of the manual: under a row, under the headings, before the columns of a result, and its frame (the owner, 2026-12-09: one line alone, the `--weak` of the frame stood out). |
| `--map-block` | `#d3d8df` | `#262c35` | The block around the map, darker than the map in Day Desk so that it stands out. |
| `--map-shadow` | `0 8px 26px #22293540` | `0 10px 34px #0008` | The shadow of the map on its block. |
| `--field` | `#e4e8ee` | `#14181e` | A field to type in: the search of the manual, the code of a level. |
| `--pop` | `#ffffff` | `#272e38` | What opens over the screen: a menu, a bubble, a panel. |
| `--pop-border` | `1px solid #c3cad3` | `1px solid #434d5c` | Its edge. |
| `--pop-shadow` | `0 14px 40px #22293540` | `0 14px 40px #0009` | Its shadow. |

### Texts

| Token | Day Desk | Night Desk | Role |
|---|---|---|---|
| `--text` | `#1b2028` | `#e8ecf1` | Everything that is read, the code included. |
| `--weak` | `#5c6675` | `#98a3b2` | What comes second: a sentence under a title, a tab that isn't shown, a shortcut. |
| `--on-status` | `#4f5968` | `#a7b1bf` | The text of the status bar. |
| `--gutter-text` | `#939daa` | `#677282` | The line numbers; the frame of the pair of parentheses at the cursor. |

### Controls

| Token | Day Desk | Night Desk | Role |
|---|---|---|---|
| `--control` | `#ffffff` | `#2f3641` | The controls that float over the editor, **Step** and **Reset**; the main one, **Run** or **Pause**, is in amber. ■ in the corner of an example of the manual. |
| `--control-shadow` | `0 1px 5px #22293538` | `0 2px 8px #0006` | Their shadow, the one of a main button too. |
| `--chip` | `#e3e7ec` | `#2f3641` | A button with a text that isn't the main one (**Legend**, a map of the home screen, **Cancel**, **Not now** beside the main button of the licence), the track of a choice between two values. |
| `--on-chosen` | `#f6f7f9` | `#171b21` | The text on `--chosen`. |
| `--chosen-soft` | `#d3d9e1` | `#2f3641` | The quiet tone of what is shown or pointed: the tab shown, the section open in the manual, the category chosen in the command menu, the call in progress, a message of the console under the pointer, the result of the search chosen for the keyboard (chosen by the owner on 2026-12-10, over `--chosen`, too strong among the results). |
| `--idle` | `#c3cad3` | `#4b5564` | A map not passed yet, under a level of the home screen. |
| `--progress-track` | `#dde2e8` | `#2a313b` | The track of the progress, under the header. |

- The shortcut of a command is written beside it in `--weak`, at `--size-small`, in the font of the interface: its keys from the ones held to the last, a `+` between two of them (`Ctrl+Shift+Z`). An arrow key is drawn, at 13 pixels, as the arrow printed on its key: the character `↑` reads as a circumflex accent at that size.
- A row of a menu whose command can't run now is greyed: its text and its shortcut in `--weak`, the whole row at 55% of opacity, a value of the mock-up tuned by eye, in both themes. It never fills, under the pointer nor when it was greyed while lit, the focus still on it, and the keys skip it. Greyed means *not now*, never *not yet built* (see `roadmap.md`).
- What ends a row of a menu in place of a shortcut is an icon of 12 pixels in `--weak`: the arrow of a row that opens its choices beside it (**Speed**), the check of the choice in use.
- A main button that can't act now, **Take the photo** until the learner allows the camera, loses its amber: `--weak` on `--band`, and no robot crosses it. It keeps the focus of the keyboard, so that Enter works as soon as it can act.
- The three controls of a program are squares of `--control-side`, their icon of 20 pixels in `--text`, `--space-12` from the corner of the code and `--space-8` apart. **Run**, **Pause** or **Resume** is the main one, in `--accent`, `--accent-hover` under the pointer as a main button; **Step** and **Reset** keep their fill there, as in the mock-up, where their tip answers the pointer. Greyed (**Step** while the program runs), a control fades its icon to 35% and never fills, its tip as it is. While the learner types, the three stand at 30% of opacity, whole again once the mouse moves or the keyboard reaches one: values of the mock-up tuned by eye (decided on 2026-11-22).
- A control names itself in a tip of its own, there at once under the pointer and under the keyboard, `--space-8` above it and against its right edge, as what opens over the screen (`--pop`, `--pop-border`, `--pop-shadow`): its name in the strong weight, its shortcut after it in `--weak` at `--size-small`, and under them, for **Reset**, its sentence in `--weak` at `--size-small`. The pointer may rest on the tip, the room between them included, and a click there presses nothing; Escape puts it away until the pointer and the keyboard have left the control, as the tip of the browser (WCAG 1.4.13; from the review of step 17c).
- In the corner of the code of an example of the manual, one button of 32 pixels, its icon of 14, `--space-8` from the corner, as in the mock-up, where a control of the level screen would cover the code of a short example: ▶ in `--accent` while the example rests or has ended, ■ in `--control` while it plays, one button whose icon changes so that the keyboard stays on it; it names itself in the tip of the browser, having no shortcut.

### States

| Token | Day Desk | Night Desk | Role |
|---|---|---|---|
| `--on-accent` | `#1b2028` | `#171b21` | The text on the amber. |
| `--accent-soft` | `#fff0c7` | `#4a3c17` | A warning that isn't an error: the banner of the storage; a variable that has just changed; the two buttons along the bottom of the success panel under the pointer, a hint of the main button above them, so that neither takes the tone of the other (decided on 2026-12-05); **Not now**, beside the main button of the licence, in the same way. |
| `--accent-text` | `#8a5a00` | `#ffb300` | The amber as a text: the state in the status bar, the mark of the next line in the margin, **Read the manual** under an error (the class `error-link`), a link of a sentence of the manual, in the strong weight and without a line under it, `--text` under the pointer, as the links of the offer (decided by the owner on 2026-12-09). A link made of a word of code, whose weight is already the strong one, is told from the code beside it by its color alone, and under the pointer is plain code: chosen by the owner on the same day, on the mock-up, knowing that its amber stands at 2.8:1 from `--text` in Day Desk and 1.5:1 in Night Desk, under the 3:1 that a color alone needs (WCAG 1.4.1, from the code review of step 22c1; see the contrast in the [backlog](backlog.md)). Set aside: a line under it, a dotted line, an amber chip. |
| `--mark` | `#ffe9ad` | `#4a3c17` | The flash of the place reached in the manual. |
| `--found` | `--accent` at 40 % | `--accent` at 25 % | Behind the letters that the search of the manual found, which keep the color of their text (that of the name, in the quieter sentence of a text found): an amber that lets the gray under it through, the band of the column or the gray of the result chosen (chosen by the owner on 2026-12-10, on sliders, over the amber of the accent behind dark letters, too loud in a list of results). |
| `--error` | `#bf2f3a` | `#ff7b7b` | An error: its line in the console, its underline, the status bar once a run has failed. |
| `--on-error` | `#ffffff` | `#171b21` | The text on it. |
| `--error-soft` | `#fbe5e6` | `#47262c` | The line of an error in the editor. |
| `--passed-text` | `#09795f` | `#5fd0b0` | The teal as a text: *Map 1 passed* in the console, a code that opens a level, the level done of the success panel. |

### Editor and code

| Token | Day Desk | Night Desk | Role |
|---|---|---|---|
| `--current` | `#ffe9ad` | `#413a23` | The line of the next step. |
| `--breakpoint` | `#cf3a44` | `#ff7b7b` | A breakpoint in the margin. |
| `--select` | `#bcd4f5` | `#3a5274` | The selection. |
| `--code-comment` | `#6e7a8a` | `#8490a0` | A comment. |
| `--code-keyword` | `#2d5cc2` | `#8fb8ff` | A word of the language: `if`, `while`, `function`, `let`. |
| `--code-function` | `#09795f` | `#68d8bb` | The name of a function, built-in or defined by the learner. |
| `--code-string` | `#8f5f06` | `#ffd27a` | A text between quotes. |
| `--code-number` | `#b34c1c` | `#ffa98a` | A number, `true`, `false`, a color. |
| `--code-chip` | `#1b20281a` | `#e8ecf11a` | The chip of the code in a sentence in Manrope: a veil of `--text` at 10%, lighter on Night Desk and darker on Day Desk, which reads on every panel (see Code in a message); the words under *# You used* on the success panel, each in its color of the editor. |

- The line of the next step is lit on the whole width of the code and of its margin, in `--current`, its number in `--text` in the strong weight of the code, and the arrow of 13 pixels in `--accent-text` in the margin, `--space-6` from its edge; the line where an error stopped the program the same way, in `--error-soft`, its number and its cross in `--error`. The marks take the first 21 pixels of the margin of 52, before the numbers (decided on 2026-11-22, as in the mock-up).
- The pair of parentheses that the cursor touches is lit while the keyboard is in the code: each on `--hover`, in a frame of 1 pixel in `--gutter-text` drawn inside the place of its character, so that nothing moves around it (decided on 2026-11-21, tried in the editor; section *Shortcuts of comfort of the editor* of the mock-up). A parenthesis without its match takes no look: the checks underline it.
- The three underlines of the editor differ by their shape, and not only by their color: a wave in `--error` under an error, a thin line in `--text` under the name pointed with Ctrl held, dots in `--weak` under the end of a line past 80 characters. An error where something is missing, at the end of a line, has no stretch of its own: its wave is one character wide, just after the place, where the missing piece would go (decided on 2026-11-22). What an underline says shows under its line while the pointer rests on it, in the bubble of the mock-up, the sentence of what happened in extra-bold and the rule under it; several underlines at one place say theirs one under the other.
- The wave stays under an error (decided on 2026-11-17, compared in tabs of the mock-up): an error is what must catch the eye first, the wave is read without its color, and the learner finds it in every code editor. Rejected: squares and dots, read as the dots of a long line but for their color; dashes, which say *more on hover* as on a web page; a straight line, too close to the one of Ctrl; a soft red behind the word, the tone of the line of an error while running.

### Goal and home screen

| Token | Day Desk | Night Desk | Role |
|---|---|---|---|
| `--goal-side` | `#222935` | `#12161c` | The dark side of a goal, which lists what is new; dark in both themes, so that the cyan reads on it. |
| `--goal-bubble` | `#eceff3` | `#1d222a` | The bubble of the title of a goal, said by the robot, and the block of its hint once shown (decided on 2026-12-02); the block *# You used* of the success panel. |
| `--offer` | `--accent-soft` | `--goal-side` | The bubble of the words of the robot that offers the hint: pale amber in Day Desk, the dark of the side of a goal in Night Desk, without a solid border, only the fading edge of `--offer-edge` (decided on 2026-12-02, on the mock-up). |
| `--on-offer` | `--text` | `--on-goal-side` | Its words. |
| `--offer-link`, `--offer-link-hover` | `--accent-text`, `--text` | `--accent`, `--accent-hover` | The words of the offer that are its links: the amber of a text where the amber of **Let's go** wouldn't read, in the strong weight, without a line under them. |
| `--offer-edge` | `#8a5a0040` | `#ffffff40` | The edge of 1 pixel of its bubble, at 25 % of its color, strongest beside the robot and gone at 60 % of the width, tuned by the owner with sliders on the mock-up. |
| `--home-ground` | `#e1e5ea` | `#262c35` | The ground under the path of the levels, and of the title screen. In Day Desk, a gray of its own, darker than the floor of the map, whose color it had until the floor turned nearly white (step 32): kept by the owner on 2026-12-23, on the mock-up, since the header, the bands and the panel stand out best on it. Set aside: the floor of the map under white bands, which hardly show there, or under gray ones, and a gray halfway, where the header melts into the ground. The class `home-ground` (`web/src/lib/styles/ground.css`) draws it with its grid, cells of 40 pixels. |
| `--home-line` | `#cad1da` | `#36404d` | Its grid, drawn at half strength. |
| `--home-five` | `#22293520` | `#ffffff14` | Its line every five cells. |
| `--home-band` | `#ffffff8c` | `#1e232bd9` | The band of a chapter, which lets the ground show through. |
| `--home-rim` | `#f1f3f6` | `#20252d` | The solid edge that detaches a level and its maps from the path. |
| `--home-tile-shown` | `#cdd4dc` | `#465060` | The map shown, among the maps of a level in its panel. |
| `--home-locked` | `#eceff3` | `#2a303a` | A map of a level that is locked, in its panel. |
| `--home-locked-stone` | `#dadee4` | `#363d49` | A level that is locked, on the path, and the licence at its end until it is earned. |

### Truth tables of the manual

The truth tables of *Conditions* are tables of a textbook, in a frame (chosen by the owner on 2026-12-09, on the mock-up, among fifteen styles): one line alone draws them, of `--hover`, one pixel wide, under each row, under the headings, before the columns that hold a result and around the table (the owner, 2026-12-09, over a frame, a line under the headings and a stroke two pixels wide before the results, in `--weak`, which stood out); the headings in `--weak` in the strong weight, the cells of a result on `--band`, the words of code without a chip; `true` in `--accent-text` in the extra-bold weight of the code, `false` in `--weak` in the weight of the text, so that the pattern of each operator shows at a glance. Set aside: the same table without a frame, or in a frame with rounded corners, the tables on a card with their headings on a band, alone or with the colors of `true` and `false`, the values on chips with every other row on a band, the results on amber, the values as pills, as lamps or as tiles of the map, each row written as a line of code, and, for the fun of exploring, two switches that light the results, the circuits of `and`, `or` and `not`, and their Venn diagrams (see the [backlog](backlog.md)).

### Tables to look things up in the manual

The table under the lead of *Conventions*, a row per convention, is a table to look things up, not a truth table (chosen by the owner on 2026-12-10, on the mock-up): across the width of the text, its cells on the left, the first one of each row heading it, on `--band`, a link to its part; the other cells in `--text`, *Yes* and *No* above all, which carry what the row says; the headings and the one line of `--hover` as the truth tables. The table of the families of *Errors* looks the same, its column *Found* in `--text` too (the owner, 2026-12-10, over `--weak` on the mock-up), its last cell listing the common errors of the family one under the other, each a link to its entry.

### Common errors of the manual

A common error of *Errors* is an entry as a command of *Commands*: its name in the margin, in the font of the text in the strong weight at `--size-lead`, its words of code in the extra-bold weight of the code without a chip (*A missing `:`*); beside it, what it is about, its example, then its fix in a sentence (decided by the owner on 2026-12-09, on the mock-up). A tab in the code of an example is as wide as the four spaces of the editor, counted from the code rather than from the number of its line.

### Examples of the manual with an error

An example of *Errors* shows its error as the level screen does, in small (decided by the owner on 2026-12-09, on the mock-up): its console across its whole width, under its code and its map, so that the two sentences of the error read in full, each error on two columns, its line (`Ln 2`) five characters wide in `--error` and in the strong weight of the code, then its family in the class `error-family` and its sentences, as in the console of a level but not a button, since there is no cursor to put on its line. Its lines are numbered, two figures wide, in `--weak`, `--space-12` from the code: the error that the checks find under the wave of the editor, the class `error-wave` (`web/src/lib/styles/error-wave.css`), which the editor uses too; the line of an error while running in `--error-soft`, its number in `--error` in the strong weight, its cross of 11 pixels in `--error` beside it, `--space-6` from the number and from the code, as on the mock-up. An example that the checks refuse has neither map nor ▶; one that stops on an error keeps, unseen, the room of its error until it comes, so that it keeps its size as it plays.

### Keyboard focus

| Token | Value | Role |
|---|---|---|
| `--focus-ring` | `2px solid currentColor` | The ring of the element that holds the focus of the keyboard, shown for the keys only (`:focus-visible`), never after a click. |
| `--focus-offset` | `-4px` | Its place: 4 pixels inside the edge of the element. |

- In the color of the text of its element, the ring stands out on every fill without a rule per element: dark on the amber of **Let's go**, light on the theme chosen in the settings, white on the dark side of a goal.
- Inside the edge, no zone cuts it: the zones meet without any line, and many buttons lie against the edge of theirs (the tabs of the map, **Legend**, **Let's go**).
- A field and the editor show their cursor instead.
- Three controls with room around them take the ring outside their edge: a slider, whose thumb the ring would cross at each end; the licence at the end of the path, 4 pixels away, where the ring would be lost on its dark title and its texts; the photo of the licence, 4 pixels away on the white of the card, where the ring would be lost among the lines of the photo and hide the sides that the learner places.
- In a menu of the header, the row chosen with the keys takes the ring; the row under the pointer never does.
- Rejected (decided on 2026-11-16, section *Keyboard focus* of the mock-up): a ring around the element, 2 pixels away, in the color of the text of the page, cut on the buttons that lie against an edge and lost on the dark side of a goal in Day Desk; the cyan and the amber, weak on the light zones of Day Desk, the amber lost on an amber button, and both already carrying a meaning.

### Contrast

The contrast between a text and its zone hasn't been checked against a rule: see the [backlog](backlog.md) (set aside on 2026-11-16).

When the system forces its own colors (`forced-colors`, the high contrast of Windows), the browser gives every zone and every text the colors of the system, and the design tokens no longer show. Only a sign that would vanish with them keeps a color of its own, by the names of the system: the bar of **Clear all progress**, the only sign of its wait, takes `Highlight` with `HighlightText` (`forced-color-adjust: none`; seen in the review of the animations of step 21i3).

## Typography

Four fonts, each with one role, and a few sizes, weights and line heights, each with a role too, so that a new screen picks one of them instead of adding its own. The section *Typography* of the mock-up shows each token with its samples. The files of the fonts and their licenses are in [Font sources](font-sources.md).

### Names

- The kind of value first, then its role: `--font-<role>`, `--size-<role>`, `--weight-<role>`, `--line-<role>`.
- A size names what the text is (a label, a title), never its place in the scale: `--size-title`, not `--size-5`.
- A text takes its four values from the tokens: `font: var(--weight-strong) var(--size-title)/var(--line-title) var(--font-text)`.

### Fonts

| Token | Font | Role |
|---|---|---|
| `--font-name` | Fredoka | The personality, kept rare so that it keeps its effect: the name, what the robot says, **Let's go**, the great moments. Always in `--weight-strong`. |
| `--font-text` | Manrope | The interface: everything that is read or clicked. |
| `--font-code` | Source Code Pro | The code: the editor, the console, the variables panel, the command menu, the examples of the manual. Never with ligatures (`font-variant-ligatures: none`). |
| `--font-projected` | Nunito | What is projected to a class, the cards of its numbers, read from the back of the room: round as Fredoka, which keeps the large figures. In `--weight-projected` (chosen by the owner on 2027-01-01, on the mock-up). |

- Each is followed by its generic family (`sans-serif`, `monospace`), for the characters its file doesn't have.
- One file per font, with every weight, in `web/static/fonts/`. The page preloads the three files of every screen and waits for them (`font-display: block`): a text never shows in another font first, which would move the code of the editor and the name beside the logo. Nunito loads with the page of the numbers of the class alone, which the learners never open.
- Code is never set in Manrope, which draws `->` and `--` as one sign.
- An arrow or a check mark is an icon, never a character: the files don't have them.

### Sizes

In pixels, as the whole layout: the zoom of the browser scales them together.

| Token | Value | Role |
|---|---|---|
| `--size-label` | `11px` | The title of a group, in capitals: the chapter above the name of a level, *New*, a group of shortcuts or of results. |
| `--size-small` | `12.5px` | What comes second: the status bar, a shortcut beside its command, a sentence under a name. |
| `--size-text` | `13.5px` | The text of the interface: the menus, the tabs, the buttons, the sentences. |
| `--size-lead` | `15px` | What is read at length (the manual, a message in place of the screen), what names a zone (the level, a chapter), a large button. |
| `--size-title` | `18px` | The title of a panel or of a goal, a question, **Let's go**, the level chosen on the home screen, a section of the manual, the words used by a level done. |
| `--size-display` | `27px` | The title of a page, a great moment; what the robot of the large screen says in the manual. |
| `--size-code` | `14px` | The code: the editor, the list of the command menu, the examples of the manual. |
| `--size-code-small` | `13px` | The code in the denser panels: the console, the variables, an example of the command menu. |
| `--size-code-in-text` | `0.96em` | A word of code in a sentence, from the size of the sentence (see Code in a message). |

- The name `stepwise` isn't on the scale: its size goes with the logo (see [Look of the world](../specs.md#look-of-the-world)), 21 pixels in the header.
- Two sizes follow the text around them: the numbers of the lines of the editor, at 0.88 em of its code, and a piece of code within a sentence, at `--size-code-in-text`, 0.96 em, a little smaller than Manrope since its letters are wider, its lowercase letters almost as tall (chosen by the owner on 2026-12-09, on the mock-up, over 0.92 em, whose lowercase letters stood 16 % lower than those of the text, and over 1 em; the editor and the examples keep `--size-code`, their code standing alone in its block).
- The scale replaces the 23 sizes of the mock-up, each text sized on its own (decided on 2026-11-16, compared on every window of the mock-up). Rejected: a scale of 10 that kept 16.5 and 21 pixels beside 18, three titles too close to tell apart.

### Weights

| Token | Value | Role |
|---|---|---|
| `--weight-text` | `400` | What is read: a sentence, a shortcut, the status bar. |
| `--weight-control` | `500` | What is clicked: a menu, a tab, a small button; the link of the manual where the reader is. |
| `--weight-strong` | `600` | What stands out: a title, a title in capitals, a main button, what is chosen or shown, a word of a sentence. The only weight of Fredoka. |
| `--weight-code` | `600` | The code. |
| `--weight-code-strong` | `800` | The code that stands out: the name of a command, the number of the line of the next step, a value that has just changed, the call in progress. |
| `--weight-projected` | `800` | What is projected to a class, in Nunito. |

- Rejected (decided on 2026-11-16): a bold (700) for two titles in capitals and the sections of the manual, an extra-bold (800) for the number of the level to play, a medium (500) for the one sentence of the robot in the manual, each hardly told from the semi-bold.

### Line heights

| Token | Value | Role |
|---|---|---|
| `--line-title` | `1.25` | A title, a name that may take two lines, a row of the legend. |
| `--line-text` | `1.4` | The text of the interface. |
| `--line-reading` | `1.6` | What is read at length: the manual, a message in place of the screen. |
| `--line-code` | `21px` | The code of the editor, of the command menu and of the examples of the manual. |
| `--line-code-small` | `20px` | The code of the denser panels. |

- The code has whole pixels, so that the marks of its lines (the next step, an error, a value that has just changed) fall on the pixels.
- A text of one line centered in its box has a line height of `1`: the name, a menu, the number of a level.
- Two blocks keep heights of their own, part of their layout: the place of the level in the header (13 and 18 pixels) and the rows of the calls in progress (22 pixels).
- They replace a dozen values written one text at a time (decided on 2026-11-16): a text moved by 1 to 4 pixels.

### Other rules

| Token | Value | Role |
|---|---|---|
| `--tracking-label` | `0.05em` | The spacing of the letters of a title in capitals. |

- The number of a chapter on its band of the home screen, *CHAPTER IV*, is spaced `0.12em`, wider than a label, tuned by eye on the mock-up (the owner, 2026-12-06, over eleven other looks).
- **A link is never underlined**, at rest nor under the pointer (the owner, 2026-12-24): its color and its strong weight tell it, `--accent-text` in a sentence, and it takes `--text` under the pointer; so does the number of errors in the status bar. A line under a word of the code stays: it is the mark of an error, of a long line or of Ctrl held.
- **Figures of one width** (`font-variant-numeric: tabular-nums`) where a number changes in place: the status bar, whose steps count up while a program runs, and the size of the window in the message that asks for a larger one. The code already has them.

## Spacing

One scale of eight steps for every distance, so that a new screen picks a step instead of adding a value of its own. The section *Spacing and radii* of the mock-up draws each step at its real length.

### Names

- `--space-<length>`: a step is named by its length in pixels, where the other tokens name a role. A distance has no role of its own, the same 12 pixels border a band and separate two paragraphs, and the name says at once what is written.
- A row that goes past its text on both sides takes a step back: `margin: 0 calc(-1 * var(--space-6))`.

### Scale

In pixels, as the whole layout.

| Token | Value | Role |
|---|---|---|
| `--space-2` | `2px` | The parts of one control: the menus of the header, the two values of a choice, the squares of the speed; a dense row, in the command menu and the legend; a sentence under its name. |
| `--space-4` | `4px` | A small row or a small button, above and under its text: a tab, a section of the manual, a shortcut; two tabs side by side. |
| `--space-6` | `6px` | A button and a row of a menu, above and under their text; an icon and its word; a cross and its corner. |
| `--space-8` | `8px` | Two neighbors: two buttons, two messages of the console, a title and its sentence; a field and its text; a tip and what it names. |
| `--space-12` | `12px` | The sides of a band and of its rows: the header, the status bar, a row of a menu, the code after its margin; two paragraphs. |
| `--space-16` | `16px` | The sides of a panel and of what opens over the screen: the console, the goal, the legend, the level chosen on the home screen, the side of the manual. |
| `--space-24` | `24px` | The sides of a panel in the middle of the screen: the settings, the shortcuts, a confirmation, the success panel; two groups in a row. |
| `--space-40` | `40px` | The margins of a page that is read, the manual, and what separates two of its sections. |

- Every padding, margin and gap takes a step, and so does the distance of a floating element from the edge it hangs on: the three controls from the corner of the editor, a cross from its corner, a tip from its button.
- A panel that starts with a title has one step less above it than on its sides (12 above 16, 16 above 24): the line of the title already brings room over its letters.
- A small button and a tab have 4 pixels above and under their text and 12 on their sides; a button, 6 and 16; a row of a menu, 6 and 12. The two values of a choice, 4 pixels inside a track of 2, are as tall as a button.
- The sizes aren't on the scale: the heights of the bands, the widths of the columns and of the panels, and the places that follow them (the bubble of the goal under its button) belong to the layout of each block.
- The scale replaces the 34 values of the mock-up, each written by hand (decided on 2026-11-16, compared on every window of the mock-up): 170 of the 295 distances moved, most by 1 or 2 pixels, the page of the manual by 10. Left out: 10, 14, 18 and 22 pixels, the most used after 8 and 12, too close to their neighbors for a new screen to tell which to pick.

### Exceptions

The alignments tuned by eye keep their value, written in their block with its reason:

- A header that draws the bar of the progress, and the name of the manual, keep 3 pixels under their content, the height of the bar, above which the content is centered: 49 pixels in all. A header without the bar, as the one of the sandbox, is 46 pixels high (decided on 2026-11-17: with the 3 pixels left empty, the fill of a menu stood 8 pixels under the top of the header and 11 above its bottom).
- A link of the goal has 4.5 pixels above its text and 5.5 under it: the text sits half a pixel high, tuned on the owner's screen.
- The icon of a note of the console sits 3 pixels lower, on the lowercase letters of its line.
- The robot of a goal moves 2 pixels to the left in Night Desk, where its dark outline fades into the bubble.
- The offer of the hint stands 2 pixels lower than the bubble of the goal, under the number of the level, tuned by the owner on the mock-up.
- A stone and the robot of the home screen are placed by their center, and the caret of the editor by its middle: half their size, not a step.
- What the robot says in the manual keeps distances in `em`, which follow the size of its text.
- The card of the [numbers of the class](../specs.md#numbers-of-the-class) has none of the sizes of the scales: its texts, its spaces, its corners and its border are hundredths of the width and of the height of the stage (`cqw`, `cqh`), so that it is as large on every projector, tuned by the owner on the mock-up (2027-01-01).
- The dot of the session journal, in its mark and on its page, is 7 pixels wide, drawn by eye on the mock-up (2026-12-30).
- The column of the pictures in the drawer of the manual is 58 pixels wide, its rows 61 high in the smallest window (44 at least), its pictures 34, as the magnifier above them, tuned by the owner on the mock-up (2026-12-31).

## Radii

Three radii, each with a role. The section *Spacing and radii* of the mock-up shows each on what it rounds.

| Token | Value | Role |
|---|---|---|
| `--radius` | `3px` | Everything of the interface that has corners: a button, a control, a tab, a field, a tip, a label, a row under the pointer; the success panel, its stroke and its buttons following its corners (decided on 2026-12-05, on the mock-up, over 0, 2, 4 and 24 pixels). |
| `--radius-mark` | `2px` | A mark smaller than a letter: a square of the speed, the square of a map under its level, a word found by the search. |
| `--radius-bubble` | `0.7em` | What the robot says: the corners of its bubble follow the size of its text, 12.6 pixels around the title of a goal, 18.9 around a sentence of the manual. |

- The zones have square corners: the blocks, the bands, and the menus, the bubbles and the panels that open over the screen. One exception, 2 pixels: the menu of a section in the drawer of the manual, tuned by the owner on the mock-up (2026-12-31).
- So does a button that lies against the edges of its zone: a tab of the map, **Legend**, **Let's go**, the way back from the manual.
- A circle is written `50%`: a stone of the home screen, the number of a level, a breakpoint, a dot.
- A drawing keeps the corners of its shape: the visor of the robot on the level to play, the stroke of paint of the success panel, rounded as the brush by half its height.
- `--radius` replaces `--radius-small` and `--control-radius`, two names for the same 3 pixels, left by the comparison of the styles (decided on 2026-11-16). Three values moved, hardly seen: the squares of the speed, from 1 pixel to 2; the bubble of a goal, from 12 pixels to 12.6; the bubble of the manual, from 21.6 to 18.9.

## Layout

The sizes of the layout are written in the block that they size, as the mock-up does; one that several blocks share becomes a token (decided on 2026-11-18, step 14a).

| Token | Value | Role |
|---|---|---|
| `--header-height` | `46px` | The header of a screen, without the bar of the progress, which gives 3 pixels more to the screens that draw it. The level screen gives its map the height of the window under the header, less the panels, so that the banner of a browser that refuses to save takes its height from the panels and the map keeps its size. |
| `--progress-height` | `3px` | The bar of the progress, along the bottom of the header of a level and of the home screen, in `--passed` over `--progress-track`: that header is as much taller, its content still centered on the 46 pixels above the bar, which the pointer finds on 3 pixels more above it, where the header holds nothing. The sandbox draws none. |
| `--header-height-with-progress` | `--header-height` + `--progress-height` | The header of a level and of the home screen, the bar of the progress under its content: the level screen gives its map the height of the window under it, less the panels. |
| `--band-item-height` | `30px` | What is clicked in a band: the name of a menu, a link of the home screen, the square of the gear. Its fill under the pointer leaves 8 pixels above it and under it in a header of 46 pixels. |
| `--control-side` | `44px` | The side of a control that floats over the code, the three of a program; the code leaves that room under its last line, and `--space-12` on each side of it, so that no line stays under them. |

### Layers

What stands over the screen has a layer: its place in the stacking order, by its name, written as its `z-index`. The layers are only compared with each other, from the lowest to the highest (decided on 2026-11-20, step 15h).

| Token | Value | Role |
|---|---|---|
| `--layer-drawer` | `3` | The drawer of the manual on the level screen, over the map and the panels, under the column of the code, whose tips and command menu, wider than the column, open over it (step 22f1); the code casts its shadow on itself, from a box past its right edge (`.beside-drawer` in `level-screen/level-screen.svelte`), as the drawer of the mock-up casts it on the code. |
| `--layer-code` | `5` | The column of the code of the level screen, whose tips and command menu open over the map and the panels beside it (step 20a): under what opens from the header. |
| `--layer-bubble` | `8` | The bubbles that stay open beside the work, the code taking the keyboard: the goal of a level (step 21e2) and the offer of its hint, at its place (step 21e3a), under the header, and the legend of the map, under its button (step 21g2): over the code, the map and the panels, under a menu of the header that the keyboard opens over them. |
| `--layer-pop` | `10` | What opens from a control, over the blocks of the screen: a menu of the header. |
| `--layer-level-number` | `15` | The number of a level in its amber circle, on the crossing of the header and the two columns: over the code and the map that meet under it, and over the bubble of the goal and the offer of the hint, which open from the header (step 21e). Written beside the place of the level, which keeps its own order by its `transform`. |
| `--layer-screen-message` | `20` | A message of the application in place of the screen: over the screen and what it opened. |
| `--layer-page-message` | `30` | A message of the page itself, which says that nothing runs: over one of the application. |

- A block that stands over others takes a layer, never a figure. A new layer gets its line here, at its place in the order: the figures are spaced by ten, so that the others keep theirs.
- A layer is compared with the others from the page alone: a block that takes one has no ancestor that keeps its own order (a `transform`, an `opacity` under 1, a `filter`, a `z-index` on a positioned element, `isolation`). Under such an ancestor it is only ordered among its neighbors, whatever its layer: what opens from a block that has one (the place of the level, by its `transform`) is written beside it, not inside it.
- An order inside a block is no layer: the mark behind the sentences of a message, a text over the fill of its own button. It is written with small figures (`-1`, `1`, `2`), always under 10, in a block that keeps its own order (one that has a layer, or `isolation: isolate`), so that it is never compared with the layers.
- A panel needs no layer: it is the `dialog` of the browser, shown as a modal, which the browser draws over everything else, a message included, and which keeps the keys and the pointer. So it closes while a message takes the place of the screen: under the one of a window too small, it opens again with the screen; the one of the page itself stays until the page is loaded again.

## Motion

Little moves in the interface, so that what moves is seen: the robot on the map first (see [Animations](../specs.md#animations)), then a few places where the interface takes after it. Four durations and four curves time them. The section *Motion* of the mock-up plays each of them.

### Names

- `--duration-<role>` and `--ease-<role>`: the kind of value first, then what moves so.
- What moves takes its two values from the tokens: `transition: transform var(--duration-appear) var(--ease-pop)`.

### Durations

| Token | Value | Role |
|---|---|---|
| `--duration-fade` | `100ms` | What gives way under the pointer: the number of the level to play under the face of the robot, the shadow of a level done. A menu of the header that opens. |
| `--duration-appear` | `200ms` | What appears, or goes back to rest: the face of the robot on the level to play, **Unlock** popping as the code is right, a bubble of the manual, the success panel, the panel About; the signature of the title screen and the licence at the end of the path, growing under the pointer; the paint leaving a main button; the fill of a choice of the settings, sliding to the other one; the list of the manual in its drawer, folding and unfolding, and the menu of a section beside it. |
| `--duration-stroke` | `850ms` | The robot crossing a main button under the pointer, its paint behind it: **Let's go**, **Next level**, **Unlock**, the way back from the manual; once the pointer has moved over it, so that a button that appears under a pointer left still, as **Next level** on the success panel, isn't crossed on its own (decided on 2026-12-05). One look, the class `robot-crossing` of `web/src/lib/styles/`, whose size each button may give (step 21i2), and which crosses backward, from right to left, on the way back from the manual (`is-backward`, step 22a). |
| `--duration-flash` | `1600ms` | What lights up to be noticed, then fades: the place reached in the manual; the status bar when the learner types in an editor that is locked, which holds its reason on the amber for most of that time, then fades under the state (decided on 2026-11-23: faded whole, its reason crossed the tone of the bar in Night Desk). |

### Curves

| Token | Value | Role |
|---|---|---|
| `--ease-appear` | `ease-out` | What arrives or fades: fast at first, then settling. |
| `--ease-pop` | `cubic-bezier(0.3, 1.6, 0.5, 1)` | What pops: it goes past its size and comes back, as the robot goes past its quarter turn. |
| `--ease-stroke` | `cubic-bezier(0.35, 0.05, 0.4, 1)` | The brush: it sets off gently, crosses fast and settles. |
| `--ease-move` | `ease-in-out` | What goes from a place to another, starting and stopping gently, as the robot moves forward: the robot of the home screen, the head of the success panel. |

- What answers the learner is there at once. A fill under the pointer: a row, a button, a tab. What they open or close: the command menu, the bubble of the goal, the offer of the hint, the legend of the map, a panel over its veil, the drawer of the manual. As in a code editor, nothing waits between a key and its answer, and the command menu and the manual are opened all the time.
- So what moves is what the learner didn't ask for, or a manner of the robot: the success panel, which comes by itself once the robot has hopped, a place that lights up, the paint across a main button.
- A first exception: a menu of the header grows from the corner under its name, from 85% of its size and from nothing to opaque, in `--duration-fade` with `--ease-appear`, and goes back the same way when it closes, in six tenths of that time. The rows answer while it opens; a menu that takes the place of its neighbor, with the arrows or the pointer, is there at once; the choices of a row (the speeds of **Speed**) grow the same way from their own corner, beside their row, and are gone at once, since their menu may be closing around them; nothing moves for a learner who asked for less motion (decided on 2026-11-17, in the live window of the menus of the mock-up, the owner finding it friendlier; left with it: a menu that unrolls from the bar, that slides down, or that pops as the robot, whose bounce only shows from 200 milliseconds).
- A second one: in the settings, the fill of the choice slides to the segment chosen, in `--duration-appear` with `--ease-appear`, its width following the one of the segments, and the two texts turn with it. The setting itself applies at once: only the fill takes its time. A slide turned back starts from where the fill stands; the fill is in its place at once when the panel opens; nothing moves for a learner who asked for less motion (decided on 2026-11-18, in a live window of the mock-up, the owner asking for the white pill of the settings of Rust Exile Market; left with it: its own 220 milliseconds and curve, hardly told from these tokens, a slide that starts and stops gently, as the robot moves, and no slide).
- A third one: the panel **About Stepwise** rises 10 pixels as the success panel, in `--duration-appear` with `--ease-appear`, its veil fading in with it; it closes at once (`rises`, in `shell/panel.svelte`). It is opened once in a while, never in the middle of the work, so nothing waits for it (asked by the owner on 2026-12-24, on the mock-up).
- A fourth one, in the drawer of the manual, which itself is there at once: the list of its sections folds into its pictures, and unfolds, in `--duration-appear` with `--ease-appear`, its titles going in `--duration-fade`, so that the learner sees where the list went; the text under it is there from the start. The menu of a section fades in as it slides 12 pixels from its picture, in the same time, and goes back the same way in six tenths of it; one that takes the place of another, from a picture to the next, is there at once. In Firefox, this menu and those of the header go at once (seen on 2026-12-31). It answers while it opens, and nothing moves for a learner who asked for less motion (asked by the owner on 2026-12-31, on the mock-up).
- Rejected for every other panel (decided on 2026-11-17, compared in a live window of the mock-up): a veil that fades in, its panel rising as the success panel and the drawer of the manual sliding in from the right, in 200 milliseconds; a menu and a bubble fading in as well, in 100.
- The tokens replace a dozen values written one by one (decided on 2026-11-16): 0.2, 0.22 and 0.25 seconds became 200 milliseconds, 0.1 and 0.15 became 100, hardly seen.

### Scenes

A scene tells a small story in several moves. It keeps its durations and its delays, written in its block, and takes its curves from the tokens:

- **The title screen**, in about three seconds (tuned by the owner on the mock-up, 2026-12-06): the robot on its way in 2 seconds, on the curve `cubic-bezier(0.75, 0.05, 0.55, 0.9)`: from almost still, the first quarter of the time for 6 % of the way, its top speed at two thirds of the time, then easing off, parking still moving a little; it becomes the head in 640, on a curve of its own that starts and stops gently (a cubic ease in and out), its face coming in from 45 % of it and its mouth drawn from half of it, then **Play** comes down 10 pixels into its place as it fades in, in 420, on `--ease-appear`, the signature and the version fading in with it; the grid of the ground appears over the whole scene, on `--ease-move`. The robot is 1.46 times as large as the letters are tall (140 pixels at 96), and grows with the name on a large screen, its way and its ink with it. Its ink, 0.8 times as wide as the letters are tall, goes piece by piece, each piece staying 1.2 seconds at most, and is gone once the head is there; the look of the ink (its drops, its drips, the blur that makes it liquid) is written in its block, `title-screen/title-ink.ts` and `title-screen.svelte` (`block-title-scene.js` in the mock-up).
- **The robot of the home screen**: it looks around every 7 seconds in the scene of the level to play, peeks left and right every 2.2 seconds from a level open under the pointer or from behind a tile of the maps, slides to the level chosen in 450 milliseconds, at once for an arrow less than 450 milliseconds after the one before, and is tossed by a level done in 850, always to the end. The visor and the head pop as they come, and go back with `--ease-appear`, where the overshoot would take them past nothing.
- **The film of the garage**, in five seconds and a half, tuned by the owner on the mock-up (2027-01-01; `garage/film.ts`, which holds its durations and its shots): the card goes down in 340 milliseconds, and the film starts once it is gone: from there, the shutter goes up from 0.5 to 1.5 second; the robot comes in from 1.1 to 3.2, at an even speed, then slower and slower, its nose going down as it brakes, then swinging back; the shutter comes down halfway from 3.7 to 4.7; the camera, which never stops nor jumps, comes near it until 5.6; at 5.1 the hood opens, past its place then back, in 650 milliseconds, and the card comes up in the same time and on the same curve. Parked, the robot only blinks, in 180 milliseconds, and opens its eyes wide for 1.1 second at each answer. For its last words, its hood closes in 600, and the camera comes to its eyes in 1.4 second; it smiles for 2.4 seconds at the last one.
- **The card of the numbers of the class**, tuned by the owner on the mock-up (2027-01-01; `class-numbers/card-motion.ts`): its foot never moves, so that its button stays under the pointer, until the last word of the robot, which has no button and goes up to its eyes. Inspected, it grows upward in 420 milliseconds, and the answer comes down from under the number in 480; the next point takes its place in 260, its lines rising one after the other, each in 280, 60 after the one before, and its number counts up in 700, the first one in 1,050, after the 250 that its card takes to show it; the card of the files and the report take their size in 460, their lines coming down in 340. The stroke of a point fills in 600, with `--ease-move`; the sizes, the answer and the lines that come down have curves of their own, those of the mock-up.
- **The success panel**, in about two seconds: the band painted in one second, its title, the head that drops in 550 milliseconds, on a curve of its own, a fall, then its face drawn.
- **An example of the manual**: a step every 500 milliseconds, the normal speed, whatever the setting **Speed**, its first line lit a whole step as the others; ▶ comes back in 800, fading in with `--ease-appear` (decided on 2026-12-09).
- **Clear all progress**: the two seconds of its wait, at a steady pace, since its bar measures a time; the bar goes back in `--duration-appear` with `--ease-appear` once the pointer or the focus leaves, a transition never left out, since its start tells the button that the bar is no longer full.
- **A padlock lit**, beside a locked line of a starting code, by a click on its line or on it, or a change refused: it pops to 1.4 times its size and back in 300 milliseconds, with `--ease-move` (its keyframes go out and back, where the overshoot of `--ease-pop` would add a second bounce), turns to the amber of the bar (`--accent`) and holds it 300 milliseconds, then fades back to the color of the numbers in the time the bar takes to fade, four tenths of `--duration-flash`, with `--ease-appear`: shorter than the flash of the bar, so that the code never seems frozen to a learner who goes fast (decided with the owner on 2026-11-30, on the mock-up). With less motion, the amber alone.

### Less motion

For a learner who asked their system for less motion (`prefers-reduced-motion`), nothing moves in the interface: a main button and the signature of the title screen only light up under the pointer, the licence at the end of the path keeps its size, nothing pops, the panel About is there at once, the robot of the home screen stays still, the title screen and the success panel are there at once, as each card of the numbers of the class, whose film is left out: the robot is parked, and doesn't blink. Asked in the middle of the film, it ends it at once. A change of tone stays, since nothing moves: the flash, the bar of **Clear all progress**. The map has rules of its own (see [Animations](../specs.md#animations)).

## Messages

The texts of the interface are in English and in French, in the translation files (see [Interface language](../specs.md#interface-language)). Their tone is a principle of [specs.md](../specs.md#design-principles): short, friendly, in the second person, never blaming, an error giving the rule and never the fix. These rules say how a text is written, so that a new one reads as the others; the words, one for each thing, are in the [glossary](glossary.md). They hold for every text that the learner reads, the manual and the starting codes of the levels included, and for the guide for the teachers. A French text follows them too, but for what belongs to English, and what French adds is in [In French](#in-french).

### In place of the screen

A message that replaces the screen (see [Error handling](../specs.md#error-handling)) is one centered column on the surface of the page, over the whole window: the look is the class `screen-message` of `web/src/lib/styles/`, shared by the messages that the page writes itself and by those of the application.

- The head of the disappointed robot, 72 pixels high (64 on a phone), 24 pixels above the title; the title in the largest size, 16 pixels above its sentences; a sentence in the size of what is read at length, on a line of 460 pixels at most (on a phone, in the size of a title); what the message offers to do, an amber button or link, 16 pixels under them; an address to type again in the font of the code.
- Behind the message, what it is about in two or three signs (*JS*, *404*), in the font of the name and in semi-bold: as tall as two thirds of the window, never wider than it (`min(66vh, 40vw)`), at 2 % of the color of the text. Its size and its strength belong to no scale: tuned by eye with the owner on 2026-11-18, the strength with a slider, from 4 %. A message whose subject has no such sign has none.

### Voice

- **You** is the learner: *your code*, *your program*, *your progress*. The licence alone says *my*, where the learner speaks: its two buttons, **Get my robot driving licence** and **Download my licence**, and its tip at the end of the path, **My licence**. The robot is *the robot*; it speaks for itself in a bubble only: the title of a goal, a sentence of the manual.
- When Stepwise is the one that can't, it says so of itself: *"Stepwise could not load"*, *"Stepwise needs a larger window"*. When a program goes wrong, the sentence is about the program, the robot or the name, never about the learner: *"The robot bumped into a wall."*, *"The name `foward` does not exist."*
- A negation is written in full: *is not*, *cannot*, *does not* (decided on 2026-11-25, rather than the contractions of speech). A learner whose first language is not English reads it more easily, Python writes its own errors so (*name 'x' is not defined*), and the console, in the font of the code, draws few apostrophes, whose shape stands out there: the one of *the robot’s cell* alone (2026-12-19). *Let’s go* keeps its own, which has no natural full form. The manual and the guide for the teachers too (decided on 2026-12-18).
- The possessive `’s` goes with the robot, *of* with a thing: *the robot’s cell*, *the robot’s left*, *the edge of the map*; never *the cell of the robot*, a trace of French (decided on 2026-12-18).
- No *please*, no *sorry*, no *oops*, and no *invalid* nor *illegal*, which judge without explaining.

### An error

- Two sentences: in extra-bold, what happened in this program, *"`paint_side` takes 1 value, not 2."*; under it, the rule, true of every program, *"A call gives one value for each parameter of the function."*
- The rule never becomes an order nor a guess: no *"Remove a value from the call."*, no *"Did you mean `forward`?"* (decided on 2026-11-10, see the principle; the mock-up, drawn before, was brought in line on 2026-11-17).
- An error while the program runs has the same two sentences: *"The robot bumped into a wall."*, *"`forward()` needs a free cell in front of the robot."*
- Before them, its family, as Python names its errors and writes them, in the red of an error and followed by a colon, never translated: *"`TypeError`: `paint_side` takes 1 value, not 2."* (decided on 2026-12-09; the seven families are in Error handling in `specs.md`). One look, the class `error-family` of `web/src/lib/styles/`, `--error` in the extra-bold weight of the code.
- Under them, on a line of its own, **Read the manual**, the words of the goal and of the command menu, which opens the manual at the place of the error, in the console and in the bubble of the editor, and under the advice of a long line in the bubble (chosen by the owner on 2026-12-12, on the mock-up, over the name of the place that it opens and over a book at the end of the first line). One look, the class `error-link` of `web/src/lib/styles/`, `--accent-text` in the extra-bold weight of the code, without a line under it, `--text` under the pointer; in the console, the whole error lights up under it, as under the rest of the error.

### Capitals

- A capital at the first word and at a name: Stepwise, Day Desk, a key (Ctrl, Esc). A title, a button, a menu and a tab are written as a sentence: **Restore starting code**, **Keyboard shortcuts**, never *Restore Starting Code*.
- No capital after a colon, nor after the dot that separates two parts of a state: *"The goal is not met: 7 cells are not red."*, *"Ended · level done"*.
- The name of a command keeps its capital in a sentence, as on its button, without quotes: *"Paused at line 5 · Reset to edit"*.
- A title in capitals (*NEW*, the chapter of a level, a group of commands) is written with one capital in the translation file: the style sets its capitals (`text-transform: uppercase`).
- Code never takes a capital, even at the start of a sentence: *"`forward()` needs a free cell in front of the robot."*

### Punctuation

- A sentence ends with a period, even alone: a message, the sentence under a title, a tip that explains (*"Puts the map back. Your code stays."*).
- What names has none: a title, a button, a menu, a tab, a label, a state of the status bar, a tip that only names its button (*Close*, *Show the goal*); nor a comment of the code, which says what the lines under it do as a title does: *# Paint every door blue, on every map* (decided on 2026-12-18).
- No comma before the *and* or the *or* that ends a series: *the voice, the capitals and the punctuation* (decided on 2026-12-18).
- An exclamation mark for a level done, and nowhere else in the game: *"Level 18 done!"* A title of a level keeps the mark of its words, as it keeps a question mark: *Fetch!*, *New record!*, *Where am I?* (named with the owner on 2026-11-29). One exception, **Look at the camera!**, as the photo of the licence is about to be taken: a photographer calls it out (the owner, 2026-12-25). The last words of the robot to the class, and what the class answers, have one too: they are said aloud (the owner, 2027-01-01, on the mock-up).
- An ellipsis is one character, `…`, and has two uses in a text: at the end of a command that asks a question before it acts, **Restore starting code…** in its menu; and for the values that a command takes as many as it is given, `print(value, …)` in the command menu and the manual. The browser draws a third, which no text writes: the end of a state too long for the status bar, in a language longer than English, whole in its tip (see Level screen in `specs.md`). The button that answers the question has none, nor **Clear all progress**, which asks nothing. Never for a wait, nor for a sentence left open.
- ` · ` separates the parts of a state or of a label (*"Running · Reset to edit"*, *"Keep going · while, break"*); ` › ` the steps of a path (**Level › Restore starting code…**, *Manual › 2. Commands › Move*).
- What the learner typed that isn't code, a search or the code of a level, is between typographic quotes: *"No command found with “pizza”."*
- The apostrophe of a text is the typographic one, `’`, as its quotes: *Let’s go*, *“pizza”*. The straight one of the keyboard belongs to the code. The translation file holds the typographic one, and so does the manual (decided on 2026-12-18); the other documents, typed at the keyboard, may quote a text with the straight one (decided on 2026-11-17).

### Numbers

- In a sentence, a number from one to nine is written in words, and from 10 in figures: *four spaces*, *13 cells* (decided on 2026-12-18).
- Always in figures: a measure, a value that the screen shows, a value of the code: *2 seconds*, *80 characters*, *line 5*, `repeat 3:`.

### Code in a message

- Code is written as in the editor: a function with its parentheses, `forward()`; a keyword alone, `while`; a name of the learner as they typed it, `sids`. Never translated.
- In an error, a name that the error gives is written alone, as the learner typed it, in its title as in its rule: *"`paint_side` takes 1 value, not 2."*, *"`start_painting` takes a color: red, yellow or blue."*; a command that a rule names itself, the same in every program, keeps its parentheses: *"`forward()` needs a free cell in front of the robot."* (decided on 2026-12-19, since some titles cannot have them: *"`turn_left` is a function, named without its parentheses."*).
- It is in the font of the code, at `--size-code-in-text`, on a chip of its own, a tinted background with rounded corners, where the text around it is in Manrope: a goal, the manual, the command menu. The manual drew none until 2026-12-09, when the owner chose the chip there too, on the mock-up: its sentences teach the signs alone (`-`, `%`, `==`). A title holds its code without a chip (`## if`). The chip shows even a sign alone, which the font alone lost in the sentence (`/ divides` read as a slash of the text; decided by the owner on 2026-11-29, on the mock-up of the levels, rather than the straight quotes, for every piece of code). The chip is a veil of the color of the text, `--code-chip`, with `--radius` and `--space-4` on each side, never cut at the end of a line (the class `code-chip`, `web/src/lib/styles/code-chip.css`), its code in `--text`, or in the color of its sentence in the manual, the amber of a link included: the same in every panel, the bubble of the goal on `--pop` as the details of the command menu on `--band` (chosen by the owner on 2026-12-01, on the mock-up of the interface, over the slate of the controls, the colors of the editor, which made a sentence motley beside its commands in bold, and a tint of the keywords). In the console and under the pointer in the editor, where every text is in that font already, nothing marks it.
- In the column **New** of a goal, a word of the language stands alone on its line, in the font of the code at `--size-code`, as the list of the command menu, and on its chip all the same, `--goal-side-veil`: a sign alone, `-` or `=`, read as a dash there in the font alone (chosen by the owner on 2026-12-05, on the mock-up of the interface, over Manrope and over the font of the code without a chip). Each word is a link to its entry of the manual, in `--goal-side-link`, its chip unchanged, white under the pointer (decided on 2026-12-12). The commands of the screen come after a thin line, `--goal-side-line`, as between two groups of rows of a menu: each name in bold, its keys under it, each on its cap, the edge `--goal-side-key-edge` and the `+` `--goal-side-weak`, so that the column marks its words and its commands as the sentences of the goal beside it do, and its keys on their caps (chosen by the owner the same day, over the name and its keys as text, as beside a command in a menu, and over more space in place of the line). The column is 132 pixels wide at least and grows to its longest word or keys, the goal giving it room: at 132 pixels, `right_is_clear()` left it.
- In the console and under the pointer, a sign alone is between straight quotes, so that it is seen: *"A ':' is missing at the end of the line."* So is the line that a goal of the last line printed expects, so that the final period stays out of it: *"the console does not end with the line "15"."* (decided on 2026-11-30). In a text in Manrope, its chip is enough.
- A character that the code refuses is quoted only when it can be seen: one that looks like a space (a non-breaking space) or that shows nothing (a zero-width space) is named by its look instead, *"This line holds a character that looks like a space, but is not one."* (decided on 2026-12-19).
- A key is named as on the keyboard and on its cap, the keys held together joined by `+`: **Ctrl+Space**, **Shift+Tab**, **Esc** (never *Escape*), **Ctrl+−** (never *Ctrl and −*).
- Under a command in the column **New**, each key stands on a cap of its own: an edge of `--goal-side-key-edge`, 2 pixels under it and 1 around it, as a key seen from the front, `--radius`, `--space-4` on each side, its name in `--on-goal-side` in the weight of the controls at `--size-small`, an arrow drawn as on the panel **Keyboard shortcuts**, and a `+` in `--goal-side-weak` between two caps; never cut at the end of a line. A key reads as a key, apart from a command in bold (**Run**) and from the code on its chip (chosen by the owner on 2026-12-01, on the mock-up of the interface, over the keys in bold, as a command). The interface draws the keys from the row of the command in the panel **Keyboard shortcuts**, so that they are written once and follow the computer.
- A text of a level, its goal or its hint, names no keys: a goal says its task alone, and the column **New** shows the keys of each command that the level brings (decided on 2026-12-18). The goals named them until then, between double brackets (`[[toggle-breakpoint]]`), each key on its cap in the sentence.

### In French

The French texts translate the English ones, the reference, and follow the rules above, but for those that belong to English (the full negation, which French always writes, and the possessive `’s`). What French adds or changes:

- **The register**: the learner is *tu*, as in a game where the robot speaks to them: *Ton code reste.*, *Exécute ton programme pour voir ce qu’il affiche.* What is clicked, a button, a menu, a command, a tab or a tip that only names its button, is in the infinitive, as French software writes it: **Exécuter**, **Restaurer le code de départ…**, *Afficher dans la console* (decided on 2026-12-20, over *vous*, the register of Pix and of many teachers of the *lycée*, more distant). A sentence names a command as its button does, its infinitive kept, never conjugated: *Appuie sur **Exécuter**.* The guide for the teachers says *vous* to the teacher, the register of a document for a colleague, its first sentence keeping *tu* for the learner who finds it (the owner, 2026-12-22). The robot says *vous* to a whole class, in its last words on the page of the class, and the class answers it with *toi* (the owner, 2027-01-01, on the mock-up).
- **The agreement**: a text never agrees with the learner, so that it speaks to every one of them without choosing for them: no adjective nor participle that would take their gender (*Besoin d’aide ?*, never *Bloqué ?*), the *passé composé* with *avoir*, which doesn't agree with its subject (*Tu as terminé ce niveau.*), or a sentence about the thing (*Niveau 18 terminé !*). Never the *point médian* (*Bloqué·e*), harder to read for a beginner, badly read by a screen reader and set aside by the Éducation nationale in its teaching (circular of May 2021), nor the masculine by default (decided on 2026-12-20). The guide for the teachers says *les élèves*, which has no gender.
- **The typography**, as the Imprimerie nationale and the French translation of Firefox write it (decided on 2026-12-20): a narrow no-break space (U+202F) before `;`, `!` and `?`, *Niveau 18 terminé !*; a no-break space (U+00A0) before `:` and inside the quotes, *Ligne verrouillée : écris ton code au-dessus.*, so that a sign never starts a line alone. What the learner typed is between French quotes, *Aucune commande trouvée avec « pizza ».*, where English has “ ”. The apostrophe is the typographic one, `’`, and an ellipsis one character, `…`, as in English. A capital keeps its accent: *État*, *À*, *Écrire*. Code stays as it is, a sign quoted in an error included: `forward()`, *':'*. The three fonts have both spaces (checked on 2026-12-20). The numbers follow by themselves: the browser writes the thousands of French with a narrow no-break space, *1 234 pas*.
- **No semicolon** in a goal or a hint: two parts of the task are two sentences, or joined by *, et*, so that each reads at once: *Peins le couloir en jaune jusqu’à la case bleue, sans peindre dessus. Sur une carte sans case bleue, peins-le jusqu’au mur.* (the owner, 2026-12-22, at step 31c2; English keeps its own). A comment of a starting code may have one, where its line of 80 characters has no room for a second sentence: *# Si le rouge gagne, monte ; si le bleu gagne, descends ; sinon, reste sur place*.
- **A title cited** in a sentence, read from its message, takes *du niveau* before it: *ton programme du niveau { level-always-left-title }*, where English writes *your program of* and the title. In the middle of a French sentence, a title alone reads as words of the sentence (decided on 2026-12-21, at step 31c1).
- **A word of the code** in a sentence keeps the form it is typed in, as a word with an *h aspiré*: no elision and no *cet* before it, *Ce `else` ne suit aucun `if`.*, *Le `else` d’un `if` vient en dernier.*, never *l’else* nor *cet else*. It is masculine, as *un `if`* and *ton `repeat`*, and so is a name of the learner, which is code too: *`sides` est utilisé avant son `let`*. In the console, every text is in the font of the code, where an apostrophe would glue the word to the sentence (decided on 2026-12-22, at step 31d, over the elision of everyday French and over a noun before the word, *la ligne `else`*). A sign quoted alone takes the gender of its French name: *une ','*, *un ':'*, *cette '('*.
- **The French files** of `web/locales/fr/` follow the English ones: the same messages in the same order, so that both read side by side and a message added in English finds its place in French, under the same titles of sections (`##`), copied in English, the same landmarks in both. A message has no comment of its own there: the English file says where it shows and what values it takes, and a copy would have to be kept up to date twice. A comment, in French, says only why the French needed a choice that the English doesn't explain (*Besoin d’aide ?* for *Stuck?*); the header of the file (`###`) says so and points here (decided on 2026-12-20, over every comment copied and over none).
