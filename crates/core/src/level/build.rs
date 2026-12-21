//! What a level file describes, built into worlds and goals: the walls first, then the items,
//! the paints and the robot, with the methods of the map, which refuse what can't be; then
//! the goals, which check their own rules. The list of the chapters checks its own rules too.

use std::ops::RangeInclusive;

use super::chapters::{Chapter, Chapters, is_stable_name};
use super::file::{
    ChaptersFile, GoalsFile, LevelFile, MapFile, SandboxFile, StartingCodesFile, StrokeFile, point,
};
use super::stroke::{Stroke, StrokeError};
use super::translation::StartingCodes;
use super::{Goals, Level, LevelError, LevelErrorKind, LevelMap, MAX_MAPS, MapElement, Sandbox};
use crate::notion::Notion;
use crate::world::{Map, Point, Robot, World};

/// A wall, in the terrain of a map.
pub(super) const WALL: char = '#';

/// A floor cell, in the terrain of a map.
pub(super) const FLOOR: char = '.';

/// The letters of each of the two words of a level code: few enough to dictate.
pub(super) const CODE_WORD_LETTERS: RangeInclusive<usize> = 3..=6;

/// A level, its maps numbered from 1 in its errors.
pub(super) fn level(file: LevelFile) -> Result<Level, LevelError> {
    let level_code = level_code(file.level_code).map_err(LevelError::file)?;
    let count = file.maps.len();
    if !(1..=MAX_MAPS).contains(&count) {
        return Err(LevelError::file(LevelErrorKind::MapCount(count)));
    }
    let locked_code = file
        .locked_from_line
        .map(|line| {
            locked_code(&file.starting_code, line)
                .map(str::to_owned)
                .ok_or(LevelError::file(LevelErrorKind::LockedLine(line)))
        })
        .transpose()?;
    let new_words = new_words(file.new_words).map_err(LevelError::file)?;
    let new_commands = new_commands(file.new_commands).map_err(LevelError::file)?;
    let new_elements = new_elements(file.new_elements).map_err(LevelError::file)?;
    let manual = file
        .manual
        .map(manual_place)
        .transpose()
        .map_err(LevelError::file)?;
    let maps = (1..)
        .zip(file.maps)
        .map(|(number, map)| level_map(map).map_err(|kind| LevelError::map(number, kind)))
        .collect::<Result<_, _>>()?;
    Ok(Level {
        level_code,
        starting_code: file.starting_code,
        locked_code,
        new_words,
        new_commands,
        new_elements,
        manual,
        maps,
    })
}

/// The level code as written, two words of [`CODE_WORD_LETTERS`] capital letters from A to
/// Z joined by one hyphen: `GREEN-OWL`.
fn level_code(code: String) -> Result<String, LevelErrorKind> {
    let is_word = |word: &str| {
        CODE_WORD_LETTERS.contains(&word.len())
            && word.bytes().all(|byte| byte.is_ascii_uppercase())
    };
    match code.split_once('-') {
        Some((first, second)) if is_word(first) && is_word(second) => Ok(code),
        _ => Err(LevelErrorKind::LevelCodeShape(code)),
    }
}

/// The notions written `words`, each a notion of the language, and each once.
fn new_words(words: Vec<String>) -> Result<Vec<Notion>, LevelErrorKind> {
    each_once(words, |word| {
        Notion::from_text(word).ok_or_else(|| LevelErrorKind::UnknownWord(word.to_owned()))
    })
}

/// The names of the commands `commands`, each in kebab-case, and each once.
fn new_commands(commands: Vec<String>) -> Result<Vec<String>, LevelErrorKind> {
    each_once(commands, |name| {
        if is_stable_name(name) {
            Ok(name.to_owned())
        } else {
            Err(LevelErrorKind::CommandName(name.to_owned()))
        }
    })
}

/// The elements named `names`, each an element of a map, and each once.
fn new_elements(names: Vec<String>) -> Result<Vec<MapElement>, LevelErrorKind> {
    each_once(names, |name| {
        MapElement::from_word(name).ok_or_else(|| LevelErrorKind::UnknownElement(name.to_owned()))
    })
}

/// The place of the manual `place` as written: the name of a section, in kebab-case as a stable
/// name, then, for a part or an entry of it, `#` and its anchor, of lowercase ASCII letters,
/// digits, `-` and `_` (`loops#while`, `commands#turn_left`). The core knows nothing of the
/// manual: the interface checks that the section and its anchor exist.
fn manual_place(place: String) -> Result<String, LevelErrorKind> {
    let is_anchor = |anchor: &str| {
        !anchor.is_empty()
            && anchor.chars().all(|character| {
                character.is_ascii_lowercase()
                    || character.is_ascii_digit()
                    || character == '-'
                    || character == '_'
            })
    };
    let fits = match place.split_once('#') {
        Some((section, anchor)) => is_stable_name(section) && is_anchor(anchor),
        None => is_stable_name(&place),
    };
    if fits {
        Ok(place)
    } else {
        Err(LevelErrorKind::ManualPlace(place))
    }
}

/// What a level brings, `written` in its file, each read by `read`, and each once: the first
/// that can't be read, or [`LevelErrorKind::BroughtTwice`] with the text that brings it again.
fn each_once<T: PartialEq>(
    written: Vec<String>,
    read: impl Fn(&str) -> Result<T, LevelErrorKind>,
) -> Result<Vec<T>, LevelErrorKind> {
    let mut brought = Vec::with_capacity(written.len());
    for text in written {
        let value = read(&text)?;
        if brought.contains(&value) {
            return Err(LevelErrorKind::BroughtTwice(text));
        }
        brought.push(value);
    }
    Ok(brought)
}

/// The lines of `code` from the line `line`, numbered from 1, to its end; `None` when `code`
/// has no such line or when it holds no code, so that a level never locks a blank line alone.
fn locked_code(code: &str, line: u32) -> Option<&str> {
    if line == 0 {
        return None;
    }
    let mut rest = code;
    for _ in 1..line {
        rest = rest.split_once('\n')?.1;
    }
    let first = rest.split('\n').next().unwrap_or_default();
    (!first.trim().is_empty()).then_some(rest)
}

/// The sandbox, whose map has no goals.
pub(super) fn sandbox(file: SandboxFile) -> Result<Sandbox, LevelError> {
    Ok(Sandbox {
        world: open_world(&file.map)?,
        starting_code: file.starting_code,
    })
}

/// A map written alone, as an example of the manual writes it: a sandbox without starting code.
pub(super) fn map_alone(map: &MapFile) -> Result<Sandbox, LevelError> {
    Ok(Sandbox {
        world: open_world(map)?,
        starting_code: String::new(),
    })
}

/// The world of a map without goals, as the sandbox and the examples of the manual have.
fn open_world(map: &MapFile) -> Result<World, LevelError> {
    if map.goals.is_some() {
        return Err(LevelError::file(LevelErrorKind::GoalsInSandbox));
    }
    world(map).map_err(LevelError::file)
}

/// The chapters, in the order of the file.
pub(super) fn chapters(file: ChaptersFile) -> Result<Chapters, LevelError> {
    let chapters = file
        .chapters
        .into_iter()
        .map(|chapter| Chapter::new(chapter.name, chapter.levels))
        .collect();
    Chapters::new(chapters).map_err(|error| LevelError::file(error.into()))
}

/// The starting codes of a language, in the order of the file.
pub(super) fn starting_codes(file: StartingCodesFile) -> Result<StartingCodes, LevelError> {
    let levels = file
        .levels
        .into_iter()
        .map(|level| (level.name, level.starting_code))
        .collect();
    let sandbox = file.sandbox.map(|sandbox| sandbox.starting_code);
    StartingCodes::new(levels, sandbox).map_err(|error| LevelError::file(error.into()))
}

fn level_map(map: MapFile) -> Result<LevelMap, LevelErrorKind> {
    let world = world(&map)?;
    // A map without its table of goals has none, as one whose table is empty: the goals say
    // so themselves.
    let goals = goals(map.goals.unwrap_or_default(), &world)?;
    Ok(LevelMap { world, goals })
}

/// The world of a map as it starts.
fn world(map: &MapFile) -> Result<World, LevelErrorKind> {
    let mut grid = terrain(&map.terrain)?;
    for &at in &map.items {
        let at = point(at);
        if grid.has_item(at) {
            return Err(LevelErrorKind::DuplicateItem(at));
        }
        grid.set_item(at)?;
    }
    for stroke in &map.paints {
        paint(&mut grid, &self::stroke(stroke)?)?;
    }
    let robot = Robot::new(point(map.robot.at), map.robot.facing.into());
    let robot = if map.robot.carrying {
        robot.with_item()
    } else {
        robot
    };
    Ok(World::new(grid, robot)?)
}

/// The map drawn by the rows of the terrain: [`WALL`] a wall, [`FLOOR`] a floor cell.
fn terrain(terrain: &str) -> Result<Map, LevelErrorKind> {
    let rows: Vec<&str> = terrain.lines().collect();
    let width = rows.first().map_or(0, |row| row.chars().count());
    let mut map = Map::new(width, rows.len())?;
    // `Map::new` has refused more rows than `MAX_ROWS`, and each row is checked to be `width`
    // long: zipping with the `u8` ranges gives each cell its coordinates without a cast, and
    // drops nothing.
    for (y, row) in (0..map.height()).zip(&rows) {
        let length = row.chars().count();
        if length != width {
            return Err(LevelErrorKind::RowLength {
                y,
                length,
                expected: width,
            });
        }
        for (x, character) in (0..map.width()).zip(row.chars()) {
            let at = Point::new(x, y);
            match character {
                WALL => map.set_wall(at)?,
                FLOOR => {}
                character => return Err(LevelErrorKind::UnknownCharacter { at, character }),
            }
        }
    }
    Ok(map)
}

/// Paints `stroke` on `map`, its cells and its passages, over any paint already there.
fn paint(map: &mut Map, stroke: &Stroke) -> Result<(), LevelErrorKind> {
    for &at in stroke.path() {
        map.set_paint(at, stroke.color())?;
    }
    for (from, to) in stroke.passages() {
        map.set_passage(from, to)?;
    }
    Ok(())
}

fn stroke(file: &StrokeFile) -> Result<Stroke, StrokeError> {
    Stroke::new(file.color, file.path.iter().copied().map(point).collect())
}

fn goals(file: GoalsFile, world: &World) -> Result<Goals, LevelErrorKind> {
    let paints = file.paints.iter().map(stroke).collect::<Result<_, _>>()?;
    Ok(Goals::new(
        file.robot_at.map(point),
        paints,
        file.nothing_else_painted,
        file.items_at.into_iter().map(point).collect(),
        file.carrying,
        file.last_printed,
        world,
    )?)
}
