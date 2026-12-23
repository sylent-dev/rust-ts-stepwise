# CLAUDE.md

## Communication

- Always communicate with the user in French through the Claude Code harness (chat responses, explanations, questions).
- Address the user informally, with « tu » (tutoiement), never « vous », in every session.

## Naming conventions

- Follow Rust conventions: Rust source files and module directories use snake_case (e.g. `src/file_parser.rs`, `src/user_settings/`).
- All other files and directories use kebab-case (e.g. `docs/getting-started.md`, `scripts/`).
- Standard names keep their conventional form (e.g. `Cargo.toml`, `README.md`, `CLAUDE.md`).
- File and directory names must be in English.

## Language

- Everything in the project (code, identifiers, comments, documentation, commit messages) must be written in English.
- Exception: the translations of the user interface, if the project has any. Only the translated strings and their comments are in the other language; the code stays in English.
- If the user interface is translated, its texts are never hard-coded: each message goes into the translation file of every language (English is the reference), read with the library chosen in `docs/technical-choices.md`.
- Exception: the code review notes in `outputs/` are written in French.

## Specifications and roadmap

- Before writing code, describe the expected behavior of the application in `specs.md`, then split the work into steps in `roadmap.md`, and write the technical choices and their reasons in `docs/technical-choices.md`.
- At the start of each session, read `roadmap.md` to know the progress; when asked to continue, resume at the first unchecked step.
- At the start of each step, before writing any code, judge whether splitting it into sub-steps (2a, 2b…) helps, and how finely: the split must be an advantage, never a burden, and its granularity is Claude Code's call at each step. A sub-step is one pull request with one coherent change that can be reviewed in one pass and tested on its own, without leaving the application broken in between; a small step stays whole, since each pull request also costs a review, the checks and an archive. Propose the split to the owner, then write it in `roadmap.md`.
- Each step is delivered in its own pull request, which checks the step's box in `roadmap.md`.
- Keep `roadmap.md` consistent with `specs.md` when the specifications change.
- Keep `roadmap.md` short, since it is read at every session: the steps to come in detail, one line per step done with its pull requests. Once the pull request of a step (or of a sub-step) is merged, move the detail of the step to `docs/roadmap-archive.md` in the first commit of the pull request of the next step, rather than in a pull request of its own. Reference notes (technical choices, rules of the external services) live in `docs/`, linked from `roadmap.md`, and are read only by the steps that need them.
- Ideas, polish and edge cases found along the way that the current step doesn't need go to `docs/backlog.md`, never into the steps of `roadmap.md`: the roadmap keeps only the path to the next version. The owner decides when an entry of the backlog becomes a step.
- Read `specs.md` by section: list its headings first (`grep -n '^#' specs.md`), then read only the sections the step needs.
- When the pull request of a step (or of a sub-step) is merged, tell the owner that the step is done and remind them to start a new session for the next step by typing `/clear` (give them the command): a fresh session costs far fewer tokens, and `roadmap.md` and the memory hold what is needed to resume.

## Connectors

- The claude.ai connectors (Claude Docs and the others) are turned off for the project in `.claude/settings.json` (`disableClaudeAiConnectors`): their instructions and tools would be sent with every message. Remove the setting only if the project needs one of them.
- The skills a project doesn't use (documents, slides, spreadsheets, browsers, charts, Claude API…) are hidden from the model in the same file (`skillOverrides`, `user-invocable-only`): their descriptions would be sent with every message. The owner can still run them with `/<name>`; to give one back to the model, remove its line or use `/skills`.
- The shared skills (`html-mockups`, `excalidraw-wireframes` and the others) come from [sylent-dev/claude-skills](https://github.com/sylent-dev/claude-skills), linked into `~/.claude/skills/` on each computer (see its README): one source of truth for every project, never copied into `.claude/skills/`. A lesson that improves one of them goes back to that repository; a rule of this project only stays in this file or in `docs/`.

## Working folders

Two folders are the exchange area between the owner and Claude Code. They are ignored by Git, except their `.gitkeep`, and hold only temporary files.

- `inputs/`: what the owner gives for context: screenshots, examples, references, copied texts. Read them when the owner points to them; never commit, move or delete them unless asked.
- `outputs/`: what Claude Code produces for the owner: reports, code review notes, previews, screenshots. Name them `<YYYY-MM-DD>-<subject>.<ext>` when they are meant to be kept for a while.
- At the end of a numbered step (not of a sub-step), propose to tidy both folders (`tidy-io-folders` skill), and run it on the owner's word.
- Anything meant to last goes elsewhere and is committed: documentation in `docs/`, the files that the website serves as they are in `web/static/` (the icon of the tab, the fonts), test data next to the tests. The drawings of the world elements stay with their sheet in `docs/mockups/world-elements/daylight/`, where the application reads them through `web/src/lib/elements.ts` alone (see World elements in `docs/technical-choices.md`).

## Process

- Follow the phases of `process.md`: specifications, wireframes, mock-up, design system, then the build, one pull request per step.
- For a user interface, start with editable Excalidraw wireframes in `docs/wireframes/` (grayscale, one group per block; `excalidraw-wireframes` skill), and build the HTML mock-up only once the owner has approved the layout (`html-mockups` skill).
- During the specifications, check the documentation, rate limits and terms of use of every external service, and record its limits and the risks the owner accepts, with their date, in a note of `docs/` linked from `roadmap.md` (e.g. `docs/<service>-usage.md`).
- This project adds a phase of its own between the specifications and the wireframes: draw every element of the world map one by one (floor, walls, paints, objects, goals, the robot in its four directions) on a sheet of elements in `docs/mockups/`, in 3 or 4 styles compared with tabs, then all together on a small map to check that they fit together. The elements are SVG files, reused as they are by the application.
- For the mock-up, compare 3 or 4 styles that explore new directions for this application. `design-journal.md` records the past design experiences: use it as a source of ideas for one style at most, never as default rules. Give each open decision its own control on the mock-up page (tabs for a few distinct variants, lists that apply at once for values that combine, such as a font per role, sliders for values tuned by eye; see the `html-mockups` skill), and remove it once decided. What is still open in the mock-up goes at the top of the page, a new section or a new item of a section, so that the owner finds it at once; once decided, it moves to its place in the order of the page (the screens, the game), in the same commit as the decision, so that the mock-up, which becomes the reference, reads in order. Past ten sections, a table of contents under the header links to each.
- A mock-up is split into small files (the shared styles and scripts, one style sheet and one script per block, one script per section), so that a change reads only what it needs.
- Each time the mock-up changes (a new mock-up, a new section, any change to its page or its files), give the owner its link at once, served: serve the folder that holds it (`python3 -m http.server <port> --bind 127.0.0.1`, kept running in the background; another port when one is taken, e.g. by the server of another worktree), check that the page answers with the change, and give `http://127.0.0.1:<port>/docs/mockups/<name>.html#section-<n>`, with the titles of the section and of the windows to look at. Never a `file://` path: a sandboxed browser may not open it.
- Once approved, the mock-up (its page and its folder) is the single source of truth of the interface. A design change goes into the mock-up first, then into `specs.md` and into the code when that part is already coded. The wireframe only fixed the first layout and isn't kept up to date.
- Check a visual change with a few screenshots, of the window concerned only, and delete them once looked at: they are for this check, not for the owner, who looks at the mock-up and the application themselves.

## Git workflow

- Never commit or push directly to `main`.
- For each task, create a dedicated branch from `main`, commit and push only on that branch.
- Every change must go through a pull request targeting `main`.
- Each time a pull request is opened or updated, give the owner its full link (`https://github.com/<owner>/<repository>/pull/<number>`), not only its number.
- Merge pull requests with **Squash and merge** only, so that each pull request becomes one commit on `main`, titled in Conventional Commits. The repository allows only squash merging and deletes the branch once merged; check these settings on every new repository (`gh repo edit --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge`).
- Name branches `<type>/<short-description>` in kebab-case, using the commit types below (e.g. `feat/dark-mode`, `fix/settings-save`).
- Never switch branches in the main project directory while the owner may be testing a branch there (for example with `cargo run`): it would change the code they run. Work on any other branch in a separate Git worktree outside the project (`git worktree add <directory> -b <branch> origin/main`), and remove it with `git worktree remove <directory>` once the work is pushed.
- When the owner says they aren't running or testing anything, work on the task branch in the main project directory instead, so that they can follow the files changing in their editor; switch it back to `main` once the pull request is merged.

## Commit messages

Follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Pull request titles use the same format.

```
<type>(<optional scope>): <description>

<optional body: what and why>

<optional footer>
```

| Type | Use for |
|---|---|
| `feat` | A new feature for the user. |
| `fix` | A bug fix. |
| `docs` | Documentation only (`README.md`, `specs.md`, `roadmap.md`, `CLAUDE.md`, doc comments). |
| `style` | Formatting with no code change. |
| `refactor` | A code change that neither fixes a bug nor adds a feature. |
| `perf` | A performance improvement. |
| `test` | Adding or fixing tests only. |
| `build` | Build system or dependencies (`Cargo.toml`, `Cargo.lock`). |
| `ci` | CI configuration (`.github/`). |
| `chore` | Other maintenance (tooling, `.gitignore`, Claude Code agents). |
| `revert` | Reverting a previous commit. |

- Scope: optional, the module or area concerned (e.g. `feat(settings): ...`, `fix(parser): ...`).
- Description: imperative mood, lowercase, no final period, 72 characters max (e.g. `feat(settings): save the settings atomically`).
- Breaking change: add `!` after the type or scope (e.g. `feat(settings)!: ...`) and explain it in a `BREAKING CHANGE:` footer.

## Code review

- Before opening any pull request that changes code or its build (`crates/`, `web/`, tests, `Cargo.toml`, `clippy.toml`, `build.rs`, `rust-toolchain.toml`, `.github/workflows/`), run the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) on the branch.
- Run it once per pull request, on the whole branch, to save tokens; a step too large for one review is split into sub-steps in `roadmap.md`.
- It writes its recommendations, in French, to `outputs/<YYYY-MM-DD>-<branch>-code-review.md`. These notes are ignored by Git.
- When the pull request touches the animations (the map, the robot, a transition of the interface), also run the `animation-reviewer` subagent (`.claude/agents/animation-reviewer.md`), once, beside `code-reviewer`: it checks what can be measured (an action visible long enough at every speed, the state at rest in both themes, the stacking order, less motion), the taste staying with the owner. It writes to `outputs/<YYYY-MM-DD>-<branch>-animation-review.md`.
- When the pull request changes texts that the learners or the teachers read (`web/locales/`, `web/manual/`, the starting codes of `web/levels/`, `docs/teachers-guide.md` and its translation in `docs/fr/`), also run the shared `i18n-reviewer` agent, once, beside `code-reviewer` when the code changes too: it reads the facts of Stepwise in `docs/agents.md` and the glossary, `docs/glossary.md`, and writes, in French, to `outputs/<YYYY-MM-DD>-<branch>-i18n-review.md`.
- Summarize the recommendations to the user and apply only the ones they approve, then open the pull request.

## Development

- The Rust code is a Cargo workspace: `crates/core` (`stepwise-core`), the language and the map, a plain library tested without a browser; `crates/wasm` (`stepwise-wasm`), the bridge that exposes the core to the interface in WebAssembly, which only converts the arguments and the results.
- The interface is the SvelteKit application of `web/`, in TypeScript strict; its npm commands run from `web/`. `npm run wasm` builds the core and its JavaScript glue into `web/src/lib/wasm/` (ignored by Git); `dev`, `build`, `lint`, `check` and `test` run it first.
- `web/src/lib` holds a folder per domain or block of the specifications (`map/`, `levels/`, `level-screen/`, `settings/`…), with its components, its pure logic, its state (`current-*.svelte.ts`), its saved shape (`saved-*.ts`), its tests and what they share (`test-support.ts`), and no sub-folder: a domain that grows becomes two folders; its root keeps only what no domain owns and every folder may import (`i18n.ts`, `icon.svelte`), never the state of a screen, and imports no folder itself (its tests may). The routes import the folders, never the other way; `core/`, `map/` and `page/` import no screen: `core/` only `page/` (and `wasm/`, the generated module, which `core/core.ts` alone reads in the application), `map/` only `core/`, `page/` only `styles/` (its tests read more), `styles/` no folder; `editor/`, a block of the level screen, imports only `core/` (its tests read more). A file of the same folder is imported by a relative path (`./name.ts`), anything else by `#lib/`, always with `import … from`: the imports that ESLint reads to hold this rule (`web/eslint.config.js`; see Layout of the interface code in `docs/technical-choices.md`).
- A command of a screen (**Undo**, **Run**) is written once, as a `ScreenCommand` (`web/src/lib/shell/commands.ts`), with its text, its shortcut, its state and what it runs: the row of its menu, its shortcut, the tip of its button and the panel of the shortcuts all read it. A shortcut is never bound in CodeMirror nor heard by a listener of its own: the one listener of the screen hears it (`shell/screen-shortcuts.svelte`), and `editor/` only names what the screen may ask it (`edit-names.ts` and `edits.ts`; see Commands of a screen in `docs/technical-choices.md`).
- TypeScript is stricter than `strict` and ESLint reads the types, for every file (`web/tsconfig.json`, `web/eslint.config.js`; see Strictness of the interface code in `docs/technical-choices.md`), as Clippy pedantic holds the core. An exception to a rule is a comment on its line with its reason (`// eslint-disable-next-line <rule> -- <reason>`), never a rule turned off for a file, and one that excuses nothing is an error; a rule too noisy for the whole code is tuned in `web/eslint.config.js`, with its reason. What comes from outside (`localStorage`, a file) is checked before it has a type, never given one with `as`. A `switch` that must place every value is written without `default`, and a table keyed by a closed list (the colors, the events of the core) `satisfies Record<…>`: a new value is refused until it is placed. A type that another file imports lives in a `.ts` file: ESLint doesn't read the types that a component exports.
- The styles of the interface are plain CSS: a Svelte component styles its own block with the design tokens of `web/src/lib/styles/` (see `docs/design-system.md`) and writes no color, text size, spacing, radius, duration or layer of its own; a look that the same markup carries everywhere is a component (`shell/icon-button.svelte`, a button made of an icon alone), and one that different elements share (`band-item`, a link and a button) or that the page itself writes (`screen-message`, in `app.html`) is a class of that folder, which a component never overrides by styling `a` or `button` by its tag; a value tuned by eye is an exception written with its reason. A link is written with `resolve()` (`$app/paths`), since the website is served under a path, and its address as what follows the root of the website (`resolve('levels')` for the home screen, `''` for the title screen), never as the name of its route.
- Before committing, run and make sure all of these pass:
  - `cargo fmt --all --check`
  - `cargo clippy --workspace --all-targets --all-features -- -D warnings`
  - `cargo clippy --workspace --all-features --target wasm32-unknown-unknown -- -D warnings`
  - `cargo test --workspace --all-features`
  - in `web/`, when it or the Rust code changed: `npm run lint`, `npm run check`, `npm test`, `npm run build` and `npm run test:e2e` (the tests in Chromium, Firefox and WebKit, the engine of Safari, which build the website again, `-- --project=firefox` for one alone; the browsers installed with `npx playwright install --only-shell chromium firefox webkit`, again when Playwright is updated, the two libraries that WebKit misses on Fedora as Tests in a real browser of `docs/technical-choices.md` says, and the whole Chromium to watch a test, `--headed` or `--debug`: `npx playwright install chromium`)
- The same checks run in CI (`.github/workflows/ci.yml`) on every pull request; a pull request that changes only documentation skips them, but for the guides for the teachers, which `cargo test` reads.
- `unsafe` code is forbidden and Clippy pedantic lints are enabled (see `[workspace.lints]` in `Cargo.toml`); an exception to a lint is an `#[expect(..., reason = "...")]`, never an `#[allow]`.
- The core never panics: the lints at the top of `crates/core/src/lib.rs` and the methods forbidden by `clippy.toml` rule out `unwrap`, `expect`, indexing, `panic!`, unchecked arithmetic and the like outside the tests, in `crates/core` and `crates/wasm`. A panic would abort the WebAssembly module and the page; return an error instead.
- `rust-version` in `Cargo.toml` is the minimum Rust version: CI also builds with it. Raise it when a dependency or a language feature needs a newer Rust.
- The `wasm-bindgen` crate is pinned to an exact version (`=x.y.z` in `Cargo.toml`): the command-line tool that generates the JavaScript glue must match it exactly. Update both together.

## Licenses

- The code is under `AGPL-3.0-only` (`LICENSE`), the content under CC BY-NC-ND 4.0 (`LICENSE-CONTENT`, which lists its files: the levels, their texts and their solutions, the drawings of the world elements and of the logo, the guide for the teachers); each license covers its own files, never the same ones (see Licenses in `docs/technical-choices.md`).
- Content stays in the folders of that list: a drawing of the robot or of the logo is never written in a component or in a script of a mock-up, but read from its file (`web/src/lib/elements.ts`); a new kind of content (the manual, the music) joins the list in the pull request that adds it.

## Releases

- Stepwise is a website: there is no release workflow. Each merge into `main` is deployed to GitHub Pages (set up by step 4d, see `docs/github-pages-usage.md`).
- A version tag (e.g. `v0.1.0`) matching the version of `[workspace.package]` in `Cargo.toml` names a version; it builds nothing on its own.
