//! The files of the levels as they are written (a level, the sandbox, the list of the chapters,
//! the starting codes of a language):
//! their schema, read with `serde`, and their version. What they describe is built by `build.rs`.

use serde::de::{DeserializeOwned, Error as _};
use serde::{Deserialize, Deserializer};

use super::{LevelError, LevelErrorKind};
use crate::color::Color;
use crate::world::{Direction, Point};

/// The version of the format of the level files this core reads. It stays 1 until the first
/// release of the website, the files being deployed with the code that reads them; any change
/// of the format after it raises the version.
pub(super) const FORMAT_VERSION: u32 = 1;

/// A file that says the version of its format.
pub(super) trait Versioned {
    fn version(&self) -> u32;
}

/// The version alone, read when a file can't be read whole: a file of another version is
/// refused for its version, rather than for a field this core doesn't know.
#[derive(Deserialize)]
struct Header {
    version: u32,
}

/// A level file.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct LevelFile {
    version: u32,
    /// The level code, which opens the level and every level before it, as written:
    /// `GREEN-OWL`.
    pub(super) level_code: String,
    pub(super) starting_code: String,
    /// The line of the starting code, from 1, from which every line to its end is locked.
    pub(super) locked_from_line: Option<u32>,
    /// The notions of the language that the level brings, as the column **New** names them.
    #[serde(default)]
    pub(super) new_words: Vec<String>,
    /// The commands of the screen that the level brings, by the names that the interface gives
    /// them.
    #[serde(default)]
    pub(super) new_commands: Vec<String>,
    /// The elements of the map that the level shows first, by their names, which its legend
    /// marks *New*.
    #[serde(default)]
    pub(super) new_elements: Vec<String>,
    /// The place of the manual that the level needs, as the address of the manual writes it after
    /// `/manual/`: `loops#while`.
    pub(super) manual: Option<String>,
    #[serde(default)]
    pub(super) maps: Vec<MapFile>,
}

impl Versioned for LevelFile {
    fn version(&self) -> u32 {
        self.version
    }
}

/// The file of the sandbox.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct SandboxFile {
    version: u32,
    pub(super) starting_code: String,
    pub(super) map: MapFile,
}

impl Versioned for SandboxFile {
    fn version(&self) -> u32 {
        self.version
    }
}

/// The file of the chapters, `chapters.toml`: the order of the levels.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct ChaptersFile {
    version: u32,
    pub(super) chapters: Vec<ChapterFile>,
}

impl Versioned for ChaptersFile {
    fn version(&self) -> u32 {
        self.version
    }
}

/// A chapter: its stable name, and the stable names of its levels in their order.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct ChapterFile {
    pub(super) name: String,
    pub(super) levels: Vec<String>,
}

/// The file of the starting codes of a language, `starting-codes.toml`: the levels that it
/// translates, in the order of the game, and the sandbox.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct StartingCodesFile {
    version: u32,
    #[serde(default)]
    pub(super) levels: Vec<TranslatedLevelFile>,
    pub(super) sandbox: Option<TranslatedSandboxFile>,
}

impl Versioned for StartingCodesFile {
    fn version(&self) -> u32 {
        self.version
    }
}

/// The starting code of a level in a language: the stable name of the level, and its code.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct TranslatedLevelFile {
    pub(super) name: String,
    pub(super) starting_code: String,
}

/// The starting code of the sandbox in a language.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct TranslatedSandboxFile {
    pub(super) starting_code: String,
}

/// A map: its terrain in rows of characters, the rest by coordinates `[x, y]`.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct MapFile {
    pub(super) terrain: String,
    pub(super) robot: RobotFile,
    #[serde(default)]
    pub(super) items: Vec<[u8; 2]>,
    #[serde(default)]
    pub(super) paints: Vec<StrokeFile>,
    pub(super) goals: Option<GoalsFile>,
}

/// The robot as it starts.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct RobotFile {
    pub(super) at: [u8; 2],
    pub(super) facing: Facing,
    #[serde(default)]
    pub(super) carrying: bool,
}

/// A direction, as written.
#[derive(Deserialize, Clone, Copy)]
#[serde(rename_all = "lowercase")]
pub(super) enum Facing {
    North,
    East,
    South,
    West,
}

impl From<Facing> for Direction {
    fn from(facing: Facing) -> Self {
        match facing {
            Facing::North => Self::North,
            Facing::East => Self::East,
            Facing::South => Self::South,
            Facing::West => Self::West,
        }
    }
}

/// A stroke of paint: a color and a path of cells.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct StrokeFile {
    #[serde(deserialize_with = "color")]
    pub(super) color: Color,
    pub(super) path: Vec<[u8; 2]>,
}

/// The goals of a map; each is optional, and none is written by default.
#[derive(Deserialize, Default)]
#[serde(deny_unknown_fields)]
pub(super) struct GoalsFile {
    pub(super) robot_at: Option<[u8; 2]>,
    #[serde(default)]
    pub(super) paints: Vec<StrokeFile>,
    #[serde(default)]
    pub(super) nothing_else_painted: bool,
    #[serde(default)]
    pub(super) items_at: Vec<[u8; 2]>,
    pub(super) carrying: Option<bool>,
    pub(super) last_printed: Option<String>,
}

/// Reads a file of TOML, refusing any version of the format but this core's.
pub(super) fn parse<T: DeserializeOwned + Versioned>(source: &str) -> Result<T, LevelError> {
    match toml::from_str::<T>(source) {
        Ok(file) => check_version(file.version()).map(|()| file),
        Err(error) => {
            if let Ok(header) = toml::from_str::<Header>(source) {
                check_version(header.version)?;
            }
            Err(LevelError::file(LevelErrorKind::Syntax(error.to_string())))
        }
    }
}

/// Reads a map written alone, without a version: the examples of the manual, which are written
/// with the code that reads them and run by its tests.
pub(super) fn parse_map(source: &str) -> Result<MapFile, LevelError> {
    toml::from_str(source)
        .map_err(|error| LevelError::file(LevelErrorKind::Syntax(error.to_string())))
}

fn check_version(version: u32) -> Result<(), LevelError> {
    if version == FORMAT_VERSION {
        Ok(())
    } else {
        Err(LevelError::file(LevelErrorKind::Version(version)))
    }
}

/// A cell written `[x, y]`.
pub(super) const fn point([x, y]: [u8; 2]) -> Point {
    Point::new(x, y)
}

/// A color written by its name, as in a program.
fn color<'de, D: Deserializer<'de>>(deserializer: D) -> Result<Color, D::Error> {
    let word = String::deserialize(deserializer)?;
    Color::from_word(&word).ok_or_else(|| {
        let colors: Vec<_> = Color::ALL.into_iter().map(Color::as_str).collect();
        D::Error::custom(format!(
            "unknown color `{word}`, expected one of: {}",
            colors.join(", ")
        ))
    })
}
