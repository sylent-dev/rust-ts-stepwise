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
- [Font sources](docs/font-sources.md): the files of the three fonts, where they come from and their licenses.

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
- [ ] **21. Levels** *(Opus 5.5)*, in nine sub-steps (decided on 2026-11-25, the bubble of the goal set apart from 21b on 2026-11-28): the level screen first, since it writes the progress, then the levels of the game drawn in a mock-up before the screens that show them (decided on 2026-11-28, as the world elements were drawn before the map), then the home screen, which reads the progress. Steps 23 and 24, which write the levels in their files, come right after the mock-up of the levels, before the bubble of the goal (decided on 2026-11-29), so that the bubble, the legend, the home screen and the codes are built on the real levels rather than on the drafts: they keep their numbers, which the code and the documents cite.
  - [x] **21a. The maps and the progress** (#89)
  - [x] **21b. The chapters, the header and the moves between levels** (#93)
  - [x] **21c. Levels of chapters 1 to 4, in a mock-up** (#94)
  - [x] **21d. Levels of chapters 5 to 11, in a mock-up** (#95)
  - [x] **Aside: what is open at the top of a mock-up** (#96)
  - [x] **23. Levels of chapters 1 to 4** (#97)
  - [x] **24. Levels of chapters 5 to 11** (#98, #99, #100, #101)
  - [x] **21e. The bubble of the goal** (#102, #104, #105, #109, #110)
  - [x] **24e. Two levels of debugging** (#111, #112)
  - [x] **21f. The success panel** (#113, #114)
  - [x] **21g. The legend of the map** (#115, #116)
  - [x] **21h. The title screen and the home screen** (#117, #118, #119, #120, #124)
  - [ ] **21i. The level codes**, in three sub-steps (decided on 2026-12-08): the codes first, in the level files, with their guide, nothing on screen; then the field that opens a level, which the progress keeps; then **Clear all progress**, which clears the levels opened by a code too.
    - [x] **21i1. The codes and the guide**: a field `level_code` in each level file (the owner, 2026-12-08, rather than a list apart), read and checked by the core, two codes never the same; the codes of the 68 levels, chosen with the owner; the guide for the teachers in `docs/`, with its sentence for the learner who finds it, held to the levels by a test.
    - [ ] **21i2. The field "Have a code?"**: the levels opened by a code, kept in the progress and shown on the path (their stones bold, the path yellow up to them); the field and **Unlock** in the panel of a level locked; in the guide for the teachers, where to type a code, and that its case doesn't matter.
    - [ ] **21i3. Clear all progress**: the button of the settings, held for 2 seconds, which takes every level back to its first state (its code and its breakpoints, the levels done and the levels opened by a code), in every tab.
- [ ] **29. Two more challenges** *(Opus 5.5)*: two more levels of *Challenges*, so that version 1 counts 70 levels, a round number for the release and its teaser (the owner, 2026-12-07). Designed with the owner in the mock-up of the levels, as at step 21d, at least three argued variants each, then written in `web/levels/`, their solutions in `crates/core/tests/solutions/` and their wrong ways in the tests, as at step 24d. Before the manual, which chooses the sections that each level links to; their codes join the guide of step 21i.
- [ ] **22. Manual** *(Opus 5.5)*: its Markdown sections, its search, the section of the map with the drawing of each element, the addresses of its sections and the links from the levels (the sections that each level links to, chosen here since the levels are written before the manual, the mock-up of the levels having no field for them: seen in the review of step 21d), the command menu (its button **Read the manual**) and the errors, **Read the manual** in the bubble of the goal and each word of its column **New**, a link to its entry (decided on 2026-12-05, at step 21e4), the link *The map in the manual* of the legend (decided on 2026-12-06, at step 21g), and the word *manual* in the offer of the hint, which names it first (its sentence then holds two links, where `tAround` cuts around one value alone: seen in the review of step 21e3a), and, in a level without a hint, as those of *Challenges*, the offer of the manual alone after three tries (*"Stuck? The manual may help."*, seen on 2026-12-05 at step 21e3b, to decide then), **Help › Look up in the manual**, and the group **Manual** of the panel **Keyboard shortcuts** (F1 and Ctrl+click, which says Cmd+click on a computer of Apple: the keys written as a sentence in the panel don't follow the computer yet, seen in the review of step 17f); Ctrl+click on a word of the code and F1 at the cursor (see Code editor in `specs.md`), whole (decided on 2026-11-20): a word of the language opens its entry, a function of the program puts the cursor on its definition, which the core gives as the names of step 20; its examples checked by the tests; its folder joins the list of `LICENSE-CONTENT` (step 26).
- [ ] **25. Sandbox** *(Opus 5.5)*: its open map, its saved code.
- [ ] **28. Music** *(Opus 5.5)*: two or three tracks for the background and one for the scene of the title screen, composed with the owner in live coding (algorave), heard only once the sound is turned on (asked by the owner on 2026-12-06, at step 21h1); its files join the list of `LICENSE-CONTENT` (step 26). Composed in Strudel (strudel.cc), live coding in the browser, with nothing to install, its tracks exported as files (decided on 2026-12-06, over Python with Renardo or Sardine, which need SuperCollider on the computer; its reasons go to `docs/technical-choices.md` at this step). To settle at its start, in the specifications: files encoded once (Ogg Opus), loaded only once the sound is on, where the sounds of the game are synthesized without a file; samples only under a license that allows it, synthesizers alone otherwise; the setting **Sounds** alone or a setting **Music** of its own; the screens where the background plays; and the music of the scene, which starts as the page opens, before any click, when the browsers still refuse to play a sound.
- [x] **26. Licenses** (#122)
- [ ] **30. The English texts** *(Opus 5.5)*: a pass on every text of the translation files in English (`web/locales/en/`: the interface, the error messages, the levels with their goals and their hints, the manual), and on the comments of the starting codes of the levels, before the translation, so that the French translates an English already reviewed (the owner, 2026-12-07): a plain English that a French-speaking learner knows, without idioms, the same word for the same thing everywhere, the writing rules of the messages (see the [design system](docs/design-system.md)), the typos. With a reviewer of the texts made at its start, `i18n-reviewer` (the owner's idea), which serves again at the translation: a subagent of the project, as `code-reviewer`, or a shared skill of [sylent-dev/claude-skills](https://github.com/sylent-dev/claude-skills), useful to every project with translations, to decide then.
- [ ] **31. French translation** *(Opus 5.5)*, before the first release (the owner, 2026-12-07): the interface, the error messages, the levels and the manual in French, in `web/locales/fr/`, reviewed by the reviewer of step 30. The chapters and the levels already have their French titles, chosen with the owner on 2026-11-29 and kept on the mock-up of the levels (`title_fr`); the comments of the starting codes of the levels, in English in the level files until then (seen at step 8b). With it, the choice of the language: **EN · FR** in a corner of the title screen and in **Settings**, the language of the browser by default (the owner, 2026-12-06, at step 21h); changing it reloads the page, since `t()` isn't reactive (see the [quality audit](docs/quality-audit.md)). The status bar in a longer language: in a window of 1280 pixels, the English of its longest states fills the half of the code, and a French sentence would pass it by about 17 pixels; the bar hides what doesn't fit rather than pushing it past its edge (measured in the code review of step 17d). The goal in the panel of the home screen too: the longest English goal, the one of *Blue doors*, leaves 25 pixels above the tiles of the maps at 1280 × 720, where the head of the robot rises about 29 pixels above a tile under the pointer (seen in the review of the animations of step 21h2c), and a longer French one would push the tiles and **Play** out of the panel, which keeps its height, or pass under that head; a goal that scrolls or a smaller scene, to decide with the French texts in sight (measured in the code review of step 21h2b).
- [ ] **27. First release** *(Opus 5.5)*: a pass on every screen in Firefox, Chrome and Safari (or WebKit), the keyboard alone, a composition in the code of a level with locked lines (asked by the owner on 2026-11-30, seen in the second review of step 24c): the line of the task selected whole (a triple click, Shift+↓), then a dead key (`^` then `e`) or an input method, loses the line and the character in Chromium, which sends the deletion of the selection first, accepted since the locked lines stay whole, then the text composed at the start of the first locked line, refused; to try in each browser with a real dead key, and to fix before the release if it holds (the filter of `editor/locked-lines.ts` judges each transaction alone: it would remember the deletion it has just let through, or a text at the start of the locked lines during a composition would go on a line of its own above them, without touching the text that the browser composes), the README (what Stepwise is, its address, how to develop it), version 0.1.0 and its tag.
