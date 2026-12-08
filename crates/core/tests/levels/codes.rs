//! The level codes of the website (see *Levels and progression* in `specs.md`): two English
//! words each, which the core checks the shape of. Each word serves one code alone, so that two
//! codes never look alike; none is a word of the title of its level, so that a code can't be
//! guessed from it, nor a word of the language. The guide for the teachers lists them, chapter
//! by chapter, with the number and the title of each level, as the interface writes them: it
//! follows the levels when one is added, or a test says what it should read.

use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::{Path, PathBuf};

use stepwise_core::notion::Notion;

use crate::website::{game_chapters, levels_in_game_order, read_level};

/// The guide for the teachers, `docs/teachers-guide.md`.
fn guide_file() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../docs/teachers-guide.md")
}

/// The heading of the guide from which it lists the codes, to its end.
const CODES_HEADING: &str = "## The codes\n";

/// The texts of the levels and of their chapters in English, by the names of their messages:
/// the messages of one line (`level-first-steps-title = First steps`), as the titles are.
fn english_texts() -> HashMap<String, String> {
    let file = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../web/locales/en/levels.ftl");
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
    texts
        .get(name)
        .unwrap_or_else(|| panic!("no message {name} in levels.ftl"))
}

/// A number in Roman numerals, as the band of a chapter writes it, up to 39: `IV`.
fn roman(number: usize) -> String {
    let mut left = number;
    let mut letters = String::new();
    for (value, numeral) in [(10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")] {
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
    let texts = english_texts();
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
            let code = read_level(name).code().to_owned();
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

#[test]
fn each_word_of_the_codes_serves_one_code() {
    let mut levels_of: HashMap<String, String> = HashMap::new();
    let mut twice = Vec::new();
    for name in levels_in_game_order() {
        for word in read_level(&name).code().split('-') {
            if let Some(first) = levels_of.insert(word.to_owned(), name.clone()) {
                twice.push(format!("{word} in {first} and {name}"));
            }
        }
    }
    assert!(twice.is_empty(), "words of two codes: {twice:?}");
}

#[test]
fn no_code_takes_a_word_of_the_title_of_its_level() {
    let texts = english_texts();
    let mut taken = Vec::new();
    for name in levels_in_game_order() {
        let title = text(&texts, &format!("level-{name}-title")).to_uppercase();
        let title_words: HashSet<&str> = title
            .split(|character: char| !character.is_ascii_alphabetic())
            .collect();
        let level = read_level(&name);
        let code = level.code();
        if code.split('-').any(|word| title_words.contains(word)) {
            taken.push(format!("{name}: {code}"));
        }
    }
    assert!(
        taken.is_empty(),
        "codes that take a word of their title: {taken:?}"
    );
}

#[test]
fn no_code_takes_a_word_of_the_language() {
    let mut taken = Vec::new();
    for name in levels_in_game_order() {
        let level = read_level(&name);
        let code = level.code();
        let of_the_language = |word: &str| {
            let word = word.to_lowercase();
            Notion::from_text(&word).is_some() || Notion::from_text(&format!("{word}()")).is_some()
        };
        if code.split('-').any(of_the_language) {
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
    let numbers: Vec<_> = [1, 3, 4, 5, 8, 9, 10, 11, 14, 19, 39].map(roman).into();
    assert_eq!(
        numbers,
        [
            "I", "III", "IV", "V", "VIII", "IX", "X", "XI", "XIV", "XIX", "XXXIX"
        ]
    );
}
