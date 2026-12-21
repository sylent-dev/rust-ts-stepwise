//! The errors of a file of the levels (a level, the sandbox, the list of the chapters, the
//! starting codes of a language): what only a file can have wrong, and the errors of what it
//! describes (a map, a stroke, goals, the chapters, the starting codes), which belong to the
//! domain and are wrapped here; and the error of a starting code that a translation changes. Unlike
//! those of the language, only the authors of the levels see them, in the tests: they are
//! codes with their values, and also a sentence in English (`Display`), written here for them
//! all, without a translation until a level editor exists.

use std::fmt;

use crate::interpreter::MAX_TEXT_LENGTH;
use crate::world::{BuildError, MAX_COLUMNS, MAX_ROWS, Point};

use super::build::{CODE_WORD_LETTERS, FLOOR, WALL};
use super::chapters::ChaptersError;
use super::file::FORMAT_VERSION;
use super::goals::GoalsError;
use super::stroke::StrokeError;
use super::translation::{StartingCodesError, TranslationError};
use super::{MAX_MAPS, MapElement};

/// Why a file of the levels can't be read.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LevelError {
    /// The map concerned, numbered from 1 in the order of the file, `None` for the file as a
    /// whole (and for the one map of the sandbox).
    pub map: Option<usize>,
    /// What is wrong.
    pub kind: LevelErrorKind,
}

impl LevelError {
    pub(super) const fn file(kind: LevelErrorKind) -> Self {
        Self { map: None, kind }
    }

    pub(super) const fn map(number: usize, kind: LevelErrorKind) -> Self {
        Self {
            map: Some(number),
            kind,
        }
    }
}

/// What is wrong in a level file. The cells are written `[x, y]`, as in the file.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum LevelErrorKind {
    /// Not valid TOML, or a field missing, unknown or of the wrong type, as the TOML reader
    /// says it, with its line and column.
    Syntax(String),
    /// Another version of the format than the one this core reads.
    Version(u32),
    /// A level code that isn't two words of capital letters joined by a hyphen, as written.
    LevelCodeShape(String),
    /// No map, or more than [`MAX_MAPS`].
    MapCount(usize),
    /// A row of the terrain that isn't as long as the first one.
    RowLength {
        /// The row, from 0 at the top.
        y: u8,
        /// Its number of cells.
        length: usize,
        /// The number of cells of the first row.
        expected: usize,
    },
    /// A character of the terrain that is neither a wall nor a floor cell.
    UnknownCharacter {
        /// Its cell.
        at: Point,
        /// The character.
        character: char,
    },
    /// The same cell twice in the items of a map.
    DuplicateItem(Point),
    /// Goals in the map of the sandbox, or in a map written alone as an example writes it, which
    /// have none.
    GoalsInSandbox,
    /// A line to lock from that isn't a line of the starting code holding code.
    LockedLine(u32),
    /// A word brought that is no notion of the language, as written.
    UnknownWord(String),
    /// A name of a command brought that isn't in kebab-case, as written.
    CommandName(String),
    /// A name of an element brought that names no element of a map, as written.
    UnknownElement(String),
    /// A word, a command or an element brought twice, as written the second time.
    BroughtTwice(String),
    /// A place of the manual that isn't written as an address of the manual, as written.
    ManualPlace(String),
    /// The map can't be built: its size, or an item, a paint or the robot on a wall or
    /// outside it.
    Map(BuildError),
    /// A stroke, of a map or of its goals, can't be.
    Stroke(StrokeError),
    /// The goals can't be those of their map.
    Goals(GoalsError),
    /// The list of the chapters can't be.
    Chapters(ChaptersError),
    /// The starting codes of a language can't be.
    StartingCodes(StartingCodesError),
}

impl From<BuildError> for LevelErrorKind {
    fn from(error: BuildError) -> Self {
        Self::Map(error)
    }
}

impl From<StrokeError> for LevelErrorKind {
    fn from(error: StrokeError) -> Self {
        Self::Stroke(error)
    }
}

impl From<GoalsError> for LevelErrorKind {
    fn from(error: GoalsError) -> Self {
        Self::Goals(error)
    }
}

impl From<ChaptersError> for LevelErrorKind {
    fn from(error: ChaptersError) -> Self {
        Self::Chapters(error)
    }
}

impl From<StartingCodesError> for LevelErrorKind {
    fn from(error: StartingCodesError) -> Self {
        Self::StartingCodes(error)
    }
}

impl std::error::Error for LevelError {}

impl fmt::Display for LevelError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        if let Some(number) = self.map {
            write!(f, "map {number}: ")?;
        }
        write!(f, "{}", self.kind)
    }
}

impl fmt::Display for LevelErrorKind {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Syntax(message) => write!(f, "{message}"),
            Self::Version(version) => write!(
                f,
                "the file has version {version}, while this core reads version {FORMAT_VERSION}"
            ),
            Self::LevelCodeShape(code) => write!(
                f,
                "`{code}` is not a level code: two words of {} to {} capital letters from A to Z, \
                 joined by a hyphen, as `GREEN-OWL`",
                CODE_WORD_LETTERS.start(),
                CODE_WORD_LETTERS.end()
            ),
            Self::MapCount(count) => write!(
                f,
                "the level has {count} maps, while a level has from 1 to {MAX_MAPS}"
            ),
            Self::RowLength {
                y,
                length,
                expected,
            } => write!(
                f,
                "row y = {y} of the terrain has {length} cells, while row y = 0 has {expected}"
            ),
            Self::UnknownCharacter { at, character } => write!(
                f,
                "{} in the terrain is {character:?}, neither a wall `{WALL}` nor a floor `{FLOOR}`",
                cell(*at)
            ),
            Self::DuplicateItem(at) => write!(f, "two items on {}", cell(*at)),
            Self::GoalsInSandbox => {
                write!(f, "the map of the sandbox, or of an example, has goals")
            }
            Self::LockedLine(line) => write!(
                f,
                "the lines are locked from line {line}, while the starting code has no line {line} \
                 that holds code"
            ),
            Self::UnknownWord(word) => write!(
                f,
                "`{word}` is not a word that a level brings: a keyword, a built-in function with \
                 its parentheses, a color, a sign, `#`, `else if` or `parameters`"
            ),
            Self::CommandName(name) => write!(
                f,
                "`{name}` is not in kebab-case, as the name of a command of the screen is"
            ),
            Self::UnknownElement(name) => {
                let names: Vec<_> = MapElement::ALL
                    .into_iter()
                    .map(MapElement::as_str)
                    .collect();
                write!(
                    f,
                    "`{name}` is not an element of a map, expected one of: {}",
                    names.join(", ")
                )
            }
            Self::BroughtTwice(name) => write!(f, "the level brings `{name}` twice"),
            Self::ManualPlace(place) => write!(
                f,
                "`{place}` is not a place of the manual: the name of a section in kebab-case, \
                 then `#` and an anchor for a part or an entry of it (`loops#while`)"
            ),
            Self::Map(error) => write_build_error(f, *error),
            Self::Stroke(error) => write_stroke_error(f, *error),
            Self::Goals(error) => write_goals_error(f, *error),
            Self::Chapters(error) => write_chapters_error(f, error),
            Self::StartingCodes(error) => write_starting_codes_error(f, error),
        }
    }
}

fn write_build_error(f: &mut fmt::Formatter<'_>, error: BuildError) -> fmt::Result {
    match error {
        BuildError::Size { width, height } => write!(
            f,
            "the terrain is {width} × {height}, while a map has from 1 × 1 to \
             {MAX_COLUMNS} × {MAX_ROWS} cells"
        ),
        BuildError::OutsideMap(at) => write_outside_map(f, at),
        BuildError::OnWall(at) => write_on_wall(f, at),
        BuildError::NotEmpty(at) => write!(f, "{} already has a paint or an item", cell(at)),
        BuildError::NotNeighbors(from, to) => write_not_neighbors(f, from, to),
        BuildError::Unpainted(at) => write!(f, "{} has no paint", cell(at)),
    }
}

fn write_stroke_error(f: &mut fmt::Formatter<'_>, error: StrokeError) -> fmt::Result {
    match error {
        StrokeError::EmptyPath => write!(f, "a stroke has an empty path"),
        StrokeError::NotNeighbors(from, to) => write_not_neighbors(f, from, to),
    }
}

fn write_goals_error(f: &mut fmt::Formatter<'_>, error: GoalsError) -> fmt::Result {
    match error {
        GoalsError::OutsideMap(at) => {
            write!(f, "a goal: ")?;
            write_outside_map(f, at)
        }
        GoalsError::OnWall(at) => {
            write!(f, "a goal: ")?;
            write_on_wall(f, at)
        }
        GoalsError::ConflictingPaint(at) => {
            write!(f, "the goals paint {} in two different colors", cell(at))
        }
        GoalsError::DuplicateItem(at) => {
            write!(f, "the goals want an item on {} twice", cell(at))
        }
        GoalsError::ImpossibleLastLine => write!(
            f,
            "the goals want a last line printed with a line break, or of more than \
             {MAX_TEXT_LENGTH} characters, which no program prints"
        ),
        GoalsError::NoGoal => write!(f, "the map has no goal"),
        GoalsError::MetAtStart => write!(f, "the goals are all met before the program runs"),
        GoalsError::NotEnoughItems { needed, available } => write!(
            f,
            "the goals need {needed} items, while the map has {available}"
        ),
    }
}

fn write_chapters_error(f: &mut fmt::Formatter<'_>, error: &ChaptersError) -> fmt::Result {
    match error {
        ChaptersError::NoChapter => write!(f, "the list has no chapter"),
        ChaptersError::EmptyChapter(name) => write!(f, "the chapter `{name}` has no level"),
        ChaptersError::Name(name) => write!(
            f,
            "`{name}` is not in kebab-case, as the name of a chapter or of a level is"
        ),
        ChaptersError::DuplicateChapter(name) => {
            write!(f, "the chapter `{name}` is listed twice")
        }
        ChaptersError::DuplicateLevel(name) => write!(f, "the level `{name}` is listed twice"),
    }
}

fn write_starting_codes_error(
    f: &mut fmt::Formatter<'_>,
    error: &StartingCodesError,
) -> fmt::Result {
    match error {
        StartingCodesError::Name(name) => {
            write!(
                f,
                "`{name}` is not in kebab-case, as the name of a level is"
            )
        }
        StartingCodesError::DuplicateLevel(name) => write!(
            f,
            "the starting code of the level `{name}` is translated twice"
        ),
    }
}

impl std::error::Error for TranslationError {}

impl fmt::Display for TranslationError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::LineCount { expected, found } => write!(
                f,
                "the translation has {found} lines, while the starting code has {expected}"
            ),
            Self::Line(line) => write!(
                f,
                "line {line} of the translation is not the line of the starting code up to its \
                 comment"
            ),
            Self::LockedLine(line) => write!(
                f,
                "line {line} of the translation is locked, and not the line of the starting code \
                 as it is"
            ),
        }
    }
}

// The sentences that a map, a stroke and goals share: each says the same thing of a cell.

fn write_outside_map(f: &mut fmt::Formatter<'_>, at: Point) -> fmt::Result {
    write!(f, "{} is outside the map", cell(at))
}

fn write_on_wall(f: &mut fmt::Formatter<'_>, at: Point) -> fmt::Result {
    write!(f, "{} is a wall", cell(at))
}

fn write_not_neighbors(f: &mut fmt::Formatter<'_>, from: Point, to: Point) -> fmt::Result {
    write!(
        f,
        "{} and {} follow each other in a path, while they aren't next to each other",
        cell(from),
        cell(to)
    )
}

/// A cell as the file writes it.
fn cell(at: Point) -> String {
    format!("[{}, {}]", at.x, at.y)
}
