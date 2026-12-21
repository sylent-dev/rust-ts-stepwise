//! The tests of the level files: what they hold, what they refuse, and the goals checked on a
//! world.

use super::{
    GoalNotMet, GoalsError, Level, LevelError, LevelErrorKind, MapElement, Sandbox, StrokeError,
    TranslationError,
};
use crate::color::Color;
use crate::interpreter::MAX_TEXT_LENGTH;
use crate::world::{BuildError, Cell, Direction, Point, World};

/// The level code of the levels of these tests.
const LEVEL_CODE: &str = "GREEN-OWL";

/// A level file with these maps, each the body of a `[[maps]]` table.
fn source(maps: &[&str]) -> String {
    let mut source = format!("version = 1\nlevel_code = \"{LEVEL_CODE}\"\nstarting_code = ''\n");
    for map in maps {
        source.push_str("\n[[maps]]\n");
        source.push_str(map);
    }
    source
}

/// The level of one map.
#[track_caller]
fn level(map: &str) -> Level {
    Level::from_toml(&source(&[map])).unwrap()
}

/// The error of a level of one map, which must be about that map.
#[track_caller]
fn map_error(map: &str) -> LevelErrorKind {
    let error = Level::from_toml(&source(&[map])).unwrap_err();
    assert_eq!(error.map, Some(1), "{error}");
    error.kind
}

/// The error of a stroke, of the map or of the goals of a level of one map.
#[track_caller]
fn stroke_error(map: &str) -> StrokeError {
    match map_error(map) {
        LevelErrorKind::Stroke(error) => error,
        other => panic!("an error of a stroke, not {other:?}"),
    }
}

/// The error of the goals of a level of one map.
#[track_caller]
fn goals_error(map: &str) -> GoalsError {
    match map_error(map) {
        LevelErrorKind::Goals(error) => error,
        other => panic!("an error of the goals, not {other:?}"),
    }
}

/// The error of a level file, which must be about the file as a whole.
#[track_caller]
fn file_error(source: &str) -> LevelErrorKind {
    let error = Level::from_toml(source).unwrap_err();
    assert_eq!(error.map, None, "{error}");
    error.kind
}

/// A map of 4 × 2 floor cells, the robot at the top left facing east, the goal to stand at
/// the top right: the rest of a map, written after it, must not open another table.
const SMALL: &str = r#"
terrain = '''
....
....
'''
robot = { at = [0, 0], facing = "east" }
"#;

/// The goal of [`SMALL`].
const STAND_TOP_RIGHT: &str = "\n[maps.goals]\nrobot_at = [3, 0]\n";

/// [`SMALL`] with `extra` lines and the goal to stand at the top right.
fn small(extra: &str) -> String {
    format!("{SMALL}{extra}{STAND_TOP_RIGHT}")
}

/// [`SMALL`] with these goals.
fn small_with_goals(goals: &str) -> String {
    format!("{SMALL}\n[maps.goals]\n{goals}")
}

fn the_world(level: &Level) -> &World {
    level.maps()[0].world()
}

mod reading {
    use super::*;

    const EXAMPLE: &str = r#"
version = 1
level_code = "GREEN-OWL"

starting_code = '''
# Paint a square of side 3
repeat 4:
    forward()
'''

[[maps]]
# Map 1: a blue stroke to paint over.
terrain = '''
#######
#.....#
#.....#
#.....#
#######
'''
robot = { at = [1, 1], facing = "east" }
items = [[5, 3]]
paints = [
    { color = "blue", path = [[1, 3], [2, 3]] },
]

[maps.goals]
robot_at = [5, 3]
paints = [
    { color = "red", path = [[1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [1, 2], [1, 1]] },
]
nothing_else_painted = true
items_at = [[1, 2]]
carrying = false
"#;

    #[test]
    fn the_level_code_is_kept_as_written() {
        let level = Level::from_toml(EXAMPLE).unwrap();
        assert_eq!(level.level_code(), "GREEN-OWL");
    }

    #[test]
    fn the_starting_code_is_kept_as_written() {
        let level = Level::from_toml(EXAMPLE).unwrap();
        assert_eq!(
            level.starting_code(),
            "# Paint a square of side 3\nrepeat 4:\n    forward()\n"
        );
    }

    #[test]
    fn the_terrain_gives_the_walls_and_the_floor() {
        let level = Level::from_toml(EXAMPLE).unwrap();
        let map = the_world(&level).map();
        assert_eq!((map.width(), map.height()), (7, 5));
        assert_eq!(map.cell(Point::new(0, 0)), Some(Cell::Wall));
        assert_eq!(map.cell(Point::new(6, 2)), Some(Cell::Wall));
        assert!(map.is_floor(Point::new(1, 1)));
        assert!(map.is_floor(Point::new(5, 3)));
    }

    #[test]
    fn the_robot_items_and_paints_are_placed() {
        let level = Level::from_toml(EXAMPLE).unwrap();
        let world = the_world(&level);
        let robot = world.robot();
        assert_eq!(robot.position(), Point::new(1, 1));
        assert_eq!(robot.direction(), Direction::East);
        assert!(!robot.is_carrying());
        let map = world.map();
        assert!(map.has_item(Point::new(5, 3)));
        assert_eq!(map.paint(Point::new(1, 3)), Some(Color::Blue));
        assert_eq!(map.paint(Point::new(2, 3)), Some(Color::Blue));
        assert!(map.passage(Point::new(1, 3), Direction::East));
        assert_eq!(map.paint(Point::new(3, 3)), None);
    }

    #[test]
    fn the_goals_are_read() {
        let level = Level::from_toml(EXAMPLE).unwrap();
        let goals = level.maps()[0].goals();
        assert_eq!(goals.robot_at(), Some(Point::new(5, 3)));
        // The square closes on its first cell: nine cells in its path, eight to paint.
        assert_eq!(goals.paint_cells().len(), 8);
        assert_eq!(goals.paint_cells()[0], (Point::new(1, 1), Color::Red));
        assert!(goals.passage(Point::new(1, 1), Direction::South));
        assert_eq!(goals.items_at(), [Point::new(1, 2)]);
    }

    #[test]
    fn the_optional_fields_have_their_defaults() {
        let level = level(&small(""));
        let world = the_world(&level);
        assert!(!world.robot().is_carrying());
        assert!(world.map().points().all(|at| !world.map().has_item(at)));
        assert!(
            world
                .map()
                .points()
                .all(|at| world.map().paint(at).is_none())
        );
        let goals = level.maps()[0].goals();
        assert_eq!(goals.paint_cells(), []);
        assert_eq!(goals.items_at(), []);
    }

    #[test]
    fn the_robot_may_start_carrying() {
        let level = level(
            &small_with_goals("carrying = false")
                .replace(r#"facing = "east""#, r#"facing = "west", carrying = true"#),
        );
        let robot = the_world(&level).robot();
        assert!(robot.is_carrying());
        assert_eq!(robot.direction(), Direction::West);
    }

    #[test]
    fn the_maps_are_variants_of_their_own_size_and_content() {
        let second = r#"
terrain = '''
......
'''
robot = { at = [0, 0], facing = "east" }
items = [[2, 0], [4, 0]]

[maps.goals]
items_at = [[5, 0], [3, 0]]
"#;
        let level = Level::from_toml(&source(&[&small(""), second])).unwrap();
        assert_eq!(level.maps().len(), 2);
        let map = level.maps()[1].world().map();
        assert_eq!((map.width(), map.height()), (6, 1));
        assert_eq!(
            level.maps()[1].goals().items_at(),
            [Point::new(5, 0), Point::new(3, 0)]
        );
    }

    #[test]
    fn a_stroke_painted_over_keeps_its_passages() {
        let level = level(&small(
            r#"paints = [
    { color = "red", path = [[0, 1], [1, 1], [2, 1]] },
    { color = "blue", path = [[2, 1], [3, 1]] },
]
"#,
        ));
        let map = the_world(&level).map();
        assert_eq!(map.paint(Point::new(1, 1)), Some(Color::Red));
        assert_eq!(map.paint(Point::new(2, 1)), Some(Color::Blue));
        assert!(map.passage(Point::new(1, 1), Direction::East));
        assert!(map.passage(Point::new(2, 1), Direction::East));
    }

    #[test]
    fn a_path_of_one_cell_paints_that_cell() {
        let level = level(&small(
            "paints = [{ color = \"yellow\", path = [[1, 0]] }]\n",
        ));
        let map = the_world(&level).map();
        assert_eq!(map.paint(Point::new(1, 0)), Some(Color::Yellow));
        assert!(!map.passage(Point::new(1, 0), Direction::East));
        assert!(!map.passage(Point::new(1, 0), Direction::West));
    }

    #[test]
    fn a_path_may_close_on_itself() {
        let level = level(&small_with_goals(
            "paints = [{ color = \"red\", path = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]] }]",
        ));
        let goals = level.maps()[0].goals();
        assert_eq!(goals.paint_cells().len(), 4);
        // The passage that closes the square, from its last cell back to the first.
        assert!(goals.passage(Point::new(0, 1), Direction::North));
    }

    #[test]
    fn the_cells_to_paint_are_given_once_in_the_order_of_the_strokes() {
        // The first stroke closes on its first cell, and the second comes back on two of them.
        let level = level(&small_with_goals(
            r#"paints = [
    { color = "red", path = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]] },
    { color = "red", path = [[2, 0], [1, 0], [1, 1], [2, 1]] },
    { color = "blue", path = [[3, 1]] },
]"#,
        ));
        let red = |x, y| (Point::new(x, y), Color::Red);
        assert_eq!(
            level.maps()[0].goals().paint_cells(),
            [
                red(0, 0),
                red(1, 0),
                red(1, 1),
                red(0, 1),
                red(2, 0),
                red(2, 1),
                (Point::new(3, 1), Color::Blue),
            ]
        );
    }

    #[test]
    fn the_passages_of_the_goals_are_those_their_strokes_cross() {
        let level = level(&small_with_goals(
            r#"paints = [
    { color = "red", path = [[0, 0], [1, 0], [1, 1]] },
    { color = "blue", path = [[2, 1], [3, 1]] },
    { color = "blue", path = [[3, 0]] },
]"#,
        ));
        let goals = level.maps()[0].goals();
        let passages = |x, y| {
            Direction::ALL
                .into_iter()
                .filter(|&direction| goals.passage(Point::new(x, y), direction))
                .collect::<Vec<_>>()
        };
        // A passage is crossed from both of its cells, whatever the way of the stroke.
        assert_eq!(passages(0, 0), [Direction::East]);
        assert_eq!(passages(1, 0), [Direction::South, Direction::West]);
        assert_eq!(passages(1, 1), [Direction::North]);
        assert_eq!(passages(2, 1), [Direction::East]);
        assert_eq!(passages(3, 1), [Direction::West]);
        // Two strokes next to each other don't join: [1, 1] and [2, 1], [3, 0] and [3, 1].
        assert_eq!(passages(3, 0), []);
        // A cell that no stroke paints, and the cells past the edges of the map.
        assert_eq!(passages(0, 1), []);
        assert!(!goals.passage(Point::new(0, 0), Direction::North));
        assert!(!goals.passage(Point::new(0, 0), Direction::West));
    }

    #[test]
    fn the_passages_of_the_goals_are_those_of_the_same_strokes_painted() {
        // A square that closes, and a stroke that comes back on two of its cells.
        let strokes = r#"paints = [
    { color = "red", path = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]] },
    { color = "red", path = [[2, 0], [1, 0], [1, 1], [2, 1], [3, 1]] },
]"#;
        // The same strokes at the start and in the goals; `robot_at` keeps the goals from
        // being all met before the program runs.
        let level = level(&format!(
            "{SMALL}{strokes}\n\n[maps.goals]\nrobot_at = [3, 0]\n{strokes}\n"
        ));
        let map = the_world(&level).map();
        let goals = level.maps()[0].goals();
        for at in map.points() {
            for direction in Direction::ALL {
                assert_eq!(
                    goals.passage(at, direction),
                    map.passage(at, direction),
                    "{at:?} {direction:?}"
                );
            }
        }
    }
}

mod level_code {
    use super::*;

    /// A level of one map whose level code is `code`, as written in its file.
    fn with_level_code(code: &str) -> Result<Level, LevelError> {
        Level::from_toml(&source(&[&small("")]).replace(LEVEL_CODE, code))
    }

    #[test]
    fn a_level_code_is_two_words_of_three_to_six_capital_letters() {
        for code in ["OWL-CAT", "GREEN-OWL", "SLEEPY-TURTLE", "ABCDEF-ABC"] {
            assert_eq!(
                with_level_code(code).map(|level| level.level_code().to_owned()),
                Ok(code.to_owned())
            );
        }
    }

    #[test]
    fn a_level_code_of_another_shape_is_refused_as_written() {
        for code in [
            "",
            "GREEN",
            "GREENOWL",
            "GREEN OWL",
            "GREEN_OWL",
            "GREEN-OWL-CAT",
            "GREEN--OWL",
            "-OWL",
            "GREEN-",
            "green-owl",
            "Green-Owl",
            "GO-OWL",
            "GREEN-OX",
            "GREENER-OWL",
            "GREEN-0WL",
            "ÉTÉ-OWL",
            " GREEN-OWL",
        ] {
            let error = with_level_code(code).unwrap_err();
            assert_eq!(error.map, None, "{error}");
            assert_eq!(
                error.kind,
                LevelErrorKind::LevelCodeShape(code.to_owned()),
                "{code:?}"
            );
        }
    }

    #[test]
    fn a_level_without_a_level_code_is_refused() {
        let source = source(&[&small("")]).replace(&format!("level_code = \"{LEVEL_CODE}\"\n"), "");
        let LevelErrorKind::Syntax(message) = file_error(&source) else {
            panic!("a syntax error");
        };
        assert!(message.contains("missing field `level_code`"), "{message}");
    }

    #[test]
    fn the_error_says_what_a_level_code_is() {
        assert_eq!(
            with_level_code("green owl").unwrap_err().to_string(),
            "`green owl` is not a level code: two words of 3 to 6 capital letters from A to Z, \
             joined by a hyphen, as `GREEN-OWL`"
        );
    }

    #[test]
    fn the_sandbox_has_no_level_code() {
        let source = format!(
            "version = 1\nlevel_code = \"{LEVEL_CODE}\"\nstarting_code = ''\n\n[map]\n{SMALL}"
        );
        let LevelErrorKind::Syntax(message) = Sandbox::from_toml(&source).unwrap_err().kind else {
            panic!("a syntax error");
        };
        assert!(message.contains("unknown field `level_code`"), "{message}");
    }
}

mod locked_lines {
    use super::*;

    /// A level of one map whose starting code is `code`, locked from the line `line`.
    fn locked(code: &str, line: u32) -> Result<Level, LevelError> {
        let source = source(&[&small("")]).replace(
            "starting_code = ''\n",
            &format!("starting_code = '''\n{code}'''\nlocked_from_line = {line}\n"),
        );
        Level::from_toml(&source)
    }

    const CALLS: &str = "# Write the function square() above these lines\nsquare()\nrepeat 6:\n    forward()\nsquare()\n";

    #[test]
    fn the_lines_are_locked_from_their_line_to_the_end_of_the_code() {
        let level = locked(CALLS, 2).unwrap();
        assert_eq!(
            level.locked_code(),
            Some("square()\nrepeat 6:\n    forward()\nsquare()\n")
        );
        assert_eq!(level.starting_code(), CALLS);
    }

    #[test]
    fn a_translation_changes_the_starting_code_and_keeps_the_locked_lines() {
        let mut level = locked(CALLS, 2).unwrap();
        let translated = CALLS.replace("Write the function", "Écris la fonction");
        assert_eq!(level.translate(translated.clone()), Ok(()));
        assert_eq!(level.starting_code(), translated);
        assert_eq!(
            level.locked_code(),
            Some("square()\nrepeat 6:\n    forward()\nsquare()\n")
        );
    }

    #[test]
    fn a_translation_refused_leaves_the_starting_code_as_it_was() {
        let mut level = locked(CALLS, 2).unwrap();
        assert_eq!(
            level.translate(CALLS.replace("repeat 6", "repeat 7")),
            Err(TranslationError::Line(3))
        );
        assert_eq!(level.starting_code(), CALLS);
    }

    #[test]
    fn the_whole_code_or_its_last_line_may_be_locked() {
        assert_eq!(locked(CALLS, 1).unwrap().locked_code(), Some(CALLS));
        assert_eq!(locked(CALLS, 5).unwrap().locked_code(), Some("square()\n"));
    }

    #[test]
    fn a_level_locks_nothing_by_default() {
        assert_eq!(level(&small("")).locked_code(), None);
    }

    #[test]
    fn a_line_outside_the_code_or_without_code_is_refused() {
        // Line 0, the empty line after the last line break, a line past it, a blank line.
        for (code, line) in [
            (CALLS, 0),
            (CALLS, 6),
            (CALLS, 7),
            ("forward()\n\n    \nforward()\n", 2),
            ("forward()\n\n    \nforward()\n", 3),
        ] {
            let error = locked(code, line).unwrap_err();
            assert_eq!(error.map, None, "{error}");
            assert_eq!(error.kind, LevelErrorKind::LockedLine(line), "line {line}");
        }
    }

    #[test]
    fn a_line_refused_says_which() {
        assert_eq!(
            locked(CALLS, 6).unwrap_err().to_string(),
            "the lines are locked from line 6, while the starting code has no line 6 that holds \
             code"
        );
    }

    #[test]
    fn the_sandbox_locks_nothing() {
        let source =
            "version = 1\nstarting_code = ''\nlocked_from_line = 1\n\n[map]\n".to_owned() + SMALL;
        let LevelErrorKind::Syntax(message) = Sandbox::from_toml(&source).unwrap_err().kind else {
            panic!("a syntax error");
        };
        assert!(message.contains("unknown field"), "{message}");
    }
}

mod brought {
    use super::*;
    use crate::builtin::Builtin;
    use crate::lexer::Keyword;
    use crate::notion::{Notion, Sign};

    /// A level of one map that brings `fields`, lines of the file before its maps.
    fn bringing(fields: &str) -> Result<Level, LevelError> {
        let source = source(&[&small("")]).replace(
            "starting_code = ''\n",
            &format!("starting_code = ''\n{fields}\n"),
        );
        Level::from_toml(&source)
    }

    /// The error of a level of one map that brings `fields`, about the file as a whole.
    #[track_caller]
    fn brought_error(fields: &str) -> LevelErrorKind {
        let error = bringing(fields).unwrap_err();
        assert_eq!(error.map, None, "{error}");
        error.kind
    }

    #[test]
    fn the_words_and_the_commands_are_read_in_their_order() {
        let level = bringing(
            "new_words = ['#', 'forward()', 'else if', '==', 'parameters']\n\
             new_commands = ['run', 'move-line-up']",
        )
        .unwrap();
        assert_eq!(
            level.new_words(),
            [
                Notion::Comment,
                Notion::Builtin(Builtin::Forward),
                Notion::ElseIf,
                Notion::Sign(Sign::EqualEqual),
                Notion::Parameters,
            ]
        );
        assert_eq!(level.new_commands(), ["run", "move-line-up"]);
    }

    #[test]
    fn the_elements_are_read_in_their_order() {
        let level = bringing("new_elements = ['goal-stand', 'floor', 'goal-missed']").unwrap();
        assert_eq!(
            level.new_elements(),
            [
                MapElement::GoalStand,
                MapElement::Floor,
                MapElement::GoalMissed
            ]
        );
    }

    #[test]
    fn a_level_brings_nothing_by_default() {
        let level = level(&small(""));
        assert_eq!(level.new_words(), []);
        assert_eq!(level.new_commands(), [""; 0]);
        assert_eq!(level.new_elements(), []);
    }

    #[test]
    fn an_element_that_is_none_is_refused_as_written() {
        for name in ["goal_item", "Wall", "slot", ""] {
            assert_eq!(
                brought_error(&format!("new_elements = ['floor', '{name}']")),
                LevelErrorKind::UnknownElement(name.to_owned())
            );
        }
    }

    #[test]
    fn a_word_that_is_no_notion_is_refused_as_written() {
        for word in ["foward()", "forward", "elif", "Run"] {
            assert_eq!(
                brought_error(&format!("new_words = ['while', '{word}']")),
                LevelErrorKind::UnknownWord(word.to_owned())
            );
        }
    }

    #[test]
    fn a_command_not_in_kebab_case_is_refused_as_written() {
        for name in ["Run", "move_line_up", "", "move line up"] {
            assert_eq!(
                brought_error(&format!("new_commands = ['run', '{name}']")),
                LevelErrorKind::CommandName(name.to_owned())
            );
        }
    }

    #[test]
    fn nothing_is_brought_twice_by_a_level() {
        assert_eq!(
            brought_error("new_words = ['while', 'if', 'while']"),
            LevelErrorKind::BroughtTwice("while".to_owned())
        );
        assert_eq!(
            brought_error("new_commands = ['step', 'step']"),
            LevelErrorKind::BroughtTwice("step".to_owned())
        );
        assert_eq!(
            brought_error("new_elements = ['wall', 'floor', 'wall']"),
            LevelErrorKind::BroughtTwice("wall".to_owned())
        );
        // A word and a command of the same name are two things.
        let level = bringing("new_words = ['if']\nnew_commands = ['if']").unwrap();
        assert_eq!(level.new_words(), [Notion::Keyword(Keyword::If)]);
    }

    #[test]
    fn the_errors_say_what_is_brought() {
        let sentence = |fields| bringing(fields).unwrap_err().to_string();
        assert_eq!(
            sentence("new_words = ['forward']"),
            "`forward` is not a word that a level brings: a keyword, a built-in function with its \
             parentheses, a color, a sign, `#`, `else if` or `parameters`"
        );
        assert_eq!(
            sentence("new_commands = ['Run']"),
            "`Run` is not in kebab-case, as the name of a command of the screen is"
        );
        assert_eq!(
            sentence("new_words = ['+', '+']"),
            "the level brings `+` twice"
        );
        assert_eq!(
            sentence("new_elements = ['slot']"),
            "`slot` is not an element of a map, expected one of: floor, wall, paint, goal-paint, \
             item, goal-item, robot, goal-stand, goal-missed"
        );
    }

    #[test]
    fn the_sandbox_brings_nothing() {
        for field in [
            "new_words = ['if']",
            "new_commands = ['run']",
            "new_elements = ['floor']",
            "manual = 'loops'",
        ] {
            let source = format!("version = 1\nstarting_code = ''\n{field}\n\n[map]\n{SMALL}");
            let LevelErrorKind::Syntax(message) = Sandbox::from_toml(&source).unwrap_err().kind
            else {
                panic!("a syntax error");
            };
            assert!(message.contains("unknown field"), "{message}");
        }
    }
}

mod manual {
    use super::*;

    /// A level of one map whose place of the manual is written `place`.
    fn opening(place: &str) -> Result<Level, LevelError> {
        let source = source(&[&small("")]).replace(
            "starting_code = ''\n",
            &format!("starting_code = ''\nmanual = '{place}'\n"),
        );
        Level::from_toml(&source)
    }

    #[test]
    fn the_place_of_the_manual_is_read_as_written() {
        for place in [
            "loops",
            "loops#while",
            "commands#turn_left",
            "conventions#names-in-snake_case",
            "your-first-program#from-top-to-bottom",
        ] {
            assert_eq!(opening(place).unwrap().manual(), Some(place));
        }
    }

    #[test]
    fn a_level_opens_the_manual_at_its_start_by_default() {
        assert_eq!(level(&small("")).manual(), None);
    }

    #[test]
    fn a_place_out_of_the_form_of_an_address_of_the_manual_is_refused_as_written() {
        for place in [
            "",
            "Loops",
            "loops#",
            "#while",
            "loops#While",
            "loops#while#again",
            "/manual/loops",
            "loops/while",
            "the_map",
            "loops #while",
        ] {
            let error = opening(place).unwrap_err();
            assert_eq!(error.map, None, "{error}");
            assert_eq!(error.kind, LevelErrorKind::ManualPlace(place.to_owned()));
        }
    }

    #[test]
    fn the_error_says_what_a_place_of_the_manual_is() {
        assert_eq!(
            opening("Loops").unwrap_err().to_string(),
            "`Loops` is not a place of the manual: the name of a section in kebab-case, then `#` \
             and an anchor for a part or an entry of it (`loops#while`)"
        );
    }
}

mod elements {
    use super::*;
    use MapElement::{Floor, GoalItem, GoalMissed, GoalPaint, GoalStand, Item, Paint, Robot, Wall};

    /// The elements of the one map of a level whose map is `map`.
    #[track_caller]
    fn elements(map: &str) -> Vec<MapElement> {
        level(map).maps()[0].elements()
    }

    #[test]
    fn each_element_has_a_name_that_names_it() {
        for element in MapElement::ALL {
            assert_eq!(MapElement::from_word(element.as_str()), Some(element));
        }
        assert_eq!(MapElement::from_word("goal_item"), None);
    }

    #[test]
    fn the_elements_are_in_the_order_of_the_legend() {
        let mut sorted = MapElement::ALL;
        sorted.sort();
        assert_eq!(sorted, MapElement::ALL);
    }

    #[test]
    fn a_map_of_floor_shows_the_floor_the_robot_and_its_goals() {
        assert_eq!(elements(&small("")), [Floor, Robot, GoalStand, GoalMissed]);
    }

    #[test]
    fn a_wall_shows() {
        let walled = small("").replace("....\n....", "....\n.##.");
        assert_eq!(
            elements(&walled),
            [Floor, Wall, Robot, GoalStand, GoalMissed]
        );
    }

    #[test]
    fn a_map_with_every_element_lists_them_in_their_order() {
        let map = format!(
            "{}items = [[1, 1]]\npaints = [{{ color = 'red', path = [[0, 1]] }}]\n\
             [maps.goals]\nrobot_at = [3, 0]\nitems_at = [[2, 0]]\n\
             paints = [{{ color = 'blue', path = [[2, 1]] }}]\n",
            SMALL.replace("....\n....", "....\n...#")
        );
        assert_eq!(elements(&map), MapElement::ALL);
    }

    #[test]
    fn the_paint_shows_where_the_robot_paints_before_any_lies_on_the_map() {
        let to_paint = small_with_goals("paints = [{ color = 'red', path = [[1, 0], [2, 0]] }]");
        assert_eq!(
            elements(&to_paint),
            [Floor, Paint, GoalPaint, Robot, GoalMissed]
        );
    }

    #[test]
    fn the_paint_on_the_map_shows_without_a_goal_to_paint() {
        let painted = small("paints = [{ color = 'yellow', path = [[0, 1], [1, 1]] }]");
        assert_eq!(
            elements(&painted),
            [Floor, Paint, Robot, GoalStand, GoalMissed]
        );
    }

    #[test]
    fn the_items_and_their_slots_show() {
        let carry = format!("{SMALL}items = [[1, 0]]\n[maps.goals]\nitems_at = [[3, 1]]\n");
        assert_eq!(elements(&carry), [Floor, Item, GoalItem, Robot, GoalMissed]);
    }

    #[test]
    fn an_item_carried_by_the_robot_shows() {
        let carried = SMALL.replace("facing = \"east\"", "facing = \"east\", carrying = true");
        assert_eq!(
            elements(&format!("{carried}{STAND_TOP_RIGHT}")),
            [Floor, Item, Robot, GoalStand, GoalMissed]
        );
    }

    #[test]
    fn a_goal_without_a_cell_plants_no_flag() {
        let carry = format!("{SMALL}items = [[1, 0]]\n[maps.goals]\ncarrying = true\n");
        assert_eq!(elements(&carry), [Floor, Item, Robot]);
        assert_eq!(
            elements(&small_with_goals("last_printed = 'done'")),
            [Floor, Robot]
        );
    }

    #[test]
    fn the_cells_painted_in_excess_plant_their_flags() {
        let painted = format!(
            "{SMALL}paints = [{{ color = 'red', path = [[0, 1]] }}]\n\
             [maps.goals]\nnothing_else_painted = true\n"
        );
        assert_eq!(elements(&painted), [Floor, Paint, Robot, GoalMissed]);
    }
}

mod refused {
    use super::*;

    #[test]
    fn another_version_is_refused_for_its_version() {
        let source = source(&[&small("")]).replace("version = 1", "version = 2");
        assert_eq!(file_error(&source), LevelErrorKind::Version(2));
        let with_new_field = format!("{source}\nnew_field = true\n");
        assert_eq!(file_error(&with_new_field), LevelErrorKind::Version(2));
    }

    #[test]
    fn a_file_without_version_is_refused() {
        let source = source(&[&small("")]).replace("version = 1\n", "");
        let LevelErrorKind::Syntax(message) = file_error(&source) else {
            panic!("a syntax error");
        };
        assert!(message.contains("version"), "{message}");
    }

    #[test]
    fn invalid_toml_is_a_syntax_error() {
        assert!(matches!(
            file_error("version = 1\nstarting_code = '"),
            LevelErrorKind::Syntax(_)
        ));
    }

    #[test]
    fn an_unknown_field_is_refused() {
        for (wrong, right, field) in [
            ("robot_at =", "robot_on =", "robot_on"),
            ("robot = { at", "robot = { position", "position"),
            ("terrain =", "ground =", "ground"),
        ] {
            let source = source(&[&small("")]).replace(wrong, right);
            let LevelErrorKind::Syntax(message) = file_error(&source) else {
                panic!("a syntax error for {field}");
            };
            assert!(message.contains("unknown field"), "{message}");
            assert!(message.contains(field), "{message}");
        }
    }

    #[test]
    fn an_unknown_color_or_direction_is_refused() {
        let paint = small("paints = [{ color = \"green\", path = [[0, 1]] }]\n");
        let LevelErrorKind::Syntax(message) = file_error(&source(&[&paint])) else {
            panic!("a syntax error");
        };
        assert!(
            message.contains("unknown color `green`, expected one of: red, yellow, blue"),
            "{message}"
        );
        let facing = small("").replace("\"east\"", "\"up\"");
        assert!(matches!(
            file_error(&source(&[&facing])),
            LevelErrorKind::Syntax(_)
        ));
    }

    #[test]
    fn a_coordinate_out_of_range_is_refused() {
        let below_zero = small("").replace("at = [0, 0]", "at = [-1, 0]");
        assert!(matches!(
            file_error(&source(&[&below_zero])),
            LevelErrorKind::Syntax(_)
        ));
    }

    #[test]
    fn a_level_has_one_to_three_maps() {
        assert_eq!(file_error(&source(&[])), LevelErrorKind::MapCount(0));
        let one = small("");
        assert_eq!(
            file_error(&source(&[&one, &one, &one, &one])),
            LevelErrorKind::MapCount(4)
        );
        assert!(Level::from_toml(&source(&[&one, &one, &one])).is_ok());
    }

    #[test]
    fn the_errors_of_a_map_give_its_number() {
        let wrong = small("").replace("....\n'''", "...\n'''");
        let error = Level::from_toml(&source(&[&small(""), &wrong])).unwrap_err();
        assert_eq!(error.map, Some(2));
        assert_eq!(
            error.to_string(),
            "map 2: row y = 1 of the terrain has 3 cells, while row y = 0 has 4"
        );
    }

    #[test]
    fn the_terrain_fits_in_the_size_of_a_map() {
        let wide = small("").replace(
            "....\n....",
            &format!("{}\n{}", ".".repeat(17), ".".repeat(17)),
        );
        assert_eq!(
            map_error(&wide),
            LevelErrorKind::Map(BuildError::Size {
                width: 17,
                height: 2
            })
        );
        let empty = small("").replace("....\n....\n", "");
        assert_eq!(
            map_error(&empty),
            LevelErrorKind::Map(BuildError::Size {
                width: 0,
                height: 0
            })
        );
    }

    #[test]
    fn the_terrain_has_rows_of_the_same_length_and_known_characters() {
        let short = small("").replace("....\n'''", "..\n'''");
        assert_eq!(
            map_error(&short),
            LevelErrorKind::RowLength {
                y: 1,
                length: 2,
                expected: 4
            }
        );
        let unknown = small("").replace("....\n'''", "..o.\n'''");
        assert_eq!(
            map_error(&unknown),
            LevelErrorKind::UnknownCharacter {
                at: Point::new(2, 1),
                character: 'o'
            }
        );
        let trailing_line = small("").replace("....\n'''", "....\n\n'''");
        assert!(matches!(
            map_error(&trailing_line),
            LevelErrorKind::RowLength {
                y: 2,
                length: 0,
                ..
            }
        ));
    }

    #[test]
    fn nothing_is_placed_on_a_wall_or_outside_the_map() {
        let walled = |extra: &str| small(extra).replace("....\n'''", "#...\n'''");
        assert_eq!(
            map_error(&walled("items = [[0, 1]]\n")),
            LevelErrorKind::Map(BuildError::OnWall(Point::new(0, 1)))
        );
        assert_eq!(
            map_error(&walled("paints = [{ color = \"red\", path = [[0, 1]] }]\n")),
            LevelErrorKind::Map(BuildError::OnWall(Point::new(0, 1)))
        );
        assert_eq!(
            map_error(&small("items = [[4, 0]]\n")),
            LevelErrorKind::Map(BuildError::OutsideMap(Point::new(4, 0)))
        );
        let robot = small("").replace("at = [0, 0]", "at = [0, 2]");
        assert_eq!(
            map_error(&robot),
            LevelErrorKind::Map(BuildError::OutsideMap(Point::new(0, 2)))
        );
        let robot_on_wall = small("").replace("....\n....", "#...\n....");
        assert_eq!(
            map_error(&robot_on_wall),
            LevelErrorKind::Map(BuildError::OnWall(Point::new(0, 0)))
        );
    }

    #[test]
    fn two_items_on_one_cell_are_refused() {
        assert_eq!(
            map_error(&small("items = [[1, 1], [1, 1]]\n")),
            LevelErrorKind::DuplicateItem(Point::new(1, 1))
        );
    }

    #[test]
    fn a_path_is_made_of_cells_next_to_each_other() {
        assert_eq!(
            stroke_error(&small(
                "paints = [{ color = \"red\", path = [[0, 1], [2, 1]] }]\n"
            )),
            StrokeError::NotNeighbors(Point::new(0, 1), Point::new(2, 1))
        );
        assert_eq!(
            stroke_error(&small(
                "paints = [{ color = \"red\", path = [[0, 1], [1, 0]] }]\n"
            )),
            StrokeError::NotNeighbors(Point::new(0, 1), Point::new(1, 0))
        );
        assert_eq!(
            stroke_error(&small("paints = [{ color = \"red\", path = [] }]\n")),
            StrokeError::EmptyPath
        );
    }
}

mod goals_refused {
    use super::*;

    #[test]
    fn a_map_of_a_level_has_a_goal() {
        // Without the table of the goals, or with an empty one.
        assert_eq!(goals_error(SMALL), GoalsError::NoGoal);
        assert_eq!(goals_error(&small_with_goals("")), GoalsError::NoGoal);
        assert_eq!(
            goals_error(&small_with_goals(
                "nothing_else_painted = false\npaints = []"
            )),
            GoalsError::NoGoal
        );
    }

    #[test]
    fn goals_all_met_at_the_start_are_refused() {
        for goals in [
            "robot_at = [0, 0]",
            "carrying = false",
            "nothing_else_painted = true",
        ] {
            assert_eq!(
                goals_error(&small_with_goals(goals)),
                GoalsError::MetAtStart,
                "{goals}"
            );
        }
        let painted = format!(
            "{SMALL}paints = [{{ color = \"red\", path = [[1, 1]] }}]\n\n[maps.goals]\n\
             paints = [{{ color = \"red\", path = [[1, 1]] }}]\n"
        );
        assert_eq!(goals_error(&painted), GoalsError::MetAtStart);
    }

    #[test]
    fn some_goals_may_be_met_at_the_start() {
        let goals = "robot_at = [3, 0]\ncarrying = false\nnothing_else_painted = true";
        assert!(Level::from_toml(&source(&[&small_with_goals(goals)])).is_ok());
    }

    #[test]
    fn a_last_line_that_no_program_prints_is_refused() {
        // Counted in characters, as a line printed is: each `é` takes two bytes.
        let longest = "é".repeat(MAX_TEXT_LENGTH);
        let too_long = format!("{longest}é");
        for line in ["Steps:\\n6", "6\\n", too_long.as_str()] {
            assert_eq!(
                goals_error(&small_with_goals(&format!("last_printed = \"{line}\""))),
                GoalsError::ImpossibleLastLine,
                "{line}"
            );
        }
        let goals = format!("last_printed = \"{longest}\"");
        assert!(Level::from_toml(&source(&[&small_with_goals(&goals)])).is_ok());
    }

    #[test]
    fn a_last_line_printed_is_never_met_at_the_start() {
        // Nothing is printed before the program runs, not even an empty line.
        for goals in [
            "last_printed = \"6\"",
            "last_printed = \"\"",
            "robot_at = [0, 0]\nlast_printed = \"6\"",
        ] {
            assert!(
                Level::from_toml(&source(&[&small_with_goals(goals)])).is_ok(),
                "{goals}"
            );
        }
    }

    #[test]
    fn nothing_else_painted_alone_is_a_goal_when_a_cell_is_painted() {
        let erase = format!(
            "{SMALL}paints = [{{ color = \"red\", path = [[1, 1]] }}]\n\n[maps.goals]\n\
             nothing_else_painted = true\n"
        );
        assert!(Level::from_toml(&source(&[&erase])).is_ok());
    }

    #[test]
    fn the_goals_need_no_more_items_than_the_map_has() {
        let goals = "items_at = [[3, 0], [3, 1]]";
        assert_eq!(
            goals_error(&format!(
                "{SMALL}items = [[1, 0]]\n\n[maps.goals]\n{goals}\n"
            )),
            GoalsError::NotEnoughItems {
                needed: 2,
                available: 1
            }
        );
        assert_eq!(
            goals_error(&small_with_goals("carrying = true")),
            GoalsError::NotEnoughItems {
                needed: 1,
                available: 0
            }
        );
        let carried = format!("{SMALL}items = [[1, 0]]\n\n[maps.goals]\n{goals}\n")
            .replace(r#"facing = "east""#, r#"facing = "east", carrying = true"#);
        assert!(Level::from_toml(&source(&[&carried])).is_ok());
    }

    #[test]
    fn a_goal_lies_on_a_floor_cell_of_the_map() {
        let walled = |goals: &str| small_with_goals(goals).replace("....\n'''", "...#\n'''");
        assert_eq!(
            goals_error(&walled("robot_at = [3, 1]")),
            GoalsError::OnWall(Point::new(3, 1))
        );
        assert_eq!(
            goals_error(&walled("items_at = [[3, 1]]")),
            GoalsError::OnWall(Point::new(3, 1))
        );
        assert_eq!(
            goals_error(&walled(
                "paints = [{ color = \"red\", path = [[2, 1], [3, 1]] }]"
            )),
            GoalsError::OnWall(Point::new(3, 1))
        );
        assert_eq!(
            goals_error(&small_with_goals("robot_at = [0, 5]")),
            GoalsError::OutsideMap(Point::new(0, 5))
        );
    }

    #[test]
    fn the_strokes_of_the_goals_are_checked_as_strokes() {
        assert_eq!(
            stroke_error(&small_with_goals(
                "paints = [{ color = \"red\", path = [[0, 0], [1, 1]] }]"
            )),
            StrokeError::NotNeighbors(Point::new(0, 0), Point::new(1, 1))
        );
    }

    #[test]
    fn a_cell_has_one_color_in_the_goals() {
        assert_eq!(
            goals_error(&small_with_goals(
                "paints = [\n    { color = \"red\", path = [[0, 0], [1, 0]] },\n    \
                 { color = \"blue\", path = [[1, 0], [1, 1]] },\n]"
            )),
            GoalsError::ConflictingPaint(Point::new(1, 0))
        );
        assert!(
            Level::from_toml(&source(&[&small_with_goals(
                "paints = [\n    { color = \"red\", path = [[0, 0], [1, 0]] },\n    \
                 { color = \"red\", path = [[1, 0], [1, 1]] },\n]"
            )]))
            .is_ok()
        );
    }

    #[test]
    fn a_cell_is_given_once_for_an_item() {
        assert_eq!(
            goals_error(&format!(
                "{SMALL}items = [[1, 0], [2, 0]]\n\n[maps.goals]\nitems_at = [[3, 1], [3, 1]]\n"
            )),
            GoalsError::DuplicateItem(Point::new(3, 1))
        );
    }

    #[test]
    fn standing_and_an_item_may_share_a_cell() {
        let goals = format!(
            "{SMALL}items = [[1, 0]]\n\n[maps.goals]\nrobot_at = [3, 1]\nitems_at = [[3, 1]]\n"
        );
        assert!(Level::from_toml(&source(&[&goals])).is_ok());
    }
}

mod checking {
    use super::*;

    /// The goals of the one map of `goals` on [`SMALL`] with `extra`, checked on the world
    /// that `act` leaves, nothing printed.
    fn not_met(extra: &str, goals: &str, act: impl FnOnce(&mut World)) -> Vec<GoalNotMet> {
        let level = level(&format!("{SMALL}{extra}\n[maps.goals]\n{goals}\n"));
        let map = &level.maps()[0];
        let mut world = map.world().clone();
        act(&mut world);
        map.goals().check(&world, None)
    }

    /// The goals of the one map of `goals` on [`SMALL`], checked on its world as it starts,
    /// `printed` the last line printed.
    fn not_met_printed(goals: &str, printed: Option<&str>) -> Vec<GoalNotMet> {
        let level = level(&format!("{SMALL}\n[maps.goals]\n{goals}\n"));
        let map = &level.maps()[0];
        map.goals().check(map.world(), printed)
    }

    #[test]
    fn where_to_stand() {
        assert_eq!(
            not_met("", "robot_at = [2, 0]", |world| world.forward().unwrap()),
            [GoalNotMet::RobotNotAt(Point::new(2, 0))]
        );
        assert_eq!(
            not_met("", "robot_at = [2, 0]", |world| {
                world.forward().unwrap();
                world.forward().unwrap();
            }),
            []
        );
    }

    #[test]
    fn the_paints_look_at_the_cells_only() {
        let goals = "paints = [{ color = \"red\", path = [[0, 0], [1, 0], [2, 0]] }]";
        assert_eq!(
            not_met("", goals, |world| {
                world.start_painting(Color::Red);
                world.forward().unwrap();
                world.start_painting(Color::Blue);
            }),
            [
                GoalNotMet::PaintMissing {
                    at: Point::new(1, 0),
                    color: Color::Red
                },
                GoalNotMet::PaintMissing {
                    at: Point::new(2, 0),
                    color: Color::Red
                },
            ]
        );
        let painted_cell_by_cell = |world: &mut World| {
            for _ in 0..2 {
                world.start_painting(Color::Red);
                world.stop_painting();
                world.forward().unwrap();
            }
            world.start_painting(Color::Red);
        };
        assert_eq!(not_met("", goals, painted_cell_by_cell), []);
    }

    #[test]
    fn a_cell_given_twice_is_checked_once() {
        let goals =
            "paints = [{ color = \"blue\", path = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]] }]";
        assert_eq!(
            not_met("", goals, |_| {}),
            [
                Point::new(0, 0),
                Point::new(1, 0),
                Point::new(1, 1),
                Point::new(0, 1)
            ]
            .map(|at| GoalNotMet::PaintMissing {
                at,
                color: Color::Blue
            })
        );
    }

    #[test]
    fn nothing_else_painted_flags_each_cell_in_excess() {
        let goals = "paints = [{ color = \"red\", path = [[1, 0]] }]\nnothing_else_painted = true";
        assert_eq!(
            not_met(
                "paints = [{ color = \"yellow\", path = [[3, 1], [3, 0]] }]\n",
                goals,
                |world| {
                    world.forward().unwrap();
                    world.start_painting(Color::Red);
                    world.forward().unwrap();
                }
            ),
            [
                GoalNotMet::PaintedElsewhere(Point::new(2, 0)),
                GoalNotMet::PaintedElsewhere(Point::new(3, 0)),
                GoalNotMet::PaintedElsewhere(Point::new(3, 1)),
            ]
        );
    }

    #[test]
    fn the_items_and_what_the_robot_carries() {
        let extra = "items = [[1, 0]]\n";
        let goals = "items_at = [[2, 0]]\ncarrying = false";
        assert_eq!(
            not_met(extra, goals, |world| {
                world.forward().unwrap();
                world.pick_up().unwrap();
            }),
            [
                GoalNotMet::ItemMissing(Point::new(2, 0)),
                GoalNotMet::Carrying
            ]
        );
        assert_eq!(
            not_met(extra, goals, |world| {
                world.forward().unwrap();
                world.pick_up().unwrap();
                world.forward().unwrap();
                world.drop_item().unwrap();
            }),
            []
        );
        assert_eq!(
            not_met(extra, "carrying = true", |_| {}),
            [GoalNotMet::NotCarrying]
        );
    }

    #[test]
    fn the_last_line_printed_is_its_exact_text() {
        let goals = "last_printed = \"4 2\"";
        assert_eq!(not_met_printed(goals, Some("4 2")), []);
        let missing = [GoalNotMet::LastLineMissing("4 2".to_owned())];
        for printed in [None, Some("4"), Some("4 2 "), Some("2 4"), Some("")] {
            assert_eq!(not_met_printed(goals, printed), missing, "{printed:?}");
        }
        // An empty line is a line: a program that prints nothing doesn't meet it.
        assert_eq!(not_met_printed("last_printed = \"\"", Some("")), []);
        assert_eq!(
            not_met_printed("last_printed = \"\"", None),
            [GoalNotMet::LastLineMissing(String::new())]
        );
    }

    #[test]
    fn every_goal_not_met_is_given_in_the_order_of_the_goals() {
        let extra = "items = [[1, 0], [2, 0]]\npaints = [{ color = \"blue\", path = [[0, 1]] }]\n";
        let goals = "robot_at = [3, 1]\npaints = [{ color = \"red\", path = [[2, 1]] }]\n\
                     nothing_else_painted = true\nitems_at = [[3, 0]]\ncarrying = true\n\
                     last_printed = \"done\"";
        assert_eq!(
            not_met(extra, goals, |_| {}),
            [
                GoalNotMet::RobotNotAt(Point::new(3, 1)),
                GoalNotMet::PaintMissing {
                    at: Point::new(2, 1),
                    color: Color::Red
                },
                GoalNotMet::PaintedElsewhere(Point::new(0, 1)),
                GoalNotMet::ItemMissing(Point::new(3, 0)),
                GoalNotMet::NotCarrying,
                GoalNotMet::LastLineMissing("done".to_owned()),
            ]
        );
    }
}

mod sentences {
    use super::*;

    /// Each error says its sentence.
    #[track_caller]
    fn says<const N: usize>(sentences: [(LevelErrorKind, &str); N]) {
        for (kind, sentence) in sentences {
            assert_eq!(kind.to_string(), sentence, "{kind:?}");
        }
    }

    /// The sentence of each error, as an author of levels reads it in the tests.
    #[test]
    fn every_error_says_what_is_wrong() {
        let (a, b) = (Point::new(0, 1), Point::new(2, 1));
        says([
            (
                LevelErrorKind::Syntax("as TOML says it".to_owned()),
                "as TOML says it",
            ),
            (
                LevelErrorKind::Version(2),
                "the file has version 2, while this core reads version 1",
            ),
            (
                LevelErrorKind::MapCount(4),
                "the level has 4 maps, while a level has from 1 to 3",
            ),
            (
                LevelErrorKind::RowLength {
                    y: 1,
                    length: 3,
                    expected: 4,
                },
                "row y = 1 of the terrain has 3 cells, while row y = 0 has 4",
            ),
            (
                LevelErrorKind::UnknownCharacter {
                    at: b,
                    character: 'o',
                },
                "[2, 1] in the terrain is 'o', neither a wall `#` nor a floor `.`",
            ),
            (LevelErrorKind::DuplicateItem(a), "two items on [0, 1]"),
            (
                LevelErrorKind::GoalsInSandbox,
                "the map of the sandbox, or of an example, has goals",
            ),
            (
                LevelErrorKind::Map(BuildError::Size {
                    width: 17,
                    height: 2,
                }),
                "the terrain is 17 × 2, while a map has from 1 × 1 to 16 × 12 cells",
            ),
            (
                LevelErrorKind::Map(BuildError::OutsideMap(a)),
                "[0, 1] is outside the map",
            ),
            (
                LevelErrorKind::Map(BuildError::OnWall(a)),
                "[0, 1] is a wall",
            ),
            (
                LevelErrorKind::Map(BuildError::NotEmpty(a)),
                "[0, 1] already has a paint or an item",
            ),
            (
                LevelErrorKind::Map(BuildError::NotNeighbors(a, b)),
                "[0, 1] and [2, 1] follow each other in a path, while they aren't next to each \
                 other",
            ),
            (
                LevelErrorKind::Map(BuildError::Unpainted(a)),
                "[0, 1] has no paint",
            ),
            (StrokeError::EmptyPath.into(), "a stroke has an empty path"),
            (
                StrokeError::NotNeighbors(a, b).into(),
                "[0, 1] and [2, 1] follow each other in a path, while they aren't next to each \
                 other",
            ),
        ]);
    }

    /// The sentence of each error of the goals.
    #[test]
    fn every_error_of_the_goals_says_what_is_wrong() {
        let a = Point::new(0, 1);
        says([
            (
                GoalsError::OutsideMap(a).into(),
                "a goal: [0, 1] is outside the map",
            ),
            (GoalsError::OnWall(a).into(), "a goal: [0, 1] is a wall"),
            (
                GoalsError::ConflictingPaint(a).into(),
                "the goals paint [0, 1] in two different colors",
            ),
            (
                GoalsError::DuplicateItem(a).into(),
                "the goals want an item on [0, 1] twice",
            ),
            (GoalsError::NoGoal.into(), "the map has no goal"),
            (
                GoalsError::MetAtStart.into(),
                "the goals are all met before the program runs",
            ),
            (
                GoalsError::NotEnoughItems {
                    needed: 2,
                    available: 1,
                }
                .into(),
                "the goals need 2 items, while the map has 1",
            ),
            (
                GoalsError::ImpossibleLastLine.into(),
                "the goals want a last line printed with a line break, or of more than 1000 \
                 characters, which no program prints",
            ),
        ]);
    }
}

mod sandbox {
    use super::*;

    const SANDBOX: &str = r#"
version = 1
starting_code = '''
# Try anything here.
'''

[map]
terrain = '''
...
.#.
'''
robot = { at = [0, 0], facing = "south" }
items = [[2, 1]]
paints = [{ color = "yellow", path = [[0, 1], [0, 0], [1, 0]] }]
"#;

    #[test]
    fn the_sandbox_has_one_map_without_goals() {
        let sandbox = Sandbox::from_toml(SANDBOX).unwrap();
        assert_eq!(sandbox.starting_code(), "# Try anything here.\n");
        let map = sandbox.world().map();
        assert_eq!(map.cell(Point::new(1, 1)), Some(Cell::Wall));
        assert!(map.has_item(Point::new(2, 1)));
        assert!(map.passage(Point::new(0, 0), Direction::South));
        assert_eq!(sandbox.world().robot().direction(), Direction::South);
    }

    #[test]
    fn the_sandbox_takes_its_starting_code_in_another_language() {
        let mut sandbox = Sandbox::from_toml(SANDBOX).unwrap();
        assert_eq!(sandbox.translate("# Essaie tout ici.\n".to_owned()), Ok(()));
        assert_eq!(sandbox.starting_code(), "# Essaie tout ici.\n");
        assert_eq!(
            sandbox.translate("# Essaie tout ici.\nforward()\n".to_owned()),
            Err(TranslationError::LineCount {
                expected: 2,
                found: 3
            })
        );
        assert_eq!(sandbox.starting_code(), "# Essaie tout ici.\n");
    }

    #[test]
    fn the_sandbox_shows_its_elements_without_goals() {
        let sandbox = Sandbox::from_toml(SANDBOX).unwrap();
        assert_eq!(
            sandbox.elements(),
            [
                MapElement::Floor,
                MapElement::Wall,
                MapElement::Paint,
                MapElement::Item,
                MapElement::Robot
            ]
        );
    }

    #[test]
    fn the_sandbox_refuses_goals() {
        let with_goals = format!("{SANDBOX}\n[map.goals]\nrobot_at = [2, 0]\n");
        assert_eq!(
            Sandbox::from_toml(&with_goals).unwrap_err(),
            LevelError {
                map: None,
                kind: LevelErrorKind::GoalsInSandbox
            }
        );
    }

    /// The `[map]` of [`SANDBOX`], written alone as an example of the manual writes it.
    fn map_alone() -> String {
        SANDBOX
            .split_once("[map]\n")
            .map(|(_, map)| map.to_owned())
            .unwrap()
    }

    #[test]
    fn a_map_alone_is_a_sandbox_without_starting_code() {
        let example = Sandbox::from_map_toml(&map_alone()).unwrap();
        let sandbox = Sandbox::from_toml(SANDBOX).unwrap();
        assert_eq!(example.starting_code(), "");
        assert_eq!(example.world(), sandbox.world());
    }

    #[test]
    fn a_map_alone_refuses_goals_and_a_version() {
        let with_goals = format!("{}\n[goals]\nrobot_at = [2, 0]\n", map_alone());
        assert_eq!(
            Sandbox::from_map_toml(&with_goals).unwrap_err().kind,
            LevelErrorKind::GoalsInSandbox
        );
        let with_version = format!("version = 1\n{}", map_alone());
        assert!(matches!(
            Sandbox::from_map_toml(&with_version).unwrap_err().kind,
            LevelErrorKind::Syntax(_)
        ));
    }

    #[test]
    fn the_sandbox_refuses_the_maps_of_a_level() {
        let as_level = SANDBOX.replace("[map]", "[[maps]]");
        assert!(matches!(
            Sandbox::from_toml(&as_level).unwrap_err().kind,
            LevelErrorKind::Syntax(_)
        ));
        assert!(matches!(
            Level::from_toml(SANDBOX).unwrap_err().kind,
            LevelErrorKind::Syntax(_)
        ));
    }

    #[test]
    fn the_errors_of_its_map_have_no_number() {
        let wrong = SANDBOX.replace("items = [[2, 1]]", "items = [[1, 1]]");
        assert_eq!(
            Sandbox::from_toml(&wrong).unwrap_err(),
            LevelError {
                map: None,
                kind: LevelErrorKind::Map(BuildError::OnWall(Point::new(1, 1)))
            }
        );
    }
}
