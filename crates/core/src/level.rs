//! The levels and the sandbox, read from their TOML files (see *Levels and progression* and
//! *Sandbox* in `specs.md`, and Levels in `docs/technical-choices.md`): the starting code, and
//! the maps, each a world with its goals, checked when the file is read so that a level never
//! starts wrong; the order of the levels, in their chapters; and the starting codes of the other
//! languages, which keep every line of those of the files.

mod build;
mod chapters;
mod element;
mod error;
mod file;
mod goals;
mod stroke;
mod translation;

#[cfg(test)]
mod tests;

pub use chapters::{Chapter, Chapters, ChaptersError, is_stable_name};
pub use element::MapElement;
pub use error::{LevelError, LevelErrorKind};
pub use goals::{GoalNotMet, Goals, GoalsError};
pub use stroke::StrokeError;
pub use translation::{StartingCodes, StartingCodesError, TranslationError};

use crate::notion::Notion;
use crate::world::World;

/// The most maps a level has: the same task on different ground.
pub const MAX_MAPS: usize = 3;

/// A level: its level code, the code it starts with, its locked lines, what it brings, and its
/// maps, which the same program must all pass.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Level {
    #[expect(
        clippy::struct_field_names,
        reason = "a level code, as the specifications name it: `code` alone reads as the \
                  program, as `starting_code` does"
    )]
    level_code: String,
    starting_code: String,
    locked_code: Option<String>,
    new_words: Vec<Notion>,
    new_commands: Vec<String>,
    new_elements: Vec<MapElement>,
    manual: Option<String>,
    maps: Vec<LevelMap>,
}

impl Level {
    /// Reads and checks a level file.
    ///
    /// # Errors
    ///
    /// When the file isn't valid TOML, has another version or the wrong fields, or describes a
    /// map or goals that can't be (see [`LevelErrorKind`]).
    pub fn from_toml(source: &str) -> Result<Self, LevelError> {
        build::level(file::parse(source)?)
    }

    /// The level code, which opens the level and every level before it, without marking them
    /// done (see *Levels and progression* in `specs.md`): two English words of capital letters,
    /// joined by a hyphen, `GREEN-OWL`, as the guide for the teachers lists them. The interface
    /// never shows it.
    #[must_use]
    pub fn level_code(&self) -> &str {
        &self.level_code
    }

    /// The code the learner starts with: the one of the file, or its translation once given.
    #[must_use]
    pub fn starting_code(&self) -> &str {
        &self.starting_code
    }

    /// Gives the level its starting code in another language: `translated`, the starting code
    /// of the file with its comments translated (see *Interface language* in `specs.md`), its
    /// locked lines as they are.
    ///
    /// # Errors
    ///
    /// When `translated` doesn't keep every line of the starting code up to its comment, or a
    /// locked line whole (see [`TranslationError`]): the level keeps the starting code that it
    /// had.
    pub fn translate(&mut self, translated: String) -> Result<(), TranslationError> {
        translation::check(
            &self.starting_code,
            &translated,
            self.locked_code.as_deref(),
        )?;
        self.starting_code = translated;
        Ok(())
    }

    /// The locked lines of the starting code, from the first one to its end, as they are
    /// written: the calls of a function that the learner writes above them (see *Levels and
    /// progression* and *Code editor* in `specs.md`). The code of the learner always ends with
    /// them; nothing is written between them nor after them. `None` for a level that locks
    /// nothing.
    #[must_use]
    pub fn locked_code(&self) -> Option<&str> {
        self.locked_code.as_deref()
    }

    /// The notions of the language that the level brings, in the order of the file: those that
    /// it uses first in the game, which the column **New** of its goal lists (see *Level screen*
    /// in `specs.md`). Each once.
    #[must_use]
    pub fn new_words(&self) -> &[Notion] {
        &self.new_words
    }

    /// The commands of the screen that the level brings, in the order of the file, each by a name
    /// in kebab-case that the interface gives it (`move-line-up`), and that the interface alone
    /// knows: the core checks their form alone. Each once.
    #[must_use]
    pub fn new_commands(&self) -> &[String] {
        &self.new_commands
    }

    /// The elements of the map that the level shows first in the game, in the order of the
    /// file, which its legend marks *New* (see *Map* in `specs.md`). Each once.
    #[must_use]
    pub fn new_elements(&self) -> &[MapElement] {
        &self.new_elements
    }

    /// The place of the manual that the level needs, which **Read the manual** opens in the
    /// bubble of its goal (see *Level screen* in `specs.md`), as the address of the manual writes
    /// it after `/manual/`: a section, `loops`, or a part or an entry of it, `loops#while`. The
    /// core checks its form alone, and the interface that the place exists. `None` for a level
    /// that opens the manual at its start, as a level of *Challenges*, which gives no hint and
    /// names no place either.
    #[must_use]
    pub fn manual(&self) -> Option<&str> {
        self.manual.as_deref()
    }

    /// The maps of the level, from one to [`MAX_MAPS`], in the order of the file.
    #[must_use]
    pub fn maps(&self) -> &[LevelMap] {
        &self.maps
    }
}

/// A map of a level: the world as it starts, and the goals to meet on it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LevelMap {
    world: World,
    goals: Goals,
}

impl LevelMap {
    /// The world as it starts.
    #[must_use]
    pub const fn world(&self) -> &World {
        &self.world
    }

    /// The goals to meet.
    #[must_use]
    pub const fn goals(&self) -> &Goals {
        &self.goals
    }

    /// The elements that the map shows, each once, in the order of the legend, which lists them.
    #[must_use]
    pub fn elements(&self) -> Vec<MapElement> {
        element::shown(&self.world, Some(&self.goals))
    }
}

impl Chapters {
    /// Reads and checks the file of the chapters, `chapters.toml`.
    ///
    /// # Errors
    ///
    /// When the file isn't valid TOML, has another version or the wrong fields, or describes a
    /// list that can't be (see [`ChaptersError`]).
    pub fn from_toml(source: &str) -> Result<Self, LevelError> {
        build::chapters(file::parse(source)?)
    }
}

impl StartingCodes {
    /// Reads and checks a file of the starting codes of a language,
    /// `locales/<language>/starting-codes.toml`.
    ///
    /// # Errors
    ///
    /// When the file isn't valid TOML, has another version or the wrong fields, or names a
    /// level wrongly (see [`StartingCodesError`]).
    pub fn from_toml(source: &str) -> Result<Self, LevelError> {
        build::starting_codes(file::parse(source)?)
    }
}

/// The sandbox: an open map without goal, and the code it starts with.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Sandbox {
    starting_code: String,
    world: World,
}

impl Sandbox {
    /// Reads and checks the file of the sandbox: the format of a level, with one `[map]` and no
    /// goals.
    ///
    /// # Errors
    ///
    /// As [`Level::from_toml`], and [`LevelErrorKind::GoalsInSandbox`] when its map has goals.
    pub fn from_toml(source: &str) -> Result<Self, LevelError> {
        build::sandbox(file::parse(source)?)
    }

    /// Reads and checks a map written alone, as an example of the manual writes it: the fields
    /// of the `[map]` of the sandbox, without its header, nor a version, nor a starting code,
    /// which stays empty. The program of the example runs on it as in the sandbox.
    ///
    /// # Errors
    ///
    /// As [`Sandbox::from_toml`], but for the version, which it has none of.
    pub fn from_map_toml(source: &str) -> Result<Self, LevelError> {
        build::map_alone(&file::parse_map(source)?)
    }

    /// The code the learner starts with: the one of the file, or its translation once given.
    #[must_use]
    pub fn starting_code(&self) -> &str {
        &self.starting_code
    }

    /// Gives the sandbox its starting code in another language, as [`Level::translate`].
    ///
    /// # Errors
    ///
    /// As [`Level::translate`].
    pub fn translate(&mut self, translated: String) -> Result<(), TranslationError> {
        translation::check(&self.starting_code, &translated, None)?;
        self.starting_code = translated;
        Ok(())
    }

    /// The world as it starts.
    #[must_use]
    pub const fn world(&self) -> &World {
        &self.world
    }

    /// The elements that its map shows, each once, in the order of the legend, which lists them.
    #[must_use]
    pub fn elements(&self) -> Vec<MapElement> {
        element::shown(&self.world, None)
    }
}
