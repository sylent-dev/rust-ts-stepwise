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
- [Steam usage](docs/steam-usage.md): what a store page of Steam asks for, its cost and its delays.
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
  - [x] **27b. Tests by hand** (#172)
  - [x] **27d. Signature** (#173)
  - [x] **27f. Two more challenges** (#174)
  - [x] **27j. First demo** (#177, #178)
  - [x] **27i. Robot driving licence** (#175, #176, #179, #180, #181)
  - [ ] **27l. The contents in the manual beside the code** *(Opus 5.6)*: the drawer of the manual (F1, **Help › Manual beside the code**) lets the learner see what the manual holds, as its page does, rather than search without knowing what to look for (asked by the owner on 2026-12-30, before 27k2, so before the test with a class too). Its texts are those of the page, but nothing in it lists them, seen in the application that day: no list of the sections nor of their parts; opened on no word, it shows its search over the first section; opened on a word, it shows its entry and the rest of its section, what comes before out of reach; its place (*Manual › 5. Loops*) is no link; at the end of a section, nothing leads on. In one pull request (branch `feat/manual-drawer-contents`): the mock-up first, without a wireframe (the owner, 2026-12-30), then [Manual](specs.md#manual), then the code:
    - To choose by the owner on the mock-up, the three drawn live and compared with tabs: where the list of the sections and their parts stands in 640 pixels. **A**, under the search in place of the text, as the drawer opens on no word, the steps of the place leading back to it and to the whole section (recommended: the text keeps its width); **B**, in a column beside the text, as on the page, which leaves the text about 390 pixels; **C**, in a list that opens from the place.
    - To settle with it: whether a word looked up still opens at its entry alone (chosen by the owner on 2026-12-13), its section one click away, or in its whole section scrolled to it.
    - To keep: F1 on a word leads straight to its entry; one Escape closes one thing; the keyboard goes through the list as through the page's. The list of the sections, written in `manual/manual-page.svelte`, becomes a component that the page and the drawer share. Its tests in the three browsers (`web/e2e/drawer.spec.ts`).
  - [ ] **27k. Session journal** *(Opus 5.6)*: what happens in the game during a session with a class, written down in the browser and exported as a file by hand, so that the test with a class (27g) says where the game blocks beginners, then the numbers of the whole class, shown at the end of the session (asked by the owner on 2026-12-28; see [Session journal](specs.md#session-journal) and [Numbers of the class](specs.md#numbers-of-the-class)). Before 27g, so merged by Monday 2027-01-18 too. Split on 2026-12-30:
    - [x] **27k1. Mock-up** (#182)
    - [ ] **27k2. Recording**: the events, their limit and their storage, with their tests; nothing shows, since no address turns the journal on yet. What the game already knows is read where it is: the tries, the hint, the errors, the steps. What it doesn't know yet: the cells that the robot moved by, counted as the steps run, **Instant** included, and the end of a program that the learner stops, which nothing tells today (`onTryEnded` in `web/src/lib/level-screen/program.ts`), a page closed included. The storage tells every refusal to the banner of the progress (`web/src/lib/storage/store.ts`): the one of the journal must stay silent. In a commit of its own, the fragile Firefox test of the [backlog](docs/backlog.md).
    - [ ] **27k3. The page of the journal**: `/journal`, which starts, exports and clears it, and its mark on the screens, in the two languages, its words in the [glossary](docs/glossary.md), tested in the three browsers.
    - [ ] **27k4. Numbers of the class**: `/journal/class`, which adds up the files of a class and shows its numbers. Drawn on the mock-up first, then coded; the two in one pull request if it stays small enough for one review.
  - [ ] **27g. Test with a class**: the students of the owner play on **Thursday 2027-01-21**, on the website deployed, before the game is announced (the owner, 2026-12-24). Everything before it merged by Monday 2027-01-18, and nothing merged on the day, since each merge deploys. To prepare: a guide in `docs/tests/` for the owner (how the session goes, what to watch: where the students stop, what they ask, what they never find), a few questions for the students, without a name or anything personal, and the codes of the levels at hand; the session journal (27k) started on each computer, what the students are told of it, then its files gathered and the journals cleared at the end. To check before, on the computers of the room: the window, the browser, the sound, and whether the network lets `stepwise.sylent.tools` through. Then what it found is sorted with the owner: corrected before the release, or in the backlog.
  - [ ] **27c. Address**: a domain of its own for Stepwise, or `stepwise.sylent.tools` kept (asked by the owner on 2026-12-24). Set aside by the owner the same day, since a domain is paid for each year, until the test with the class: the students play at `stepwise.sylent.tools`. Settled before the release: the browser keeps the progress of a learner by address, so a change made later would start every learner from zero, and the README and the links of the teachers carry the address. To look at with the owner: the names still free, their price each year and not the first one alone, the other products named Stepwise, and whether the filters of the schools let a new domain through. If it changes: the DNS, the domain in the settings of Pages and its verification, a new deployment (see Address in [GitHub Pages usage](docs/github-pages-usage.md)), a redirection from `stepwise.sylent.tools`, and the address written in the documents, the mock-up and `web/vite.config.ts`.
  - [ ] **27h. Release**: the README (what Stepwise is, a screenshot of the game, its address, how to develop it), version 0.1.0 and its tag. Without an animation, which comes with step 33 (the owner, 2026-12-24).
- [ ] **33. Steam page** *(Opus 5.6)*: the content of a store page that makes one want to play (asked by the owner on 2026-12-24): the capsules, the screenshots, the trailer and the texts, in English and in French, from the rules of [Steam usage](docs/steam-usage.md). After the test with the class and the release, so that they show the game as it stays. To settle first with the owner: what is sold there, the paid version of the [Backlog](docs/backlog.md) with levels of its own, as thought until now, or the game as it is; the 100 dollars that Steam asks for each game, not paid before the content is ready; the name shown. The images are designed as the mock-ups are, several leads compared on a page. The desktop application itself is a step of its own, once the page is decided. With its trailer, the **teaser of *Fizz buzz*** (asked by the owner on 2026-11-29, step 27e until 2026-12-24, moved here by them so that it takes the time it needs): the robot painting the multiples of 3, of 5 and of both, a test of the job interviews that a developer or a teacher recognizes at a glance, for the README and the posts too; never the address nor the number of levels, so that neither makes it again. To look at for both: a tool that makes videos, driven by Claude through an MCP server, such as [Higgsfield](https://higgsfield.ai/mcp) (the owner, 2026-12-24): its price, since each video made that way takes paid credits, the rights it leaves on them, whether it keeps the drawings of the game exact, and what Steam asks to say of it.
