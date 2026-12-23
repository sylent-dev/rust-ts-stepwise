//! The level codes of the website (see *Levels and progression* in `specs.md`): two English
//! words each, which the core checks the shape of. Each word serves one code alone, so that two
//! codes never look alike, and no two codes have the same letters, which the field of the home
//! screen compares alone; none is a word of the title of its level, so that a code can't be
//! guessed from it, nor a word of the language, a word of the name of a built-in function
//! included. The guide for the teachers lists them, chapter by chapter, with the number and the
//! title of each level, as the interface writes them: it follows the levels when one is added,
//! or a test says what it should read. Its French translation links to that list.

use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::{Path, PathBuf};

use stepwise_core::builtin::Builtin;
use stepwise_core::color::Color;
use stepwise_core::lexer::Keyword;

use crate::website::{game_chapters, levels_in_game_order, read_level};

/// The guide for the teachers, `docs/teachers-guide.md`.
fn guide_file() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../docs/teachers-guide.md")
}

/// The heading of the guide from which it lists the codes, to its end.
const CODES_HEADING: &str = "## The codes\n";

/// The texts of an English file of messages of the interface (`levels.ftl`), by the names of
/// their messages: the messages of one line (`level-first-steps-title = First steps`), as the
/// titles are.
fn english_texts(name: &str) -> HashMap<String, String> {
    let file = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../web/locales/en")
        .join(name);
    let source =
        fs::read_to_string(&file).unwrap_or_else(|error| panic!("{}: {error}", file.display()));
    source
        .lines()
        .filter_map(|line| line.split_once(" = "))
        .filter(|(name, _)| !name.is_empty() && !name.starts_with(['#', ' ']))
        .map(|(name, text)| (name.to_owned(), text.to_owned()))
        .collect()
}

/// The text of the message `name`, which must exist.
#[track_caller]
fn text<'a>(texts: &'a HashMap<String, String>, name: &str) -> &'a str {
    let Some(text) = texts.get(name) else {
        panic!("no message {name} in its file of messages");
    };
    text
}

/// A number from 1 in Roman numerals, as the band of a chapter writes it (`romanNumeral` in
/// `web/src/lib/home-screen/path-levels.ts`): `IV`.
fn roman(number: usize) -> String {
    let mut left = number;
    let mut letters = String::new();
    for (value, numeral) in [
        (1000, "M"),
        (900, "CM"),
        (500, "D"),
        (400, "CD"),
        (100, "C"),
        (90, "XC"),
        (50, "L"),
        (40, "XL"),
        (10, "X"),
        (9, "IX"),
        (5, "V"),
        (4, "IV"),
        (1, "I"),
    ] {
        while left >= value {
            letters.push_str(numeral);
            left -= value;
        }
    }
    letters
}

/// What the guide should read after [`CODES_HEADING`]: each chapter under a heading, numbered as
/// its band (`### Chapter IV · Look and decide`), then a table of its levels, each with its
/// number, its title and its code.
fn codes_section() -> String {
    let texts = english_texts("levels.ftl");
    let mut lines = Vec::new();
    let mut number = 0;
    for (index, chapter) in game_chapters().chapters().iter().enumerate() {
        let title = text(&texts, &format!("chapter-{}-title", chapter.name()));
        lines.push(String::new());
        lines.push(format!("### Chapter {} · {title}", roman(index + 1)));
        lines.push(String::new());
        lines.push("| Level | Code |".to_owned());
        lines.push("|---|---|".to_owned());
        for name in chapter.levels() {
            number += 1;
            let title = text(&texts, &format!("level-{name}-title"));
            let code = read_level(name).level_code().to_owned();
            lines.push(format!("| {number}. {title} | `{code}` |"));
        }
    }
    let mut section = lines.join("\n");
    section.push('\n');
    section
}

#[test]
fn the_guide_lists_the_code_of_every_level() {
    let file = guide_file();
    let guide =
        fs::read_to_string(&file).unwrap_or_else(|error| panic!("{}: {error}", file.display()));
    let Some((_, listed)) = guide.split_once(CODES_HEADING) else {
        panic!("{} has no heading {CODES_HEADING:?}", file.display());
    };
    let expected = codes_section();
    assert!(
        listed == expected,
        "the codes of {} aren't those of the levels: from {CODES_HEADING:?} to its end, it should \
         read:\n{expected}",
        file.display()
    );
}

/// The French guide for the teachers, `docs/fr/teachers-guide.md`, which links to the codes of the
/// English one rather than listing them again, so that they are kept in one place.
fn french_guide_file() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../docs/fr/teachers-guide.md")
}

#[test]
fn the_french_guide_links_to_the_codes_of_the_english_one() {
    let file = french_guide_file();
    let guide =
        fs::read_to_string(&file).unwrap_or_else(|error| panic!("{}: {error}", file.display()));
    // The anchor that GitHub gives the heading of the codes: `the-codes`.
    let anchor = CODES_HEADING
        .trim_start_matches('#')
        .trim()
        .to_lowercase()
        .replace(' ', "-");
    let link = format!("](../teachers-guide.md#{anchor})");
    assert!(
        guide.contains(&link),
        "{} should link to the codes of the English guide: {link}",
        file.display()
    );
}

#[test]
fn each_word_of_the_codes_serves_one_code() {
    let mut levels_of: HashMap<String, String> = HashMap::new();
    let mut twice = Vec::new();
    for name in levels_in_game_order() {
        for word in read_level(&name).level_code().split('-') {
            if let Some(first) = levels_of.insert(word.to_owned(), name.clone()) {
                twice.push(format!("{word} in {first} and {name}"));
            }
        }
    }
    assert!(twice.is_empty(), "words of two codes: {twice:?}");
}

/// The letters of a code in capital letters, as the field of the home screen compares them
/// (`codeLetters` in `web/src/lib/home-screen/level-codes.ts`): `GREENOWL`.
fn letters(code: &str) -> String {
    code.chars()
        .filter(char::is_ascii_alphabetic)
        .map(|letter| letter.to_ascii_uppercase())
        .collect()
}

#[test]
fn no_two_codes_have_the_same_letters() {
    let mut levels_of: HashMap<String, String> = HashMap::new();
    let mut twice = Vec::new();
    for name in levels_in_game_order() {
        let level = read_level(&name);
        if let Some(first) = levels_of.insert(letters(level.level_code()), name.clone()) {
            twice.push(format!("{first} and {name}"));
        }
    }
    assert!(twice.is_empty(), "codes of the same letters: {twice:?}");
}

/// The example that the field of a level locked shows while it is empty, which no level may have:
/// the interface never shows a code.
#[test]
fn no_level_has_the_code_of_the_example() {
    let texts = english_texts("interface.ftl");
    let example = letters(text(&texts, "home-code-example"));
    let taken: Vec<String> = levels_in_game_order()
        .into_iter()
        .filter(|name| letters(read_level(name).level_code()) == example)
        .collect();
    assert!(
        taken.is_empty(),
        "the example of the field is the code of {taken:?}"
    );
}

#[test]
fn the_letters_of_a_code_are_capitals_without_its_hyphen() {
    assert_eq!(letters("GREEN-OWL"), "GREENOWL");
    assert_eq!(letters("green owl"), "GREENOWL");
}

#[test]
fn no_code_takes_a_word_of_the_title_of_its_level() {
    let texts = english_texts("levels.ftl");
    let mut taken = Vec::new();
    for name in levels_in_game_order() {
        let title = text(&texts, &format!("level-{name}-title")).to_uppercase();
        let title_words: HashSet<&str> = title
            .split(|character: char| !character.is_ascii_alphabetic())
            .collect();
        let level = read_level(&name);
        let code = level.level_code();
        if code.split('-').any(|word| title_words.contains(word)) {
            taken.push(format!("{name}: {code}"));
        }
    }
    assert!(
        taken.is_empty(),
        "codes that take a word of their title: {taken:?}"
    );
}

/// The words of the language, in capital letters as a code writes them: its keywords, its
/// colors, and each word of the names of its built-in functions (`TURN` and `LEFT` of
/// `turn_left()`).
fn words_of_the_language() -> HashSet<String> {
    let builtins = Builtin::ALL.map(Builtin::as_str);
    Keyword::ALL
        .map(Keyword::as_str)
        .into_iter()
        .chain(Color::ALL.map(Color::as_str))
        .chain(builtins.iter().flat_map(|name| name.split('_')))
        .map(str::to_uppercase)
        .collect()
}

#[test]
fn no_code_takes_a_word_of_the_language() {
    let words = words_of_the_language();
    let mut taken = Vec::new();
    for name in levels_in_game_order() {
        let level = read_level(&name);
        let code = level.level_code();
        if code.split('-').any(|word| words.contains(word)) {
            taken.push(format!("{name}: {code}"));
        }
    }
    assert!(
        taken.is_empty(),
        "codes that take a word of the language: {taken:?}"
    );
}

#[test]
fn a_chapter_is_numbered_as_its_band() {
    let numbers: Vec<_> = [1, 4, 9, 11, 14, 39, 40, 99].map(roman).into();
    assert_eq!(
        numbers,
        ["I", "IV", "IX", "XI", "XIV", "XXXIX", "XL", "XCIX"]
    );
}

#[test]
fn the_words_of_the_language_include_those_of_the_built_in_functions() {
    let words = words_of_the_language();
    for word in [
        "REPEAT", "TRUE", "RED", "TURN", "LEFT", "FRONT", "CLEAR", "PICK", "UP",
    ] {
        assert!(words.contains(word), "{word}");
    }
    assert!(!words.contains("TURN_LEFT"));
}
