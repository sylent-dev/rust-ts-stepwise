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
- [x] **32. Graphical polish** (#165, #166, #168)
- [ ] **27. First release** *(Opus 5.6)*: a pass on every screen in Firefox, Chrome and Safari, then the release. Split into sub-steps when it started (decided on 2026-12-23), once the tests in a real browser had run a first time in Firefox and in WebKit.
  - [x] **27a. The three browsers** (#170)
  - [x] **27b. Tests by hand** (#172): a guide, [`docs/tests/play-the-game.md`](docs/tests/play-the-game.md), a template run again before every release: the owner plays the game on the website deployed, in two browsers, then with the keyboard alone. Played on 2026-12-24: one thing to change, **Unlock**, amber from the first letter of a code. Kept short on purpose, and left out of the first release, in the [Backlog](docs/backlog.md) (both decided with the owner on 2026-12-24): a session with a screen reader, what a real Mac alone shows, and a dead key typed over a line that touches the locked lines.
  - [ ] **27c. Address**: a domain of its own for Stepwise, or `stepwise.sylent.tools` kept (asked by the owner on 2026-12-24). Settled before the release: the browser keeps the progress of a learner by address, so a change made later would start every learner from zero, and the teaser, the README and the links of the teachers carry the address. To look at with the owner: the names still free, their price each year and not the first one alone, the other products named Stepwise, and whether the filters of the schools let a new domain through. If it changes: the DNS, the domain in the settings of Pages and its verification, a new deployment (see Address in [GitHub Pages usage](docs/github-pages-usage.md)), a redirection from `stepwise.sylent.tools`, and the address written in the documents, the mock-up and `web/vite.config.ts`.
  - [ ] **27d. Signature**: who made Stepwise, the owner under the name **SYLENT**, with Claude (asked by the owner on 2026-12-24). To decide with them in the mock-up: where it stands (a quiet line on the title screen, which was kept as light as it can be on purpose, a small panel *About*, a row of the menu **Help**) and what it tells. With it, a link to the source code (seen at step 26): the AGPL asks a modified copy put online to offer its source to its players (section 13), which the owner isn't bound to; a link already there leads a copy to keep it, with the address of its own code. And the credit that the CC BY asks, so that a copy that keeps the line carries both. To settle first: the name of that credit, *"Stepwise" by Aunim HASSAN* today in `LICENSE-CONTENT`, as in the README and `Cargo.toml`.
  - [ ] **27e. Teaser of *Fizz buzz***: the short animation described in [Backlog](docs/backlog.md), for the README and the posts that announce the release, once the owner confirms that it comes before the tag (recommended).
  - [ ] **27f. Release**: the README (what Stepwise is, its address, how to develop it), version 0.1.0 and its tag.
- [ ] **29. Two more challenges** *(Opus 5.6)*: two more levels of *Challenges*, so that the game counts 70 levels, after the first release (moved by the owner on 2026-12-08; first planned before the manual, so that version 1 counted 70, a round number for the release and its teaser, the owner, 2026-12-07). Designed with the owner in the mock-up of the levels, as at step 21d, at least three argued variants each, then written in `web/levels/`, their solutions in `crates/core/tests/solutions/` and their wrong ways in the tests, as at step 24d. Since the manual, the English pass and the French translation come before it, this step also chooses the sections of the manual that each of its levels links to, has their texts read by the reviewer of the texts of step 30, and writes them in French, their titles included; their codes join the guide for the teachers. *Challenges* then counts ten levels, more than the eight stones of a row of the path, which it fits today: its band grows to two rows, as the one of *Do the math* (seen on 2026-12-08, to look at on the home screen then).
