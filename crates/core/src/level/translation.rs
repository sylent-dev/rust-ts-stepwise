//! The starting codes of a language other than English (see *Interface language* in `specs.md`):
//! the same programs as those of the level files, only their comments translated, each by the
//! stable name of its level, and the one of the sandbox. A translation keeps every line of its
//! starting code, so that a line has the same number in every language: checked here, without
//! knowing the files.

use std::collections::HashSet;

use super::chapters::is_stable_name;
use crate::lexer::{StretchKind, classify_line};

/// The starting codes of a language: each level that it translates, by its stable name, in the
/// order of its file, and the sandbox, if it translates it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StartingCodes {
    levels: Vec<(String, String)>,
    sandbox: Option<String>,
}

/// Why the starting codes of a language can't be.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum StartingCodesError {
    /// A name of a level that isn't a stable name ([`is_stable_name`]).
    Name(String),
    /// The same level twice: it would have two starting codes in one language.
    DuplicateLevel(String),
}

/// Why a starting code can't be the translation of another: a line of code changed, added or
/// taken away. The authors of the levels see it in the tests, and the console of the browser if
/// such a translation reached the website, whose level then keeps its English starting code.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum TranslationError {
    /// Not as many lines as the starting code, the last one, after the last line break, included.
    LineCount {
        /// The lines of the starting code.
        expected: usize,
        /// The lines of the translation.
        found: usize,
    },
    /// A line, from 1, that isn't the line of the starting code up to its comment: its code, its
    /// indentation or the spaces before its comment differ, or one of the two has a comment and
    /// the other none.
    Line(u32),
    /// A locked line, from 1, that isn't the line of the starting code, its comment included:
    /// the code of the learner ends with the locked lines as they are.
    LockedLine(u32),
}

impl StartingCodes {
    /// The starting codes `levels`, each with the stable name of its level, in their order, and
    /// the one of the sandbox, once their rules are checked. A language may translate no level.
    ///
    /// # Errors
    ///
    /// When a name isn't a stable name, or a level comes twice: the first one met, in the order
    /// of the list.
    pub(super) fn new(
        levels: Vec<(String, String)>,
        sandbox: Option<String>,
    ) -> Result<Self, StartingCodesError> {
        let mut names = HashSet::new();
        for (name, _) in &levels {
            if !is_stable_name(name) {
                return Err(StartingCodesError::Name(name.clone()));
            }
            if !names.insert(name.as_str()) {
                return Err(StartingCodesError::DuplicateLevel(name.clone()));
            }
        }
        Ok(Self { levels, sandbox })
    }

    /// The levels translated, each by its stable name with its starting code, in the order of
    /// the file. Nothing here says that a level of that name exists: the tests of the website
    /// hold it.
    pub fn levels(&self) -> impl Iterator<Item = (&str, &str)> {
        self.levels
            .iter()
            .map(|(name, code)| (name.as_str(), code.as_str()))
    }

    /// The starting code of the sandbox, if the language translates it.
    #[must_use]
    pub fn sandbox(&self) -> Option<&str> {
        self.sandbox.as_deref()
    }
}

/// Whether `translated` is `original` with only its comments changed: as many lines, each the
/// same up to its comment, a line without a comment staying without one; and the lines locked
/// from `locked`, the last ones, the same as they are, comments included.
///
/// # Errors
///
/// When a line is added or taken away, or the first line that differs outside its comment, or
/// at all for a locked line.
pub(super) fn check(
    original: &str,
    translated: &str,
    locked: Option<&str>,
) -> Result<(), TranslationError> {
    let expected = original.split('\n').count();
    let found = translated.split('\n').count();
    if expected != found {
        return Err(TranslationError::LineCount { expected, found });
    }
    let first_locked =
        expected.saturating_sub(locked.map_or(0, |locked| locked.split('\n').count()));
    let pairs = original.split('\n').zip(translated.split('\n'));
    // Two counters of the same lines: `index` against the counts, which are `usize`, and
    // `number` for the error, a `u32` from 1, without a conversion that could fail.
    for (index, (number, (from, to))) in (1..).zip(pairs).enumerate() {
        if code_of(from) != code_of(to) {
            return Err(TranslationError::Line(number));
        }
        if index >= first_locked && from != to {
            return Err(TranslationError::LockedLine(number));
        }
    }
    Ok(())
}

/// A line up to its comment, the blank characters before it included, and whether it has one:
/// `("    ", true)` for `    # Turn here`. The lexer finds the comment, so that a `#` in a text
/// is no comment.
fn code_of(line: &str) -> (String, bool) {
    let comment = classify_line(line)
        .into_iter()
        .find(|stretch| stretch.kind == StretchKind::Comment);
    match comment {
        // The columns count from 1: a comment that starts at column 5 has four characters before
        // it.
        Some(comment) => {
            let before = usize::try_from(comment.start.saturating_sub(1)).unwrap_or(usize::MAX);
            (line.chars().take(before).collect(), true)
        }
        None => (line.to_owned(), false),
    }
}

#[cfg(test)]
mod tests {
    use super::{StartingCodes, StartingCodesError, TranslationError};
    use crate::level::{LevelError, LevelErrorKind};

    /// Whether `translated` translates `original`, a starting code without locked lines.
    fn unlocked(original: &str, translated: &str) -> Result<(), TranslationError> {
        super::check(original, translated, None)
    }

    const STARTING_CODE: &str =
        "# Walk to the square\nrepeat 2:\n    # Then turn\n    forward()\n\nturn_left()\n";

    #[test]
    fn a_translation_may_change_every_comment_and_nothing_else() {
        let translated = "# Marche jusqu’à la case\nrepeat 2:\n    # Puis tourne\n    forward()\n\nturn_left()\n";
        assert_eq!(unlocked(STARTING_CODE, translated), Ok(()));
        assert_eq!(unlocked(STARTING_CODE, STARTING_CODE), Ok(()));
    }

    #[test]
    fn a_comment_at_the_end_of_a_line_is_translated_the_same_way() {
        assert_eq!(
            unlocked("forward()  # One step\n", "forward()  # Un pas\n"),
            Ok(())
        );
        assert_eq!(
            unlocked("forward()  # One step\n", "forward() # Un pas\n"),
            Err(TranslationError::Line(1))
        );
    }

    #[test]
    fn a_line_added_or_taken_away_is_refused() {
        assert_eq!(
            unlocked(
                STARTING_CODE,
                "# Marche jusqu’à la case\n# en deux fois\nrepeat 2:\n    # Puis tourne\n    forward()\n\nturn_left()\n"
            ),
            Err(TranslationError::LineCount {
                expected: 7,
                found: 8
            })
        );
        // The last line break counts: the editor opens on as many lines.
        assert_eq!(
            unlocked("forward()\n", "forward()"),
            Err(TranslationError::LineCount {
                expected: 2,
                found: 1
            })
        );
    }

    #[test]
    fn a_line_whose_code_changes_is_refused_at_its_number() {
        assert_eq!(
            unlocked(
                STARTING_CODE,
                &STARTING_CODE.replace("repeat 2", "repeat 3")
            ),
            Err(TranslationError::Line(2))
        );
        assert_eq!(
            unlocked(
                STARTING_CODE,
                &STARTING_CODE.replace("    # Then", "  # Then")
            ),
            Err(TranslationError::Line(3))
        );
    }

    #[test]
    fn a_comment_given_to_a_line_or_taken_from_it_is_refused() {
        assert_eq!(
            unlocked(STARTING_CODE, &STARTING_CODE.replace("\n\n", "\n# Ici\n")),
            Err(TranslationError::Line(5))
        );
        assert_eq!(
            unlocked(
                STARTING_CODE,
                &STARTING_CODE.replace("    # Then turn", "    ")
            ),
            Err(TranslationError::Line(3))
        );
    }

    #[test]
    fn a_locked_line_stays_as_it_is_comment_included() {
        let code = "# Write square() above these lines\nsquare()\nsquare()  # Again\n";
        let locked = Some("square()\nsquare()  # Again\n");
        let translated = "# Écris square() au-dessus de ces lignes\nsquare()\nsquare()  # Again\n";
        assert_eq!(super::check(code, translated, locked), Ok(()));
        assert_eq!(
            super::check(code, &translated.replace("Again", "Encore"), locked),
            Err(TranslationError::LockedLine(3))
        );
        assert_eq!(
            super::check(
                code,
                &translated.replace("square()\nsquare()", "square()\nsquare(2)"),
                locked
            ),
            Err(TranslationError::Line(3))
        );
    }

    #[test]
    fn a_hash_in_a_text_is_no_comment() {
        assert_eq!(
            unlocked("print(\"#1\")\n", "print(\"#2\")\n"),
            Err(TranslationError::Line(1))
        );
        assert_eq!(
            unlocked("print(\"#1\")  # First\n", "print(\"#1\")  # Premier\n"),
            Ok(())
        );
    }

    /// The starting codes of a file with these levels, each the body of a `[[levels]]` table.
    fn source(levels: &[&str]) -> String {
        let mut source = String::from("version = 1\n");
        for level in levels {
            source.push_str("\n[[levels]]\n");
            source.push_str(level);
        }
        source
    }

    /// The error of the rules of the starting codes of a file.
    #[track_caller]
    fn starting_codes_error(levels: &[&str]) -> StartingCodesError {
        let error = StartingCodes::from_toml(&source(levels)).unwrap_err();
        match error.kind {
            LevelErrorKind::StartingCodes(error) => error,
            other => panic!("an error of the starting codes, not {other:?}"),
        }
    }

    #[test]
    fn the_starting_codes_keep_the_order_of_their_file() {
        let codes = StartingCodes::from_toml(
            "version = 1\n\n[[levels]]\nname = 'b'\nstarting_code = '''\n# Va\n'''\n\n\
             [[levels]]\nname = 'a'\nstarting_code = '# Tourne'\n\n\
             [sandbox]\nstarting_code = '# Essaie'\n",
        )
        .unwrap();
        assert_eq!(
            codes.levels().collect::<Vec<_>>(),
            [("b", "# Va\n"), ("a", "# Tourne")]
        );
        assert_eq!(codes.sandbox(), Some("# Essaie"));
    }

    #[test]
    fn a_language_may_translate_nothing_yet() {
        let codes = StartingCodes::from_toml("version = 1\n").unwrap();
        assert_eq!(codes.levels().count(), 0);
        assert_eq!(codes.sandbox(), None);
    }

    #[test]
    fn a_name_that_is_not_a_stable_name_or_a_level_twice_is_refused() {
        assert_eq!(
            starting_codes_error(&["name = 'First steps'\nstarting_code = ''"]),
            StartingCodesError::Name("First steps".to_owned())
        );
        assert_eq!(
            starting_codes_error(&[
                "name = 'a'\nstarting_code = ''",
                "name = 'a'\nstarting_code = ''"
            ]),
            StartingCodesError::DuplicateLevel("a".to_owned())
        );
    }

    #[test]
    fn a_file_of_another_version_or_with_a_field_unknown_is_refused() {
        assert_eq!(
            StartingCodes::from_toml("version = 2\n").unwrap_err().kind,
            LevelErrorKind::Version(2)
        );
        assert!(matches!(
            StartingCodes::from_toml(&source(&["name = 'a'\nstarting_code = ''\ntitle = 'A'"]))
                .unwrap_err()
                .kind,
            LevelErrorKind::Syntax(_)
        ));
    }

    #[test]
    fn each_error_of_a_translation_has_its_sentence() {
        let sentence = |error: StartingCodesError| LevelError::file(error.into()).to_string();
        assert_eq!(
            sentence(StartingCodesError::Name("A".to_owned())),
            "`A` is not in kebab-case, as the name of a level is"
        );
        assert_eq!(
            sentence(StartingCodesError::DuplicateLevel("a".to_owned())),
            "the starting code of the level `a` is translated twice"
        );
        assert_eq!(
            TranslationError::LineCount {
                expected: 3,
                found: 4
            }
            .to_string(),
            "the translation has 4 lines, while the starting code has 3"
        );
        assert_eq!(
            TranslationError::Line(2).to_string(),
            "line 2 of the translation is not the line of the starting code up to its comment"
        );
        assert_eq!(
            TranslationError::LockedLine(5).to_string(),
            "line 5 of the translation is locked, and not the line of the starting code as it is"
        );
    }
}
