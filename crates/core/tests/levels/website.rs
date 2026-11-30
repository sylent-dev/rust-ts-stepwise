//! Every level file of the website, read and checked as the core reads it, with its starting
//! code checked as a program is before it runs: a level that starts wrong is a bug of the
//! level, unless its starting code is a program to fix. The list of the chapters names every
//! level once, and only levels that have a file. Each level is solved by its solution on every
//! map, and its starting code passes none; its maps are variants, which the moves of one map
//! don't all pass, while the moves of a map, replayed, pass that map.

use std::collections::BTreeSet;
use std::fmt::Debug;
use std::fs;
use std::path::{Path, PathBuf};

use stepwise_core::level::{Chapter, Chapters, Level, Sandbox, is_stable_name};
use stepwise_core::parser::SyntaxError;
use stepwise_core::program::{Checked, Refused, check};

use crate::support::{End, checked, ends, moves_on};

/// The folder of the level files, `web/levels/`.
fn levels_folder() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../web/levels")
}

/// The folder of the solutions, one per level, named after its stable name: a program that
/// passes every map of the level. They live with the tests, not with the website, whose files
/// the learner could read.
fn solutions_folder() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/solutions")
}

/// The file of the chapters, in the folder of the levels: not a level.
const CHAPTERS: &str = "chapters";

/// The file of the sandbox, in the folder of the levels: not a level.
const SANDBOX: &str = "sandbox";

/// A level whose starting code is a program to fix.
struct ProgramToFix {
    /// Its stable name.
    level: &'static str,
    /// The errors that the checks find in it, as [`starting_code_errors`] writes them: any
    /// other error is a bug of the level.
    errors: &'static [&'static str],
    /// What fixes these errors alone, `(before, after)`: the program it gives still passes no
    /// map, so that the run shows the mistakes that the checks don't see.
    checks_fixed: &'static [(&'static str, &'static str)],
}

/// The levels whose starting code is a program to fix.
const PROGRAMS_TO_FIX: &[ProgramToFix] = &[ProgramToFix {
    level: "bug-hunt",
    errors: &["line 3: UnknownFunction { name: \"foward\" }"],
    checks_fixed: &[("foward()", "forward()")],
}];

/// The stable names of the draft levels, deployed before step 23: a browser may keep progress
/// under them, which would pass to a new level of the same name.
const RETIRED_NAMES: &[&str] = &[
    "paint-a-square",
    "a-red-line",
    "two-squares",
    "the-staircase",
];

/// The name of a file without its folder nor its extension.
fn stem(file: &Path) -> &str {
    file.file_stem()
        .and_then(|stem| stem.to_str())
        .unwrap_or_default()
}

/// The files of `folder` with the extension `extension`, sorted by name.
fn files_in(folder: &Path, extension: &str) -> Vec<PathBuf> {
    let mut files: Vec<_> = fs::read_dir(folder)
        .unwrap_or_else(|error| panic!("{}: {error}", folder.display()))
        .map(|entry| entry.expect("an entry of the folder").path())
        .filter(|path| path.extension().is_some_and(|found| found == extension))
        .collect();
    files.sort();
    files
}

/// The files of the folder of the levels, the sandbox and the chapters included, sorted by
/// name.
fn level_files() -> Vec<PathBuf> {
    files_in(&levels_folder(), "toml")
}

/// The stable names of the levels, sorted: neither the sandbox nor the chapters.
fn level_names() -> Vec<String> {
    level_files()
        .iter()
        .map(|file| stem(file))
        .filter(|name| *name != CHAPTERS && *name != SANDBOX)
        .map(str::to_owned)
        .collect()
}

/// The level of the website named `name`, which must be valid.
#[track_caller]
fn read_level(name: &str) -> Level {
    let file = levels_folder().join(format!("{name}.toml"));
    let source = fs::read_to_string(&file).expect("a level file");
    Level::from_toml(&source).unwrap_or_else(|error| panic!("{name}: {error}"))
}

/// An error told by its line and its kind alone: `line 3: UnknownFunction { … }`.
fn at_line(line: u32, kind: &impl Debug) -> String {
    format!("line {line}: {kind:?}")
}

/// The errors of the starting code, each with its line, empty when it has none.
fn starting_code_errors(code: &str) -> Vec<String> {
    match check(code) {
        Ok(_) => Vec::new(),
        Err(Refused::Syntax(SyntaxError::Lex(error))) => {
            vec![at_line(error.span.start.line, &error.kind)]
        }
        Err(Refused::Syntax(SyntaxError::Parse(error))) => {
            vec![at_line(error.span.start.line, &error.kind)]
        }
        Err(Refused::Check(errors)) => errors
            .iter()
            .map(|error| at_line(error.span.start.line, &error.kind))
            .collect(),
    }
}

/// The program to fix of the level `name`, if its starting code is one.
fn program_to_fix(name: &str) -> Option<&'static ProgramToFix> {
    PROGRAMS_TO_FIX.iter().find(|program| program.level == name)
}

/// The errors that the starting code of `name` holds on purpose, none for most levels.
fn errors_on_purpose(name: &str) -> Vec<String> {
    program_to_fix(name)
        .map(|program| {
            program
                .errors
                .iter()
                .map(|error| (*error).to_owned())
                .collect()
        })
        .unwrap_or_default()
}

/// The starting code of `level`, its errors fixed if it is a program to fix: the program that
/// the checks accept, which the run alone shows wrong.
fn starting_code_checked(name: &str, level: &Level) -> String {
    let fixes = program_to_fix(name).map_or(&[][..], |program| program.checks_fixed);
    fixes
        .iter()
        .fold(level.starting_code().to_owned(), |code, (before, after)| {
            code.replace(before, after)
        })
}

/// The solution of the level `name`, read and checked, or why it can't be.
fn read_solution(name: &str) -> Result<Checked, String> {
    let file = solutions_folder().join(format!("{name}.txt"));
    let source = fs::read_to_string(&file)
        .map_err(|_| format!("{name}: no solution, {}", file.display()))?;
    check(&source).map_err(|refused| format!("{name}: the solution is refused: {refused:?}"))
}

#[test]
fn every_level_file_is_valid() {
    let files = level_files();
    assert!(
        files.iter().any(|file| file.ends_with("sandbox.toml")),
        "no sandbox.toml in {}",
        levels_folder().display()
    );
    let mut failures = Vec::new();
    for file in files.iter().filter(|file| stem(file) != CHAPTERS) {
        let name = stem(file);
        if !is_stable_name(name) {
            failures.push(format!("{name}: the name of a level is in kebab-case"));
        }
        let source = fs::read_to_string(file).expect("a level file");
        let starting_code = if name == SANDBOX {
            Sandbox::from_toml(&source).map(|sandbox| sandbox.starting_code().to_owned())
        } else {
            Level::from_toml(&source).map(|level| level.starting_code().to_owned())
        };
        match starting_code {
            Ok(code) => {
                let errors = starting_code_errors(&code);
                if errors != errors_on_purpose(name) {
                    failures.push(format!("{name}: the starting code: {errors:?}"));
                }
            }
            Err(error) => failures.push(format!("{name}: {error}")),
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

#[test]
fn the_programs_to_fix_are_levels() {
    let levels = level_names();
    for ProgramToFix {
        level,
        errors,
        checks_fixed,
    } in PROGRAMS_TO_FIX
    {
        assert!(levels.iter().any(|name| name == level), "no level {level}");
        assert!(!errors.is_empty(), "{level}: a program to fix has errors");
        assert!(!checks_fixed.is_empty(), "{level}: its errors are fixed");
        let code = read_level(level).starting_code().to_owned();
        for (before, _) in *checks_fixed {
            assert_eq!(
                code.matches(before).count(),
                1,
                "{level}: `{before}` is fixed in one place"
            );
        }
    }
}

#[test]
fn no_level_takes_a_retired_name() {
    let taken: Vec<_> = level_names()
        .into_iter()
        .filter(|name| RETIRED_NAMES.contains(&name.as_str()))
        .collect();
    assert!(
        taken.is_empty(),
        "names of draft levels taken again: {taken:?}"
    );
}

#[test]
fn the_chapters_list_every_level_once() {
    let file = levels_folder().join(format!("{CHAPTERS}.toml"));
    let source = fs::read_to_string(&file).expect("the file of the chapters");
    let chapters = match Chapters::from_toml(&source) {
        Ok(chapters) => chapters,
        Err(error) => panic!("{}: {error}", file.display()),
    };
    // The list refuses a level listed twice: each name of it is one level.
    let listed: BTreeSet<&str> = chapters
        .chapters()
        .iter()
        .flat_map(Chapter::levels)
        .map(String::as_str)
        .collect();
    let names = level_names();
    let levels: BTreeSet<&str> = names.iter().map(String::as_str).collect();
    let without_file: Vec<_> = listed.difference(&levels).collect();
    let not_listed: Vec<_> = levels.difference(&listed).collect();
    assert!(
        without_file.is_empty(),
        "levels listed in {CHAPTERS}.toml without a file: {without_file:?}"
    );
    assert!(
        not_listed.is_empty(),
        "level files that {CHAPTERS}.toml doesn't list: {not_listed:?}"
    );
}

#[test]
fn a_starting_code_with_an_error_is_found() {
    assert_eq!(
        starting_code_errors("# Try anything here.\nforward()\n"),
        [""; 0]
    );
    assert_eq!(
        starting_code_errors("forward()\nforward(\n"),
        ["line 2: UnclosedParen"]
    );
    assert_eq!(
        starting_code_errors("forward()\nprint(\"a)\n"),
        ["line 2: UnclosedText"]
    );
    assert_eq!(
        starting_code_errors("forward()\nx = 3\n"),
        ["line 2: UndeclaredVariableChanged { name: \"x\" }"]
    );
}

#[test]
fn every_level_is_solved_on_every_map() {
    let mut failures = Vec::new();
    for name in level_names() {
        let program = match read_solution(&name) {
            Ok(program) => program,
            Err(failure) => {
                failures.push(failure);
                continue;
            }
        };
        for (map, end) in ends(&read_level(&name), &program).iter().enumerate() {
            if *end != End::Passed {
                failures.push(format!("{name}: the solution on map {}: {end:?}", map + 1));
            }
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

#[test]
fn no_starting_code_passes_a_map() {
    let mut failures = Vec::new();
    for name in level_names() {
        let level = read_level(&name);
        // A program to fix runs once the errors that the checks find are fixed.
        let program = match check(&starting_code_checked(&name, &level)) {
            Ok(program) => program,
            Err(refused) => {
                failures.push(format!("{name}: the starting code is refused: {refused:?}"));
                continue;
            }
        };
        for (map, end) in ends(&level, &program).iter().enumerate() {
            if *end == End::Passed {
                failures.push(format!("{name}: the starting code passes map {}", map + 1));
            }
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

#[test]
fn the_moves_of_a_map_pass_that_map() {
    // The test below holds only if the moves replayed are those of the solution.
    let mut failures = Vec::new();
    for name in level_names() {
        let level = read_level(&name);
        // A level without solution, or with one refused, is told by the test of the solutions.
        let Ok(solution) = read_solution(&name) else {
            continue;
        };
        for (index, map) in level.maps().iter().enumerate() {
            let moves = checked(&moves_on(map, &solution));
            let end = ends(&level, &moves).into_iter().nth(index);
            if end != Some(End::Passed) {
                failures.push(format!(
                    "{name}: the moves of map {} on it: {end:?}",
                    index + 1
                ));
            }
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

#[test]
fn the_moves_of_one_map_never_pass_every_map() {
    let mut failures = Vec::new();
    for name in level_names() {
        let level = read_level(&name);
        if level.maps().len() < 2 {
            continue;
        }
        // A level without solution, or with one refused, is told by the test of the solutions.
        let Ok(solution) = read_solution(&name) else {
            continue;
        };
        for (index, map) in level.maps().iter().enumerate() {
            let moves = checked(&moves_on(map, &solution));
            if ends(&level, &moves).iter().all(|end| *end == End::Passed) {
                failures.push(format!(
                    "{name}: the moves of map {} pass every map",
                    index + 1
                ));
            }
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

#[test]
fn every_solution_is_the_one_of_a_level() {
    let levels = level_names();
    let orphans: Vec<_> = files_in(&solutions_folder(), "txt")
        .iter()
        .map(|file| stem(file).to_owned())
        .filter(|name| !levels.contains(name))
        .collect();
    assert!(
        orphans.is_empty(),
        "solutions of no level in {}: {orphans:?}",
        solutions_folder().display()
    );
}
