//! The levels and the sandbox, for the interface (see *Levels and progression* and *Sandbox*
//! in `specs.md`): [`Level`] and [`Sandbox`] read a file and keep what the core checked in it,
//! give as data the code it starts with, what it brings, the world of each map, the goals to
//! mark and the elements of its legend, and start a program on one of their maps, once given
//! their starting code in another language if the page speaks one. [`chapters`] reads the order
//! of the levels, and [`starting_codes`] the starting codes of a language.

use serde::Serialize;
use stepwise_core::{level, run};
use tsify::{Ts, Tsify};
use wasm_bindgen::JsError;
use wasm_bindgen::prelude::wasm_bindgen;

use crate::run::{Run, StartError};
use crate::world::{Color, Direction, Point, World, passages};

/// A level, read from its file and checked once. It stays in the module, where a program
/// will run on its maps: the interface holds it while its screen is open, then frees it.
#[wasm_bindgen]
#[derive(Debug)]
pub struct Level(level::Level);

#[wasm_bindgen]
impl Level {
    /// Reads and checks the text of a level file.
    ///
    /// # Errors
    ///
    /// It throws when the file isn't valid, with the sentence of the core that says why, in
    /// English, for the author of the level (`map 2: [3, 1] is a wall`).
    #[wasm_bindgen(constructor)]
    pub fn new(toml: &str) -> Result<Self, JsError> {
        level::Level::from_toml(toml)
            .map(Self)
            .map_err(|error| refused(&error))
    }

    /// The code the learner starts with.
    #[wasm_bindgen(js_name = startingCode)]
    #[must_use]
    pub fn starting_code(&self) -> String {
        self.0.starting_code().to_owned()
    }

    /// Gives the level its starting code in another language: the one of its file, its
    /// comments translated, as `startingCodes` gives it.
    ///
    /// # Errors
    ///
    /// It throws when the translation doesn't keep every line of the starting code up to its
    /// comment, or a locked line whole, with the sentence of the core, in English, for the
    /// translator (`line 3 of the translation is not the line of the starting code up to its
    /// comment`): the level keeps the starting code of its file.
    pub fn translate(&mut self, starting_code: String) -> Result<(), JsError> {
        self.0
            .translate(starting_code)
            .map_err(|error| JsError::new(&error.to_string()))
    }

    /// The code of the level, as its file writes it (`GREEN-OWL`): the home screen opens the
    /// level whose code the learner types, and never shows it.
    #[wasm_bindgen(js_name = levelCode)]
    #[must_use]
    pub fn level_code(&self) -> String {
        self.0.level_code().to_owned()
    }

    /// The locked lines of the starting code, from the first one to its end, as they are
    /// written, which the code of the learner always ends with; nothing for a level that locks
    /// nothing.
    #[wasm_bindgen(js_name = lockedCode)]
    #[must_use]
    pub fn locked_code(&self) -> Option<String> {
        self.0.locked_code().map(str::to_owned)
    }

    /// The words of the language that the level brings, as the column **New** of its goal
    /// writes them (`forward()`, `else if`, `+`), in the order of the file, each once: notions,
    /// as the type `Notion` writes them (see `word.rs`).
    #[wasm_bindgen(js_name = newWords, unchecked_return_type = "Notion[]")]
    #[must_use]
    pub fn new_words(&self) -> Vec<String> {
        self.0.new_words().iter().map(ToString::to_string).collect()
    }

    /// The commands of the screen that the level brings, by the names that the interface gives
    /// them (`move-line-up`), in the order of the file, each once: the core checks their form
    /// alone, and the interface knows them.
    #[wasm_bindgen(js_name = newCommands)]
    #[must_use]
    pub fn new_commands(&self) -> Vec<String> {
        self.0.new_commands().to_vec()
    }

    /// The elements of the map that the level shows first in the game, which its legend marks
    /// *New*, in the order of the file, each once.
    ///
    /// # Errors
    ///
    /// It throws when an element can't be made a JavaScript value, which none of them does.
    #[wasm_bindgen(js_name = newElements)]
    pub fn new_elements(&self) -> Result<Vec<Ts<MapElement>>, JsError> {
        self.0
            .new_elements()
            .iter()
            .map(|&element| Ok(Ts::from_rust(&MapElement::from(element))?))
            .collect()
    }

    /// The place of the manual that the level needs, which **Read the manual** opens, as the
    /// address of the manual writes it after `/manual/` (`loops#while`): the core checks its form
    /// alone, and the interface that it exists. Nothing for a level that opens the manual at its
    /// start.
    #[must_use]
    pub fn manual(&self) -> Option<String> {
        self.0.manual().map(str::to_owned)
    }

    /// How many maps the level has, from one to three, without building them: the home screen
    /// draws a square for each, under the stone of every level.
    #[wasm_bindgen(js_name = mapCount)]
    #[must_use]
    pub fn map_count(&self) -> usize {
        self.0.maps().len()
    }

    /// The maps of the level, from one to three, in the order of the file: each with its
    /// world as it starts, its goals to mark and the elements of its legend. They are built
    /// again at each call.
    ///
    /// # Errors
    ///
    /// It throws when a map can't be made a JavaScript object, which none of them does.
    pub fn maps(&self) -> Result<Vec<Ts<LevelMap>>, JsError> {
        self.0
            .maps()
            .iter()
            .map(|map| Ok(Ts::from_rust(&LevelMap::from(map))?))
            .collect()
    }

    /// Starts the program of `source` on the map of index `map`, from 0 in the order of
    /// [`Level::maps`]: a run paused before its first line, on its own copy of the world of
    /// the map, which stays as it starts.
    ///
    /// # Errors
    ///
    /// It throws when the checks before running refuse `source`, or when the level has no
    /// such map: the interface checks the program first, and starts nothing while it has an
    /// error.
    pub fn start(&self, map: usize, source: &str) -> Result<Run, JsError> {
        Ok(self.run(map, source)?)
    }
}

impl Level {
    /// The run [`Level::start`] gives, before its error crosses to JavaScript.
    ///
    /// # Errors
    ///
    /// [`StartError`], when the checks before running refuse `source` or the level has no
    /// map of index `map`.
    pub fn run(&self, map: usize, source: &str) -> Result<Run, StartError> {
        let maps = self.0.maps();
        let no_such_map = StartError::NoSuchMap {
            index: map,
            maps: maps.len(),
        };
        let map = maps.get(map).ok_or(no_such_map)?;
        Run::start(source, |program| run::Run::on_map(program, map))
    }
}

/// The sandbox, read from its file and checked once: an open map without goal. It stays in
/// the module, as a level.
#[wasm_bindgen]
#[derive(Debug)]
pub struct Sandbox(level::Sandbox);

#[wasm_bindgen]
impl Sandbox {
    /// Reads and checks the text of the file of the sandbox.
    ///
    /// # Errors
    ///
    /// It throws when the file isn't valid, with the sentence of the core, as for a level.
    #[wasm_bindgen(constructor)]
    pub fn new(toml: &str) -> Result<Self, JsError> {
        level::Sandbox::from_toml(toml)
            .map(Self)
            .map_err(|error| refused(&error))
    }

    /// Reads and checks a map written alone, as an example of the manual writes it: the fields
    /// of the `[map]` of the sandbox, without a version nor a starting code. The example runs on
    /// it as a program in the sandbox.
    ///
    /// # Errors
    ///
    /// It throws when the map isn't valid, with the sentence of the core, as for a level.
    #[wasm_bindgen(js_name = fromMap)]
    pub fn from_map(toml: &str) -> Result<Self, JsError> {
        level::Sandbox::from_map_toml(toml)
            .map(Self)
            .map_err(|error| refused(&error))
    }

    /// The code the learner starts with.
    #[wasm_bindgen(js_name = startingCode)]
    #[must_use]
    pub fn starting_code(&self) -> String {
        self.0.starting_code().to_owned()
    }

    /// Gives the sandbox its starting code in another language, as `Level.translate`.
    ///
    /// # Errors
    ///
    /// As `Level.translate`.
    pub fn translate(&mut self, starting_code: String) -> Result<(), JsError> {
        self.0
            .translate(starting_code)
            .map_err(|error| JsError::new(&error.to_string()))
    }

    /// The world of the sandbox as it starts. It is built again at each call.
    ///
    /// # Errors
    ///
    /// It throws when the world can't be made a JavaScript object, which it never does.
    pub fn world(&self) -> Result<Ts<World>, JsError> {
        Ok(Ts::from_rust(&World::from(self.0.world()))?)
    }

    /// The elements that the map of the sandbox shows, which its legend lists, in its order,
    /// each once.
    ///
    /// # Errors
    ///
    /// It throws when an element can't be made a JavaScript value, which none of them does.
    pub fn elements(&self) -> Result<Vec<Ts<MapElement>>, JsError> {
        self.0
            .elements()
            .into_iter()
            .map(|element| Ok(Ts::from_rust(&MapElement::from(element))?))
            .collect()
    }

    /// Starts the program of `source` in the sandbox: a run paused before its first line, on
    /// its own copy of the world, which stays as it starts.
    ///
    /// # Errors
    ///
    /// It throws when the checks before running refuse `source`, as for a level.
    pub fn start(&self, source: &str) -> Result<Run, JsError> {
        Ok(self.run(source)?)
    }
}

impl Sandbox {
    /// The run [`Sandbox::start`] gives, before its error crosses to JavaScript.
    ///
    /// # Errors
    ///
    /// [`StartError::ProgramRefused`], when the checks before running refuse `source`.
    pub fn run(&self, source: &str) -> Result<Run, StartError> {
        Run::start(source, |program| run::Run::in_sandbox(program, &self.0))
    }
}

/// A chapter: its stable name, and the stable names of its levels in their order.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
pub struct Chapter {
    /// Its stable name: the name of its messages.
    pub name: String,
    /// The stable names of its levels, in their order: the names of their files.
    pub levels: Vec<String>,
}

impl From<&level::Chapter> for Chapter {
    fn from(chapter: &level::Chapter) -> Self {
        Self {
            name: chapter.name().to_owned(),
            levels: chapter.levels().to_vec(),
        }
    }
}

/// Reads and checks the file of the chapters, `chapters.toml`: the chapters in their order,
/// each with its levels in their order, which give the levels their numbers.
///
/// # Errors
///
/// It throws when the file isn't valid, with the sentence of the core that says why, in
/// English, for the author of the levels (``the level `paint-a-square` is listed twice``).
#[wasm_bindgen]
pub fn chapters(toml: &str) -> Result<Vec<Ts<Chapter>>, JsError> {
    chapter_list(toml)
        .map_err(|error| refused(&error))?
        .iter()
        .map(|chapter| Ok(Ts::from_rust(chapter)?))
        .collect()
}

/// The chapters [`chapters`] gives, before they cross to JavaScript.
///
/// # Errors
///
/// As [`level::Chapters::from_toml`].
pub fn chapter_list(toml: &str) -> Result<Vec<Chapter>, level::LevelError> {
    let chapters = level::Chapters::from_toml(toml)?;
    Ok(chapters.chapters().iter().map(Chapter::from).collect())
}

/// The starting codes of a language other than English: each level that it translates, in the
/// order of its file, and the sandbox, if it translates it.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
pub struct StartingCodes {
    /// The levels translated, in the order of the file.
    pub levels: Vec<TranslatedLevel>,
    /// The starting code of the sandbox.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub sandbox: Option<String>,
}

/// The starting code of a level in a language.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
#[serde(rename_all = "camelCase")]
pub struct TranslatedLevel {
    /// The stable name of the level.
    pub name: String,
    /// Its starting code, its comments translated, for `Level.translate`.
    pub starting_code: String,
}

/// Reads and checks a file of the starting codes of a language,
/// `locales/<language>/starting-codes.toml`.
///
/// # Errors
///
/// It throws when the file isn't valid, with the sentence of the core that says why, as for the
/// chapters.
#[wasm_bindgen(js_name = startingCodes)]
pub fn starting_codes(toml: &str) -> Result<Ts<StartingCodes>, JsError> {
    let codes = starting_code_list(toml).map_err(|error| refused(&error))?;
    Ok(Ts::from_rust(&codes)?)
}

/// The starting codes [`starting_codes`] gives, before they cross to JavaScript.
///
/// # Errors
///
/// As [`level::StartingCodes::from_toml`].
pub fn starting_code_list(toml: &str) -> Result<StartingCodes, level::LevelError> {
    let codes = level::StartingCodes::from_toml(toml)?;
    Ok(StartingCodes {
        levels: codes
            .levels()
            .map(|(name, starting_code)| TranslatedLevel {
                name: name.to_owned(),
                starting_code: starting_code.to_owned(),
            })
            .collect(),
        sandbox: codes.sandbox().map(str::to_owned),
    })
}

/// The error thrown for a file the core refuses: its sentence, as the tests of the core
/// print it.
fn refused(error: &level::LevelError) -> JsError {
    JsError::new(&error.to_string())
}

/// A map of a level: the world as it starts, the goals to mark on it, and the elements that its
/// legend lists.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
pub struct LevelMap {
    /// The world as it starts.
    pub world: World,
    /// The goals the map marks.
    pub goals: Goals,
    /// The elements that the map shows, in the order of the legend, each once.
    pub elements: Vec<MapElement>,
}

/// An element of a map, as the legend lists it (see *Map* in `specs.md`), by the name that a
/// level file writes (`goal-item`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Tsify)]
#[serde(rename_all = "kebab-case")]
pub enum MapElement {
    /// A floor cell.
    Floor,
    /// A wall.
    Wall,
    /// The paint of a cell, wherever the robot paints.
    Paint,
    /// A cell to paint in a color.
    GoalPaint,
    /// An item, on a cell or carried by the robot.
    Item,
    /// A cell where an item should lie.
    GoalItem,
    /// The robot.
    Robot,
    /// The cell where the robot should stand.
    GoalStand,
    /// The flag of a goal not met, planted on its cell once a run has ended.
    GoalMissed,
}

impl From<level::MapElement> for MapElement {
    fn from(element: level::MapElement) -> Self {
        match element {
            level::MapElement::Floor => Self::Floor,
            level::MapElement::Wall => Self::Wall,
            level::MapElement::Paint => Self::Paint,
            level::MapElement::GoalPaint => Self::GoalPaint,
            level::MapElement::Item => Self::Item,
            level::MapElement::GoalItem => Self::GoalItem,
            level::MapElement::Robot => Self::Robot,
            level::MapElement::GoalStand => Self::GoalStand,
            level::MapElement::GoalMissed => Self::GoalMissed,
        }
    }
}

/// The goals of a map that have a cell, where the map marks them before the program runs.
/// The three others have none, and only the text of the goal says them: that no other cell is
/// painted, what the robot carries, and the last line printed.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
#[serde(rename_all = "camelCase")]
pub struct Goals {
    /// The cell where the robot should stand.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub robot_at: Option<Point>,
    /// The cells to paint, each once, in the order of the strokes of the file: the cells of
    /// `Goals::paint_cells` in the core, not its strokes.
    pub paints: Vec<PaintGoal>,
    /// The cells where an item should lie.
    pub items_at: Vec<Point>,
}

/// A cell to paint, drawn as the paint of a cell of the world (`Paint`), which it has the
/// shape of: the goals only look at its color.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Tsify)]
pub struct PaintGoal {
    /// The cell.
    pub at: Point,
    /// The color it should have.
    pub color: Color,
    /// The passages the strokes of the goals cross from the cell, clockwise from the north.
    pub passages: Vec<Direction>,
}

impl From<&level::LevelMap> for LevelMap {
    fn from(map: &level::LevelMap) -> Self {
        Self {
            world: map.world().into(),
            goals: map.goals().into(),
            elements: map.elements().into_iter().map(MapElement::from).collect(),
        }
    }
}

impl From<&level::Goals> for Goals {
    fn from(goals: &level::Goals) -> Self {
        let paints = goals.paint_cells().iter().map(|&(at, color)| PaintGoal {
            at: at.into(),
            color: color.into(),
            passages: passages(|direction| goals.passage(at, direction)),
        });
        Self {
            robot_at: goals.robot_at().map(Point::from),
            paints: paints.collect(),
            items_at: goals.items_at().iter().copied().map(Point::from).collect(),
        }
    }
}

#[cfg(test)]
mod tests {
    use stepwise_core::level;

    use super::MapElement::{
        self, Floor, GoalItem, GoalMissed, GoalPaint, GoalStand, Item, Paint, Robot, Wall,
    };
    use super::{
        Chapter, Goals, Level, LevelMap, PaintGoal, Sandbox, StartingCodes, TranslatedLevel,
        chapter_list, starting_code_list,
    };
    use crate::world::Direction::{self, East, North, South, West};
    use crate::world::{Color, Point};

    /// A level of two maps: a square to paint, then a corridor with an item to carry.
    const LEVEL: &str = r#"
version = 1
level_code = "GREEN-OWL"

starting_code = '''
# Paint a square
'''

[[maps]]
terrain = '''
...
...
'''
robot = { at = [0, 0], facing = "east" }

[maps.goals]
robot_at = [0, 0]
paints = [
    { color = "red", path = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]] },
    { color = "blue", path = [[2, 1]] },
]
nothing_else_painted = true

[[maps]]
terrain = '''
#....
'''
robot = { at = [1, 0], facing = "east" }
items = [[2, 0], [3, 0]]

[maps.goals]
items_at = [[4, 0], [3, 0]]
carrying = false
"#;

    const SANDBOX: &str = r#"
version = 1

starting_code = '''
# Try anything here.
'''

[map]
terrain = '''
.#
'''
robot = { at = [0, 0], facing = "north" }
"#;

    const fn at(x: u8, y: u8) -> Point {
        Point { x, y }
    }

    #[track_caller]
    fn maps(source: &str) -> Vec<LevelMap> {
        let level = level::Level::from_toml(source).expect("a valid level file");
        level.maps().iter().map(LevelMap::from).collect()
    }

    #[test]
    fn the_chapters_give_their_levels_in_their_order() {
        let chapters = chapter_list(
            "version = 1\n\n[[chapters]]\nname = 'paint'\nlevels = ['b', 'a']\n\n\
             [[chapters]]\nname = 'functions'\nlevels = ['c']\n",
        )
        .expect("a valid file of chapters");
        assert_eq!(
            chapters,
            [
                Chapter {
                    name: "paint".to_owned(),
                    levels: vec!["b".to_owned(), "a".to_owned()]
                },
                Chapter {
                    name: "functions".to_owned(),
                    levels: vec!["c".to_owned()]
                },
            ]
        );
    }

    #[test]
    fn a_file_of_chapters_that_is_not_valid_says_why() {
        let error = chapter_list("version = 1\nchapters = []\n").expect_err("no chapter");
        assert_eq!(error.to_string(), "the list has no chapter");
    }

    #[test]
    fn the_starting_codes_of_a_language_give_their_levels_in_their_order() {
        let codes = starting_code_list(
            "version = 1\n\n[[levels]]\nname = 'b'\nstarting_code = '# Va'\n\n\
             [[levels]]\nname = 'a'\nstarting_code = '# Tourne'\n",
        )
        .expect("a valid file of starting codes");
        assert_eq!(
            codes,
            StartingCodes {
                levels: vec![
                    TranslatedLevel {
                        name: "b".to_owned(),
                        starting_code: "# Va".to_owned()
                    },
                    TranslatedLevel {
                        name: "a".to_owned(),
                        starting_code: "# Tourne".to_owned()
                    },
                ],
                sandbox: None
            }
        );
    }

    #[test]
    fn a_file_of_starting_codes_that_is_not_valid_says_why() {
        let error = starting_code_list("version = 1\n[[levels]]\nname = 'A'\nstarting_code = ''\n")
            .expect_err("a name that is not a stable name");
        assert_eq!(
            error.to_string(),
            "`A` is not in kebab-case, as the name of a level is"
        );
    }

    #[test]
    fn a_level_and_the_sandbox_take_their_starting_code_translated() {
        let mut level = Level::new(LEVEL).expect("a valid level file");
        level
            .translate("# Peins un carré\n".to_owned())
            .expect("the same lines");
        assert_eq!(level.starting_code(), "# Peins un carré\n");
        let mut sandbox = Sandbox::new(SANDBOX).expect("a valid file of the sandbox");
        sandbox
            .translate("# Essaie tout ici.\n".to_owned())
            .expect("the same lines");
        assert_eq!(sandbox.starting_code(), "# Essaie tout ici.\n");
    }

    #[test]
    fn a_level_counts_its_maps() {
        let level = Level::new(LEVEL).expect("a valid level file");
        assert_eq!(level.map_count(), 2);
    }

    #[test]
    fn a_level_gives_its_starting_code_as_written() {
        let level = Level::new(LEVEL).expect("a valid level file");
        assert_eq!(level.starting_code(), "# Paint a square\n");
    }

    #[test]
    fn a_level_gives_its_code_as_written() {
        let level = Level::new(LEVEL).expect("a valid level file");
        assert_eq!(level.level_code(), "GREEN-OWL");
    }

    #[test]
    fn a_level_gives_its_locked_lines_as_written() {
        let level = Level::new(LEVEL).expect("a valid level file");
        assert_eq!(level.locked_code(), None);
        let locked = LEVEL.replace(
            "'''\n# Paint a square\n'''\n",
            "'''\n# Write square() above\nsquare()\n'''\nlocked_from_line = 2\n",
        );
        let level = Level::new(&locked).expect("a valid level file");
        assert_eq!(level.locked_code().as_deref(), Some("square()\n"));
    }

    #[test]
    fn a_level_gives_what_it_brings_as_written() {
        let level = Level::new(LEVEL).expect("a valid level file");
        assert_eq!(level.new_words(), [""; 0]);
        assert_eq!(level.new_commands(), [""; 0]);
        let bringing = LEVEL.replace(
            "'''\n# Paint a square\n'''\n",
            "'''\n# Paint a square\n'''\nnew_words = ['print()', 'else if', '%']\n\
             new_commands = ['move-line-up']\n",
        );
        let level = Level::new(&bringing).expect("a valid level file");
        assert_eq!(level.new_words(), ["print()", "else if", "%"]);
        assert_eq!(level.new_commands(), ["move-line-up"]);
    }

    #[test]
    fn a_level_gives_its_place_of_the_manual_as_written() {
        let level = Level::new(LEVEL).expect("a valid level file");
        assert_eq!(level.manual(), None);
        let placed = LEVEL.replace(
            "'''\n# Paint a square\n'''\n",
            "'''\n# Paint a square\n'''\nmanual = 'functions#parameters'\n",
        );
        let level = Level::new(&placed).expect("a valid level file");
        assert_eq!(level.manual().as_deref(), Some("functions#parameters"));
    }

    #[test]
    fn each_map_gives_its_own_world() {
        let maps = maps(LEVEL);
        assert_eq!(maps.len(), 2);
        let sizes: Vec<_> = maps
            .iter()
            .map(|map| (map.world.width, map.world.height, map.world.cells.len()))
            .collect();
        assert_eq!(sizes, [(3, 2, 6), (5, 1, 5)]);
        assert_eq!(maps[1].world.robot.position, at(1, 0));
    }

    #[test]
    fn the_cells_to_paint_are_marked_once_with_the_passages_of_their_strokes() {
        let red = |at, passages: &[Direction]| PaintGoal {
            at,
            color: Color::Red,
            passages: passages.to_vec(),
        };
        assert_eq!(
            maps(LEVEL)[0].goals,
            Goals {
                robot_at: Some(at(0, 0)),
                // The square closes on its first cell, given once with its two passages.
                paints: vec![
                    red(at(0, 0), &[East, South]),
                    red(at(1, 0), &[South, West]),
                    red(at(1, 1), &[North, West]),
                    red(at(0, 1), &[North, East]),
                    PaintGoal {
                        at: at(2, 1),
                        color: Color::Blue,
                        passages: Vec::new(),
                    },
                ],
                items_at: Vec::new(),
            }
        );
    }

    #[test]
    fn the_cells_of_the_items_are_marked_in_the_order_of_the_file() {
        assert_eq!(
            maps(LEVEL)[1].goals,
            Goals {
                robot_at: None,
                paints: Vec::new(),
                items_at: vec![at(4, 0), at(3, 0)],
            }
        );
    }

    #[test]
    fn each_map_gives_the_elements_of_its_legend_in_their_order() {
        let elements: Vec<_> = maps(LEVEL).into_iter().map(|map| map.elements).collect();
        assert_eq!(
            elements,
            [
                vec![Floor, Paint, GoalPaint, Robot, GoalStand, GoalMissed],
                vec![Floor, Wall, Item, GoalItem, Robot, GoalMissed],
            ]
        );
    }

    #[test]
    fn each_element_of_the_core_crosses_as_itself() {
        let crossed: Vec<_> = level::MapElement::ALL
            .into_iter()
            .map(MapElement::from)
            .collect();
        assert_eq!(
            crossed,
            [
                Floor, Wall, Paint, GoalPaint, Item, GoalItem, Robot, GoalStand, GoalMissed
            ]
        );
    }

    #[test]
    fn the_sandbox_gives_its_starting_code_as_written() {
        let sandbox = Sandbox::new(SANDBOX).expect("a valid sandbox file");
        assert_eq!(sandbox.starting_code(), "# Try anything here.\n");
    }

    #[test]
    fn a_map_alone_is_a_sandbox_that_starts_empty() {
        let (_, map) = SANDBOX.split_once("[map]\n").expect("a map in the sandbox");
        let example = Sandbox::from_map(map).expect("a valid map");
        assert_eq!(example.starting_code(), "");
        let run = example
            .run("forward()")
            .expect("a program the checks accept");
        assert_eq!(run.line(), Some(1));
    }
}
