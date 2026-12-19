# Facts for the agents

The facts of Stepwise that the shared agents of [sylent-dev/claude-skills](https://github.com/sylent-dev/claude-skills) read, one section per topic: each agent reads only the sections that it names (see the README of `claude-skills`). A section is written in English, as every document of the project, and points to the document that holds a rule rather than copying it.

## Project

Stepwise is a website that teaches the first steps of programming: the learner writes a small program in a language of its own, close to Python, then watches a robot run it on a grid seen from above (see Purpose in `specs.md`). Its learners are beginners from high school on (the French *première* and *terminale*) and beyond, in class with a teacher or on their own. Everything runs in the browser, without an account nor a server, and the progress stays in the learner's browser. Each merge into `main` is deployed to GitHub Pages (see `docs/github-pages-usage.md`).

## Texts

- **Languages**: English is the reference, in American spelling (*color*, *gray*). The French translation comes at step 31 of `roadmap.md`, in `web/locales/fr/` and `web/manual/fr/`: its register and the French column of the glossary are decided then.
- **Readers**: French-speaking learners from about 16, beginners in programming, most with the English of school: a plain international English, the words that a French speaker knows, no idiom, no French false friend. The teachers read the guide for the teachers. The texts are written by French speakers: look for the traces of French in their English.
- **Files**:
  - `web/locales/en/interface.ftl` (Fluent): the texts of the interface. Its header says how the messages are named.
  - `web/locales/en/errors.ftl` (Fluent): the errors of the programs, two sentences each, `-title` then `-rule`. Its header says what they may say.
  - `web/locales/en/levels.ftl` (Fluent): the titles of the chapters, then the title, the goal and the hint of each level. Its header says the marks of a text.
  - `web/manual/en/*.md` (Markdown): the manual, one file per section. Its fenced blocks `stepwise` (a program) and `map` (a map) are data, the comments of the programs apart: they are text, as the readers see them. An anchor comes from the words of its heading (`anchorOf`, `web/src/lib/manual/manual-section.ts`), or from `{#id}` after it; the levels (`manual = "loops#while"` in `web/levels/*.toml`), the errors and the other sections link to them, and a test checks that every link leads to an anchor that exists (`web/src/lib/manual/manual.spec.ts`).
  - The comments of the starting code of each level, `starting_code` in `web/levels/*.toml`: text, as the learner reads it in the editor. The comments at the top of a level file and the rest of it are for the people who write the levels.
  - `docs/teachers-guide.md` (Markdown): the guide for the teachers, in English alone so far.
  - Not text: the comments of the files for the people who write them (`#`, `##`, `###` of a `.ftl` file, which must still match their messages), the code of the language (`forward()`, `repeat`), the families of the errors (`TypeError`), the codes of the levels (`GREEN-OWL`), the titles of the levels and of the chapters (chosen with the owner on 2026-11-29: a typo apart, they are not reviewed).
- **Rules**:
  - `docs/design-system.md`, section Messages, read whole: the voice, an error, the capitals, the punctuation, the numbers, the code in a message. Among them: a negation written in full (*does not*), no *please*, *sorry*, *oops*, *invalid* nor *illegal*, the typographic apostrophe and quotes in the translation files, an exclamation mark for a level done alone.
  - `specs.md`, Design principles, *Tone of the messages*: an error says what happened and the rule, never the fix.
  - `specs.md`, Levels and progression, the paragraph that starts *"A level has a title"*: what a goal and a hint may say, and their length.
  - `specs.md`, Manual: what the manual holds and how it is read.
  - The marks of a text: the header of `web/locales/en/levels.ftl` (code between backticks, a command between double asterisks read from its message, `**{ command-run }**`, the title of another level read from its message, `{ level-sunny-square-title }`); a text of a level names no keys, which the column **New** of its goal shows.
  - The glossary: `docs/glossary.md`, one word for each thing, and its French column from step 31.
- **The text alone**: `texts.py` with `--skip-message='-example$'` (the examples of the command menu, which hold code, and the example of a level code) and `--code-comments stepwise=#` (the comments of the programs of the manual). The comments of the starting codes: `awk '/^starting_code = /{s=1;next} s&&/^'"'''"'/{s=0} s&&/^ *#/{print FILENAME":"FNR"\t"$0}' web/levels/*.toml`. `errors.ftl` writes its code without backticks, since the console shows it in the font of the code: there, a word of the language counts as text.
- **Room**: a button whose text changes keeps its size (its states in a few words of the same length); the status bar, where the longest English states fill half the width of the code in a window of 1280 pixels; the goal in the panel of the home screen, whose longest ones, four lines (*The vote*, *Fizz buzz*, *Follow the signs*), leave 138 pixels above the maps at 1280 × 720, a line taking 19 pixels, where the head of the robot rises about 29 pixels above a map under the pointer. A longer text there is a finding.
- **Tests that read texts**: `web/src/**/*.spec.ts` and `web/e2e/*.spec.ts`; the messages are loaded by `web/src/lib/i18n.ts`.
