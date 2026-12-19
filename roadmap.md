# Roadmap

Implementation steps of the features described in [specs.md](specs.md). Each step is delivered in its own pull request, which checks its box.

## Reference

Read only by the steps that need them:

- [Technical choices](docs/technical-choices.md): the libraries, the services and the main designs, with their reasons.
- [Design system](docs/design-system.md): the tokens of the interface (the colors of the two themes, the typography, the spacing and the radii, the motion) and the writing rules of the messages.
- [Roadmap archive](docs/roadmap-archive.md): the detail of the steps done, moved there once their pull request is merged.
- [Backlog](docs/backlog.md): the ideas, polish and edge cases found along the way, until the owner makes them a step.
- [Quality audit](docs/quality-audit.md): the audit of step 15: the brief of each of its refactorings, what the steps 16 to 23 settle first, what is sound and should be copied.
- [GitHub Pages usage](docs/github-pages-usage.md): the limits and rules of the host of the website.
- [Sound sources](docs/sound-sources.md): the sources of the sounds compared at step 11b and their terms.
- [Strudel usage](docs/strudel-usage.md): how the music is written and exported, the licenses of its sounds, the risks.
- [Font sources](docs/font-sources.md): the files of the three fonts, where they come from and their licenses.
- [Facts for the agents](docs/agents.md): what the shared agents of `claude-skills` read of Stepwise (`i18n-reviewer`: its texts, their readers, their rules).

## Steps

Design of the screens first (phases 3 and 4 of [process.md](process.md), with a sheet of the world elements before them), then a workspace that tries the riskiest part early (WebAssembly stepped at each frame, deployed), then the core in Rust, then the animations, the design system and the interface, then the content. This order departs from process.md on purpose (decided on 2026-11-10): the core doesn't depend on the mock-up, so it is built and tried with real programs first, and the animations and tokens are tuned closer to the code that uses them. Each step is split into sub-steps when it starts, if that helps. A row of a menu arrives with the step that codes its command, never greyed before it: a greyed row only means *not now*; a shortcut joins the panel **Keyboard shortcuts** the same way, once step 17 has brought the panel (decided on 2026-11-17).

Model: each step to come names its model. Fable 5.2 runs the steps whose design lasts and that the next ones copy (the design system, the shell of the application, the quality audit); Opus 5.5 runs the others, which build on decisions already made or are tuned with the owner (decided on 2026-11-10, each step named on 2026-11-15, to check at the retrospective). Fable 5.2 also runs the start of steps 16 and 17, where a design that the next steps copy is settled (the command of a screen, the edges of `Playback`), Opus 5.5 running the rest of each (decided on 2026-11-19, after the audit of step 15). The levels are designed by Opus 5.5 with the owner, who brings the pedagogy of the classroom, in the mock-up of steps 21c and 21d, and a subagent on Fable 5.2 reviews the whole progression before the pull request of 21d, as the levels grow harder (decided on 2026-11-28, to spare tokens; Fable 5.2 had the first levels and their pedagogy until then). At the start of a step whose model is not the one of the session, before anything else, ask the owner with a short form to switch with `/model`.

- [x] **0. Specifications** (#2)
- [x] **1. Sheet of the world elements** (#4, #5)
- [x] **2. Wireframes** (#6, #7, #8, #9)
- [x] **3. Mock-up** (#11, #12, #13, #14, #15, #16, #17)
- [x] **4. Workspace and probe** (#18, #19, #21, #22)
- [x] **5. Lexer** (#23)
- [x] **6. Parser** (#25, #26, #27)
- [x] **7. Checker** (#29, #30, #31)
- [x] **8. Map and levels** (#32, #33)
- [x] **9. Interpreter** (#34, #35, #36)
- [x] **10. WebAssembly bridge** (#37, #38, #39, #41)
- [x] **11. Animations and sounds** (#42, #45)
- [x] **12. Design system** (#46, #47, #48, #49)
- [x] **13. Application shell** (#50, #51, #52, #53)
- [x] **14. Map view** (#54, #55, #56, #57)
- [x] **15. Quality audit** (#58, #60, #61, #62, #63, #64, #66, #68)
- [x] **16. Code editor** (#70, #72, #73, #74, #75)
- [x] **17. Running** (#76, #77, #78, #79, #80, #81, #82)
- [x] **18. Sounds** (#84)
- [x] **19. Breakpoints and variables** (#85, #86)
- [x] **20. Command menu** (#87, #88)
- [x] **21. Levels** (#89, #93, #94, #95, #96, #102, #104, #105, #109, #110, #113, #114, #115, #116, #117, #118, #119, #120, #124, #125, #126, #127)
- [x] **23. Levels of chapters 1 to 4** (#97)
- [x] **24. Levels of chapters 5 to 11** (#98, #99, #100, #101, #111, #112)
- [x] **22. Manual** (#129, #130, #131, #132, #133, #134, #136, #138, #139, #140, #141, #142, #143, #144, #145, #146)
- [x] **25. Sandbox** (#147)
- [x] **28. Music** (#149, #150)
- [x] **26. Licenses** (#122)
- [ ] **30. The English texts** *(Opus 5.5)*: first, the goals of the levels by their rule (see Levels and progression in `specs.md`; the owner, 2026-12-12, at step 22e2): written before the manual, they explain the syntax of each new word, which the column **New** now opens in the manual, 20 of 68 over 50 words (*Blue doors* 89, *Where am I?* 83, *As high as far* 69, which writes `let steps = 0` and `steps = steps + 1`); each goal shortened and its English reviewed in the same pass, so that each is read once, chapter by chapter with the owner, the reviewer of the texts holding the rule too. Then a pass on every text of the translation files in English (`web/locales/en/`: the interface, the error messages, the levels with their goals and their hints, the manual), and on the comments of the starting codes of the levels, before the translation, so that the French translates an English already reviewed (the owner, 2026-12-07): a plain English that a French-speaking learner knows, without idioms, the same word for the same thing everywhere, the writing rules of the messages (see the [design system](docs/design-system.md)), the typos; the advice of a long line, *"Lines are easier to read under 80 characters."*, which a line of 80 doesn't get, where *Short lines*, which it opens, says 80 at most (seen in the code review of step 22e3). With a reviewer of the texts made at its start, `i18n-reviewer` (the owner's idea), which serves again at the translation. Split in four (decided on 2026-12-18): the reviewer first, then the texts from the most read to the longest, so that each part is read once; the levels in two halves, the interface and the errors too, and the manual in three of about 1,500 words of text each, as 30c1 and 30c2, the guide for the teachers with its second (decided on 2026-12-19).
  - [x] **30a. Reviewer of the texts** (#151)
  - [x] **30b1. Levels of chapters 1 to 7** (#152)
  - [x] **30b2. Levels of chapters 8 to 11** (#153)
  - [x] **30c1. Interface** (#154)
  - [x] **30c2. Errors** (#155)
  - [ ] **30d1. Manual, sections 1 to 5**: `your-first-program.md` to `loops.md` of `web/manual/en/` (1,486 words of text, counted by `texts.py`), as 30c1. At its start, a count of cells is named `distance` in the programs, where they wrote `steps`, which the glossary keeps for the steps of the program that the status bar counts (the owner, 2026-12-19, over `cells` and `steps` kept): in the whole manual, the starting codes of *Measuring tape* and *Parameterized upgrade*, the solutions and the mock-up of the interface; the name of two words of *Conventions*, `cells_to_go`, which holds beside its map. Seen in the reviews of step 30b2: **Escape** where Messages says **Esc** (`your-first-program.md`), and *its number* for the count of a `repeat` (`loops.md`). Seen in those of step 30c1: the entry of the sensors (`commands.md`) writes *floor cell*, where the command menu now says *free* and counts on the manual to define *free cell* once, and *the cell of the robot* and *that paint*, where the menu says *the robot’s cell* and *the color given*. Seen in those of step 30c2: the errors now say *a command* where *Commands* opens with *the built-in functions*, and the glossary expects the manual to define *command* once.
  - [ ] **30d2. Manual, sections 6 to 8 and 10, and the guide for the teachers**: `variables.md`, `functions.md`, `conventions.md` and `the-map.md` (1,276 words), and `docs/teachers-guide.md`, which no step read yet (283 words, without its codes and the titles of the levels). Seen in the reviews of step 30c1: the entry **Paint** of *The map* forgets the paint on the map from the start, which the legend now names.
  - [ ] **30d3. Manual, Errors**: `errors.md` alone (1,469 words), which the errors of step 30c2 open. Seen in the reviews of that step: it says that a function that calls itself *has a case* where it does not (*A function that calls itself without end*), a word to avoid, where the error now says *needs a situation*; the entry *A tab* says *a tab*, where the errors now say *a tab character*.
- [ ] **31. French translation** *(Opus 5.5)*, before the first release (the owner, 2026-12-07): the interface, the error messages, the levels and the manual in French, in `web/locales/fr/`, reviewed by the reviewer of step 30. The chapters and the levels already have their French titles, chosen with the owner on 2026-11-29 and kept on the mock-up of the levels (`title_fr`); the comments of the starting codes of the levels, in English in the level files until then (seen at step 8b). With it, the choice of the language: **EN · FR** in a corner of the title screen and in **Settings**, the language of the browser by default (the owner, 2026-12-06, at step 21h); changing it reloads the page, since `t()` isn't reactive (see the [quality audit](docs/quality-audit.md)). The status bar in a longer language: in a window of 1280 pixels, the English of its longest states fills the half of the code, and a French sentence would pass it by about 17 pixels; the bar hides what doesn't fit rather than pushing it past its edge (measured in the code review of step 17d). The goal in the panel of the home screen too: the longest English goals, four lines since they say their task alone (*The vote*, *Fizz buzz*, *Follow the signs*), leave 138 pixels above the tiles of the maps at 1280 × 720, a line taking 19 pixels, where the head of the robot rises about 29 pixels above a tile under the pointer (seen in the review of the animations of step 21h2c; measured again at step 30b2): a French goal holds up to nine lines there, past which it would push the tiles and **Play** out of the panel, which keeps its height, or pass under that head.
- [ ] **32. Graphical polish** *(Opus 5.5)*: the tiles of the map, which the owner will describe at its start, before the first release (asked by the owner on 2026-12-10).
- [ ] **27. First release** *(Opus 5.5)*: a pass on every screen in Firefox, Chrome and Safari (or WebKit), the keyboard alone, a screen reader (Orca) on **Clear all progress**, whose bar fills under `:focus-visible`, which a screen reader may not give in its browse mode (seen in the code review of step 21i3), a composition in the code of a level with locked lines (asked by the owner on 2026-11-30, seen in the second review of step 24c): the line of the task selected whole (a triple click, Shift+↓), then a dead key (`^` then `e`) or an input method, loses the line and the character in Chromium, which sends the deletion of the selection first, accepted since the locked lines stay whole, then the text composed at the start of the first locked line, refused; to try in each browser with a real dead key, and to fix before the release if it holds (the filter of `editor/locked-lines.ts` judges each transaction alone: it would remember the deletion it has just let through, or a text at the start of the locked lines during a composition would go on a line of its own above them, without touching the text that the browser composes), the README (what Stepwise is, its address, how to develop it), version 0.1.0 and its tag.
- [ ] **29. Two more challenges** *(Opus 5.5)*: two more levels of *Challenges*, so that the game counts 70 levels, after the first release (moved by the owner on 2026-12-08; first planned before the manual, so that version 1 counted 70, a round number for the release and its teaser, the owner, 2026-12-07). Designed with the owner in the mock-up of the levels, as at step 21d, at least three argued variants each, then written in `web/levels/`, their solutions in `crates/core/tests/solutions/` and their wrong ways in the tests, as at step 24d. Since the manual, the English pass and the French translation come before it, this step also chooses the sections of the manual that each of its levels links to, has their texts read by the reviewer of the texts of step 30, and writes them in French, their titles included; their codes join the guide for the teachers. *Challenges* then counts ten levels, more than the eight stones of a row of the path, which it fits today: its band grows to two rows, as the one of *Do the math* (seen on 2026-12-08, to look at on the home screen then).
