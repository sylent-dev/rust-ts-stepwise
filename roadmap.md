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
  - [x] **21d. Levels of chapters 5 to 11, in a mock-up**: from *And, or, not* to *Challenges* (*Do the math* and *Challenges* added on 2026-11-28), on the same page, with the ideas that the cards of chapters 1 to 4 keep for them (their notes **Why**); before its pull request, the review of the whole progression by a subagent on Fable 5.2, chapters 1 to 4 included. At its end, the names of every chapter and level, in English and in French, chosen with the owner (2026-11-29).
  - [ ] **Aside: what is open at the top of a mock-up** *(Opus 5.5)*, right after 21d, without a letter so that the sub-steps keep theirs (asked by the owner on 2026-11-28, at step 21d): what is still open goes at the top of the page, a new section or a new item of a section, so that the owner finds it at once; once decided, it moves to its place in the order of the page (the screens, the game), in the same commit as the decision, so that the mock-up, which becomes the reference, reads in order. In the skill `html-mockups` and in `CLAUDE.md`, which today only put a new section at the top; then the same change in the template repositories that carry the skill, a pull request each.
  - [ ] **23. Levels of chapters 1 to 4** *(Opus 5.5)*: from *Hello, robot* to *Look and decide*, written in their files from the mock-up of the levels, drawn at step 21c and named at step 21d (their maps, their texts, their starting code), each variant solved by a test, the harness of the solutions first (see [Quality audit](docs/quality-audit.md#to-settle-first-by-step)). What a level and a chapter say beyond their titles comes with this step, rather than with the screens that show it (moved on 2026-11-29, with the order of the steps): the goal and the hint of a level, how a part that a level may leave out, as its hint, is named and checked (until then left to 21e, as the comments of `levels.ts` and `levels.ftl` say), how a goal marks its code, which the bubble shows on a chip, and the idea of a chapter (until then with 21h). A level never takes the stable name of a draft level (`the-staircase` is one): the progress saved under it would pass to the new level (seen in the review of step 21c).
  - [ ] **24. Levels of chapters 5 to 11** *(Opus 5.5)*: from *And, or, not* to *Challenges*, written in their files from the mock-up of step 21d, each variant solved by a test. The locked lines of a starting code, for the levels of *Teach the robot*: a field of the level file, the lines that the editor refuses to change, and their padlock in the margin, drawn first in the mock-up of the interface (decided on 2026-11-29). The goal of the last line printed, for *Tell me how far*, *Square meters*, *Where am I?* and *New record!*: a field of the goals of a map, checked by the core with the others, and its note in the console.
  - [ ] **21e. The bubble of the goal**: its robot saying the title, the goal, **Show hint** and its hint, the column **New**, **Let's go** and the robot crossing it, the bubble opening by itself the first time, **Level › Goal**, and the place and the number of the level in the header opening it. **Read the manual** comes with step 22. The code of a text in Manrope on a chip (decided on 2026-11-29, see Code in a message in `docs/design-system.md`): drawn first in the mock-up of the interface, in both themes, its colors in the design variables, then in the bubble and in the details of the command menu, already coded.
  - [ ] **21f. The success panel**: its animation, the number of lines and of steps, what the learner used (*"# You used"*, a walk of the checked tree in the core), **Next level**, **Stay on this level** and **All levels**.
  - [ ] **21g. The legend of the map**: its bubble with the elements present on the map, the new ones marked *New* (the levels of the mock-up say which; the mark of a goal not met, seen only after a run, has no level yet), the dot on the button **Legend**, and **Help › Legend of the map**.
  - [ ] **21h. The home screen**: the path of the stones, the bands of the chapters, the squares of the maps, the robot on the level chosen, the panel of the level chosen with its scene and **Play**.
  - [ ] **21i. The level codes**: the field *"Have a code?"* of the home screen, the guide of the codes for the teachers, with its sentence for the learner who finds it, and **Clear all progress** in the settings.
- [ ] **22. Manual** *(Opus 5.5)*: its Markdown sections, its search, the section of the map with the drawing of each element, the addresses of its sections and the links from the levels (the sections that each level links to, chosen here since the levels are written before the manual, the mock-up of the levels having no field for them: seen in the review of step 21d), the command menu (its button **Read the manual**) and the errors, **Help › Look up in the manual**, and the group **Manual** of the panel **Keyboard shortcuts** (F1 and Ctrl+click, which says Cmd+click on a computer of Apple: the keys written as a sentence in the panel don't follow the computer yet, seen in the review of step 17f); Ctrl+click on a word of the code and F1 at the cursor (see Code editor in `specs.md`), whole (decided on 2026-11-20): a word of the language opens its entry, a function of the program puts the cursor on its definition, which the core gives as the names of step 20; its examples checked by the tests.
- [ ] **25. Sandbox** *(Opus 5.5)*: its open map, its saved code.
- [ ] **26. Content license** *(Opus 5.5)*: the code stays under MIT or Apache 2.0; the content (levels, drawings, sounds, texts of the manual) goes under CC BY-NC-ND 4.0, so that nobody sells it nor publishes a modified or extended copy of the game, a paid version on Steam being considered (see the [backlog](docs/backlog.md)). A license file for the content with the list of the folders it covers; a sentence in the README that grants more to teachers and trainers (using Stepwise in their lessons, paid ones included, and adapting the levels for their learners), since "non-commercial" is unclear for a paid training; the `license` field of `Cargo.toml` left to the code. What was published before under MIT or Apache 2.0 stays so for those versions. Not legal advice: to have read by a professional before a paid release (decided on 2026-11-10).
- [ ] **27. First release** *(Opus 5.5)*: a pass on every screen in Firefox, Chrome and Safari (or WebKit), the keyboard alone, the README (what Stepwise is, its address, how to develop it), version 0.1.0 and its tag.
