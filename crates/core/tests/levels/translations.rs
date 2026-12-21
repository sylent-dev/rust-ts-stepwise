//! The starting codes of the languages other than English (see *Interface language* in
//! `specs.md`): one file in the folder of each, `web/locales/<language>/starting-codes.toml`,
//! read as the core reads it. It names levels of the game alone, in the order of the game, and
//! each code keeps every line of the starting code of its level up to its comment, its locked
//! lines whole, as the sandbox does. English has none: its starting codes are those of the level
//! files. Which levels a language translates is held by the tests of the interface, with its
//! texts.

use std::fs;
use std::path::{Path, PathBuf};

use stepwise_core::level::StartingCodes;

use crate::website::{levels_in_game_order, read_level, read_sandbox};

/// The folder of the texts of the interface, one folder per language, `web/locales/`.
fn locales_folder() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../web/locales")
}

/// The name of the file of the starting codes, in the folder of a language.
const FILE: &str = "starting-codes.toml";

/// The languages that have a file of starting codes, each with that file, read and checked,
/// sorted by language.
fn translations() -> Vec<(String, StartingCodes)> {
    let mut languages: Vec<_> = fs::read_dir(locales_folder())
        .expect("the folder of the texts")
        .map(|entry| entry.expect("an entry of the folder").path())
        .filter(|folder| folder.join(FILE).is_file())
        .collect();
    languages.sort();
    languages
        .iter()
        .map(|folder| {
            let language = folder
                .file_name()
                .and_then(|name| name.to_str())
                .unwrap_or_default()
                .to_owned();
            let file = folder.join(FILE);
            let source = fs::read_to_string(&file).expect("a file of starting codes");
            let codes = StartingCodes::from_toml(&source)
                .unwrap_or_else(|error| panic!("{}: {error}", file.display()));
            (language, codes)
        })
        .collect()
}

#[test]
fn french_has_its_starting_codes_and_english_has_none() {
    let languages: Vec<_> = translations()
        .into_iter()
        .map(|(language, _)| language)
        .collect();
    assert_eq!(languages, ["fr"]);
}

// In the order of the game, so that a file reads as the game goes, and as the texts of its
// levels in `levels.ftl`.
#[test]
fn a_language_translates_levels_of_the_game_in_its_order() {
    let game = levels_in_game_order();
    for (language, codes) in translations() {
        let names: Vec<_> = codes.levels().map(|(name, _)| name.to_owned()).collect();
        let unknown: Vec<_> = names.iter().filter(|name| !game.contains(name)).collect();
        assert!(unknown.is_empty(), "{language}: no level named {unknown:?}");
        let in_order: Vec<_> = game
            .iter()
            .filter(|name| names.contains(name))
            .cloned()
            .collect();
        assert_eq!(names, in_order, "{language}: in the order of the game");
    }
}

#[test]
fn each_translation_keeps_the_lines_of_its_starting_code() {
    for (language, codes) in translations() {
        for (name, code) in codes.levels() {
            let mut level = read_level(name);
            if let Err(error) = level.translate(code.to_owned()) {
                panic!("{language}, {name}: {error}");
            }
        }
        if let Some(code) = codes.sandbox() {
            let mut sandbox = read_sandbox();
            if let Err(error) = sandbox.translate(code.to_owned()) {
                panic!("{language}, the sandbox: {error}");
            }
        }
    }
}
