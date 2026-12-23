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

Model: each step to come names its model. Fable 5.2 runs the steps whose design lasts and that the next ones copy (the design system, the shell of the application, the quality audit); Opus 5.5 runs the others, which build on decisions already made or are tuned with the owner (decided on 2026-11-10, each step named on 2026-11-15, to check at the retrospective). Fable 5.2 also runs the start of steps 16 and 17, where a design that the next steps copy is settled (the command of a screen, the edges of `Playback`), Opus 5.5 running the rest of each (decided on 2026-11-19, after the audit of step 15). The levels are designed by Opus 5.5 with the owner, who brings the pedagogy of the classroom, in the mock-up of steps 21c and 21d, and a subagent on Fable 5.2 reviews the whole progression before the pull request of 21d, as the levels grow harder (decided on 2026-11-28, to spare tokens; Fable 5.2 had the first levels and their pedagogy until then). Opus 5.6 takes the place of Opus 5.5 for the steps to come (the owner, 2026-12-23). At the start of a step whose model is not the one of the session, before anything else, ask the owner with a short form to switch with `/model`.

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
- [x] **30. The English texts** (#151, #152, #153, #154, #155, #156)
- [x] **31. French translation** (#157, #158, #159, #160, #161, #162, #163, #164)
- [ ] **32. Graphical polish** *(Opus 5.6)*: the tiles of the map, before the first release (asked by the owner on 2026-12-10). Split once their look was chosen (decided on 2026-12-23): the decision first, then the map of the application, then what follows its colors.
  - [x] **32a. Look of the tiles** (#165)
  - [x] **32b. Tiles in the application** (#166): the new floor, walls and shadows wherever a map shows (the levels, the home screen, the sandbox, the manual, the legend), as [`docs/mockups/tiles.html`](docs/mockups/tiles.html) draws them (`KEPT` in `tiles/looks.js` holds the values). The walls, drawn cell by cell until then, become one shape: the outline of each mass of walls, traced from the cells as `tiles/outline.js` does, which their rounded corners and their shadow follow.
  - [ ] **32c. What follows the map**: the sheet of the world elements and the mock-ups that draw its floor and its walls, cell by cell until then with `wall.svg`, `wall-rim.svg` and `wall-edge.svg`, which only they still read: these files go with it, from the list of `LICENSE-CONTENT` too, and the mock-ups draw the wall of the legend as the application does. The mock-up of the animations too (`world-elements/motion.js`), the reference of the animations: the shadow of the robot at rest and in its hop, those of the items on the floor and in the pincer. Then two colors to decide with the owner on the mock-up of the interface. The ground of the title screen and of the home screen (`--home-ground`), the color of the floor in Day Desk: nearly white, it leaves the bands of the chapters, a translucent white, at 1.08:1 at best (1.27:1 today). The links of the goal (`--goal-link`), the slate of the walls until 32b: recommended to stay as they are, since the graphite would hardly show on the bubble of Night Desk; then the texts that name the slate of the walls (`docs/design-system.md`, `goal-link.css`). The token `--robot-ink`, which draws the whole map since 32b, takes a name of its role (`--world-ink`, recommended), on the home screen and in the mock-ups too.
- [ ] **27. First release** *(Opus 5.6)*: a pass on every screen in Firefox, Chrome and Safari (or WebKit), the keyboard alone, a screen reader (Orca) on **Clear all progress**, whose bar fills under `:focus-visible`, which a screen reader may not give in its browse mode (seen in the code review of step 21i3), a composition in the code of a level with locked lines (asked by the owner on 2026-11-30, seen in the second review of step 24c): the line of the task selected whole (a triple click, Shift+↓), then a dead key (`^` then `e`) or an input method, loses the line and the character in Chromium, which sends the deletion of the selection first, accepted since the locked lines stay whole, then the text composed at the start of the first locked line, refused; to try in each browser with a real dead key, and to fix before the release if it holds (the filter of `editor/locked-lines.ts` judges each transaction alone: it would remember the deletion it has just let through, or a text at the start of the locked lines during a composition would go on a line of its own above them, without touching the text that the browser composes), the README (what Stepwise is, its address, how to develop it), version 0.1.0 and its tag.
- [ ] **29. Two more challenges** *(Opus 5.6)*: two more levels of *Challenges*, so that the game counts 70 levels, after the first release (moved by the owner on 2026-12-08; first planned before the manual, so that version 1 counted 70, a round number for the release and its teaser, the owner, 2026-12-07). Designed with the owner in the mock-up of the levels, as at step 21d, at least three argued variants each, then written in `web/levels/`, their solutions in `crates/core/tests/solutions/` and their wrong ways in the tests, as at step 24d. Since the manual, the English pass and the French translation come before it, this step also chooses the sections of the manual that each of its levels links to, has their texts read by the reviewer of the texts of step 30, and writes them in French, their titles included; their codes join the guide for the teachers. *Challenges* then counts ten levels, more than the eight stones of a row of the path, which it fits today: its band grows to two rows, as the one of *Do the math* (seen on 2026-12-08, to look at on the home screen then).
