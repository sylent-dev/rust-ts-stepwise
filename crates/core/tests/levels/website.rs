//! Every level file of the website, read and checked as the core reads it, with its starting code
//! checked as a program is before it runs: a level that starts wrong is a bug of the level, unless
//! its starting code is a program to fix, which shows on every map, once those errors are fixed,
//! the mistake that its level tells the learner to watch. The list of the chapters names every
//! level once, and only levels that have a file. Each level is solved by its solution on every map,
//! and its starting code passes none; its maps are variants, which the moves of one map don't all
//! pass, while the moves of a map, replayed, pass that map. A wrong way that a map is drawn to
//! refuse fails it. A level that locks its last lines starts with the calls of the functions to
//! write, which the checks don't find yet, and its solution and its wrong ways keep those lines, as
//! the editor does. What a level brings, a word or a command, no other level brings, and the words
//! it brings are those that its solution is the first of the game to use; the elements it brings
//! are those that its maps are the first of the game to show.

use std::collections::{BTreeSet, HashMap, HashSet};
use std::fmt::Debug;
use std::fs;
use std::path::{Path, PathBuf};

use stepwise_core::checker::CheckErrorKind;
use stepwise_core::color::Color;
use stepwise_core::interpreter::RuntimeErrorKind;
use stepwise_core::level::{
    Chapter, Chapters, GoalNotMet, Level, LevelMap, MapElement, Sandbox, is_stable_name,
};
use stepwise_core::notion::Notion;
use stepwise_core::parser::SyntaxError;
use stepwise_core::program::{Checked, Refused, check};
use stepwise_core::world::{Point, RobotError};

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
    /// What the run of that program shows on every map: the mistake that the checks don't see.
    run_shows: RunShows,
}

/// What the run of a program to fix shows once the errors that the checks find are fixed: the
/// mistake that only the run shows.
#[derive(Debug, Clone, Copy)]
enum RunShows {
    /// The robot bumps on this line, which may not be the line to fix.
    BumpOn(u32),
    /// The program ends without error, the robot in the wrong place: the one goal not met.
    RobotElsewhere,
}

impl RunShows {
    /// Whether `end`, the end of the run on a map, is the one that this says.
    fn is(self, end: &End) -> bool {
        match self {
            Self::BumpOn(line) => {
                *end == End::Stopped(RuntimeErrorKind::Robot(RobotError::Bump), line)
            }
            Self::RobotElsewhere => matches!(
                end,
                End::GoalsNotMet(not_met) if matches!(not_met.as_slice(), [GoalNotMet::RobotNotAt(_)])
            ),
        }
    }
}

/// The levels whose starting code is a program to fix.
const PROGRAMS_TO_FIX: &[ProgramToFix] = &[
    ProgramToFix {
        level: "bug-hunt",
        errors: &["line 3: UnknownFunction { name: \"foward\" }"],
        checks_fixed: &[("foward()", "forward()")],
        run_shows: RunShows::BumpOn(3),
    },
    ProgramToFix {
        level: "off-by-one",
        errors: &["line 6: UnknownName { name: \"dors\" }"],
        checks_fixed: &[("dors + 1", "doors + 1")],
        run_shows: RunShows::RobotElsewhere,
    },
    ProgramToFix {
        level: "the-lost-count",
        errors: &["line 12: WrongValueCount { name: \"count_doors\", expected: 1, given: 0 }"],
        checks_fixed: &[("count_doors()", "count_doors(doors)")],
        run_shows: RunShows::RobotElsewhere,
    },
];

/// The stable names of the draft levels, deployed before step 23: a browser may keep progress
/// under them, which would pass to a new level of the same name.
const RETIRED_NAMES: &[&str] = &[
    "paint-a-square",
    "a-red-line",
    "two-squares",
    "the-staircase",
];

/// A wrong way to solve a level, which a map of the level is drawn to refuse, as the note of its
/// card in the mock-up of the levels says: a map changed later must still refuse it.
struct WrongWay {
    /// The stable name of the level.
    level: &'static str,
    /// The mistake, as the learner would make it.
    mistake: &'static str,
    /// The maps that refuse it, numbered from 1, as they did when it was written down, the map
    /// that its card names among them: each must go on refusing it, so that a map changed later
    /// that lets it pass is seen, even while another map still refuses it.
    refused_on: &'static [usize],
    /// The program that makes it, which the checks accept.
    program: &'static str,
}

/// The wrong ways that the maps of the levels are drawn to refuse. A program that only counts
/// is left to the test of the moves of one map, which replays one for each map.
const WRONG_WAYS: &[WrongWay] = &[
    WrongWay {
        level: "blue-doors",
        mistake: "reads the wall on one side only",
        refused_on: &[1, 2, 3],
        program: "\
repeat 11:
    forward()
    if not left_is_clear():
        start_painting(blue)
        stop_painting()
",
    },
    WrongWay {
        level: "blue-doors",
        mistake: "joins the two walls with `or`",
        refused_on: &[1, 2, 3],
        program: "\
repeat 11:
    forward()
    if not left_is_clear() or not right_is_clear():
        start_painting(blue)
        stop_painting()
",
    },
    WrongWay {
        level: "street-lights",
        mistake: "joins the two streets with `and`",
        refused_on: &[1, 2, 3],
        program: "\
repeat 11:
    forward()
    if left_is_clear() and right_is_clear():
        start_painting(yellow)
        stop_painting()
",
    },
    WrongWay {
        level: "street-lights",
        mistake: "reads the street on one side only",
        refused_on: &[1, 2, 3],
        program: "\
repeat 11:
    forward()
    if left_is_clear():
        start_painting(yellow)
        stop_painting()
",
    },
    WrongWay {
        level: "two-colors-one-path",
        mistake: "follows one color only",
        refused_on: &[1, 2, 3],
        program: "\
repeat 9:
    if front_is(yellow):
        forward()
    else if left_is(yellow):
        turn_left()
        forward()
    else:
        turn_right()
        forward()
",
    },
    WrongWay {
        level: "stop-at-blue",
        mistake: "paints up to the wall, over the blue mark",
        refused_on: &[1, 3],
        program: "\
start_painting(yellow)
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "no-red-left-again",
        mistake: "counts the rounds, as No red left did",
        refused_on: &[1, 2, 3],
        program: "\
start_erasing()
repeat 9:
    if front_is(red):
        forward()
    else if left_is(red):
        turn_left()
        forward()
    else:
        turn_right()
        forward()
",
    },
    WrongWay {
        level: "which-side",
        mistake: "always turns left after the item",
        refused_on: &[2, 3],
        program: "\
while not item_here():
    forward()
pick_up()
turn_left()
while front_is_clear():
    forward()
drop()
",
    },
    WrongWay {
        level: "fetch",
        mistake: "carries the item on, without the half-turn, as in First delivery",
        refused_on: &[1, 2, 3],
        program: "\
while not item_here():
    forward()
pick_up()
while front_is_clear():
    forward()
drop()
",
    },
    WrongWay {
        level: "empty-or-full",
        mistake: "picks up every item it meets, carrying one or not",
        refused_on: &[1],
        program: "\
while front_is_clear():
    if item_here():
        pick_up()
    forward()
drop()
",
    },
    WrongWay {
        level: "everything-in-its-place",
        mistake: "picks up, steps and drops in one round, then finds the item under it again",
        refused_on: &[1, 2, 3],
        program: "\
while front_is_clear():
    if item_here():
        pick_up()
        forward()
        drop()
    else:
        forward()
",
    },
    WrongWay {
        level: "as-high-as-far",
        mistake: "climbs to the top of the shaft, without a count",
        refused_on: &[1, 2, 3],
        program: "\
while front_is_clear():
    forward()
turn_left()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "as-high-as-far",
        mistake: "climbs a staircase, without a count",
        refused_on: &[1, 2, 3],
        program: "\
while front_is_clear():
    forward()
    turn_left()
    forward()
    turn_right()
",
    },
    WrongWay {
        level: "copy-and-paste",
        mistake: "paints the lower row up to the edge, without the count",
        refused_on: &[1, 2, 3],
        program: "\
while front_is_clear():
    forward()
turn_right()
forward()
forward()
turn_left()
start_painting(blue)
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "just-as-far",
        mistake: "carries the item to the wall, without the count",
        refused_on: &[1, 2, 3],
        program: "\
while not item_here():
    forward()
pick_up()
while front_is_clear():
    forward()
drop()
",
    },
    WrongWay {
        level: "door-number-three",
        mistake: "walks to the wall, past the third door",
        refused_on: &[1, 2, 3],
        program: "\
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "door-number-three",
        mistake: "counts a door by the wall on one side only",
        refused_on: &[1, 3],
        program: "\
let doors = 0
while doors < 3:
    forward()
    if not left_is_clear():
        doors = doors + 1
",
    },
    WrongWay {
        level: "off-by-one",
        mistake: "walks to the bottom of the corridor, without the count",
        refused_on: &[1, 2, 3],
        program: "\
while front_is_clear():
    forward()
turn_right()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "off-by-one",
        mistake: "counts a door by the wall on one side only",
        refused_on: &[1, 3],
        program: "\
let doors = 0
while front_is_clear():
    forward()
    if not left_is_clear():
        doors = doors + 1
turn_right()
repeat doors:
    forward()
",
    },
    WrongWay {
        level: "off-by-one",
        mistake: "declares the name mistyped rather than fixing it",
        refused_on: &[1, 2, 3],
        program: "\
let doors = 0
let dors = 0
while front_is_clear():
    forward()
    if not left_is_clear() and not right_is_clear():
        doors = dors + 1
turn_right()
repeat doors:
    forward()
",
    },
    WrongWay {
        level: "twice-as-high",
        mistake: "climbs a staircase, without a count",
        refused_on: &[1, 2, 3],
        program: "\
while front_is_clear():
    forward()
    turn_left()
    forward()
    turn_right()
",
    },
    WrongWay {
        level: "square-meters",
        mistake: "counts the steps rather than the cells",
        refused_on: &[1, 2, 3],
        program: "\
let width = 0
while front_is_clear():
    forward()
    width = width + 1
turn_right()
let depth = 0
while front_is_clear():
    forward()
    depth = depth + 1
print(width * depth)
",
    },
    WrongWay {
        level: "odd-or-even",
        mistake: "counts every painted cell, the blue ones too",
        refused_on: &[1, 2],
        program: "\
let painted = 0
while front_is_clear():
    forward()
    if here_is(red) or here_is(blue):
        painted = painted + 1
if painted % 2 == 0:
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "the-vote",
        mistake: "goes up at a tie, with `>=` in place of `>`",
        refused_on: &[3],
        program: "\
let reds = 0
let blues = 0
while front_is_clear():
    forward()
    if here_is(red):
        reds = reds + 1
    else if here_is(blue):
        blues = blues + 1
if reds >= blues:
    turn_left()
else if blues > reds:
    turn_right()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "the-vote",
        mistake: "turns at a tie, in an `else`",
        refused_on: &[3],
        program: "\
let reds = 0
let blues = 0
while front_is_clear():
    forward()
    if here_is(red):
        reds = reds + 1
    else if here_is(blue):
        blues = blues + 1
if reds > blues:
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "the-vote",
        mistake: "reads the red cells alone for the way up",
        refused_on: &[3],
        program: "\
let reds = 0
let blues = 0
while front_is_clear():
    forward()
    if here_is(red):
        reds = reds + 1
    else if here_is(blue):
        blues = blues + 1
if reds > 2:
    turn_left()
else if blues > 1:
    turn_right()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "the-vote",
        mistake: "chooses by the parity of the red cells, as in Odd or even",
        refused_on: &[1, 3],
        program: "\
let reds = 0
while front_is_clear():
    forward()
    if here_is(red):
        reds = reds + 1
if reds % 2 == 0:
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "the-vote",
        mistake: "reads the blue cells alone for the way up",
        refused_on: &[2, 3],
        program: "\
let blues = 0
while front_is_clear():
    forward()
    if here_is(blue):
        blues = blues + 1
if blues < 3:
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "the-vote",
        mistake: "follows the color of the first dot",
        refused_on: &[3],
        program: "\
forward()
while not here_is(red) and not here_is(blue):
    forward()
let up = here_is(red)
while front_is_clear():
    forward()
if up:
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "the-vote",
        mistake: "follows the color of the last dot",
        refused_on: &[3],
        program: "\
let up = false
while front_is_clear():
    forward()
    if here_is(red):
        up = true
    else if here_is(blue):
        up = false
if up:
    turn_left()
else:
    turn_right()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "fizz-buzz",
        mistake: "tests the multiple of 3 before the multiple of both",
        refused_on: &[1],
        program: "\
let number = 0
while front_is_clear():
    forward()
    number = number + 1
    if number % 3 == 0:
        start_painting(yellow)
        stop_painting()
    else if number % 5 == 0:
        start_painting(blue)
        stop_painting()
    else if number % 3 == 0 and number % 5 == 0:
        start_painting(red)
        stop_painting()
",
    },
    WrongWay {
        level: "two-sunny-squares",
        mistake: "leaves the brush down at the end of the function",
        refused_on: &[1],
        program: "\
function square():
    start_painting(yellow)
    repeat 4:
        repeat 3:
            forward()
        turn_right()

# Write the function square() above these lines
square()
repeat 6:
    forward()
square()
",
    },
    WrongWay {
        level: "the-four-corners",
        mistake: "turns three times in the corner, so that the walk does not go on",
        refused_on: &[1, 2, 3],
        program: "\
function corner():
    start_painting(blue)
    repeat 3:
        turn_right()
        forward()
    stop_painting()

# Write the function corner() above these lines
repeat 4:
    while front_is_clear():
        forward()
    corner()
    turn_right()
",
    },
    WrongWay {
        level: "parameterized-upgrade",
        mistake: "walks to the wall rather than as many cells as the call says",
        refused_on: &[1],
        program: "\
function walk(distance):
    while front_is_clear():
        forward()

# Write the function walk(distance) above these lines
walk(3)
turn_left()
walk(4)
turn_right()
walk(5)
turn_right()
walk(2)
",
    },
    WrongWay {
        level: "small-medium-large",
        mistake: "takes as many steps as the side, a square one cell too large",
        refused_on: &[1],
        program: "\
function square(side):
    start_painting(yellow)
    repeat 4:
        repeat side:
            forward()
        turn_right()
    stop_painting()

# Write the function square(side) above these lines
square(2)
repeat 3:
    forward()
square(3)
repeat 4:
    forward()
square(4)
",
    },
    WrongWay {
        level: "the-flag",
        mistake: "goes down without coming back along the stripe",
        refused_on: &[1],
        program: "\
function stripe(color, length):
    start_painting(color)
    repeat length - 1:
        forward()
    stop_painting()
    turn_right()
    forward()
    turn_left()

# Write the function stripe(color, length) above these lines
stripe(red, 7)
stripe(yellow, 5)
stripe(blue, 3)
",
    },
    WrongWay {
        level: "is-it-a-door",
        mistake: "reads the wall on one side only",
        refused_on: &[1, 2, 3],
        program: "\
function is_door():
    return not left_is_clear()

# Write the function is_door() above these lines
while front_is_clear():
    forward()
    if is_door():
        start_painting(blue)
        stop_painting()
",
    },
    WrongWay {
        level: "the-lost-count",
        mistake: "walks to the bottom of the corridor, without the count",
        refused_on: &[1, 2, 3],
        program: "\
while front_is_clear():
    forward()
turn_right()
while front_is_clear():
    forward()
",
    },
    WrongWay {
        level: "the-lost-count",
        mistake: "returns the count but drops its value at the call",
        refused_on: &[1, 2, 3],
        program: "\
function is_door():
    return not left_is_clear() and not right_is_clear()

function count_doors(doors):
    while front_is_clear():
        forward()
        if is_door():
            doors = doors + 1
    return doors

let doors = 0
count_doors(doors)
turn_right()
repeat doors:
    forward()
",
    },
    WrongWay {
        level: "the-lost-count",
        mistake: "counts a door by the wall above only",
        refused_on: &[1, 3],
        program: "\
function is_door():
    return not left_is_clear()

function count_doors():
    let doors = 0
    while front_is_clear():
        forward()
        if is_door():
            doors = doors + 1
    return doors

let doors = count_doors()
turn_right()
repeat doors:
    forward()
",
    },
    WrongWay {
        level: "the-lost-count",
        mistake: "counts a door by the wall below only",
        refused_on: &[1, 2],
        program: "\
function is_door():
    return not right_is_clear()

function count_doors():
    let doors = 0
    while front_is_clear():
        forward()
        if is_door():
            doors = doors + 1
    return doors

let doors = count_doors()
turn_right()
repeat doors:
    forward()
",
    },
    WrongWay {
        level: "where-am-i",
        mistake: "walks to the center without printing it, as in Right in the middle",
        refused_on: &[1, 2, 3],
        program: "\
let width = 0
while front_is_clear():
    forward()
    width = width + 1
turn_right()
let depth = 0
while front_is_clear():
    forward()
    depth = depth + 1
turn_right()
repeat width / 2:
    forward()
turn_right()
repeat depth / 2:
    forward()
",
    },
    WrongWay {
        level: "where-am-i",
        mistake: "prints `y` before `x`",
        refused_on: &[1, 3],
        program: "\
function walk_to_wall():
    let count = 0
    while front_is_clear():
        forward()
        count = count + 1
    return count

function walk(distance):
    repeat distance:
        forward()

let width = walk_to_wall()
turn_right()
let depth = walk_to_wall()
turn_right()
walk(width / 2)
turn_right()
walk(depth / 2)
print(depth / 2, width / 2)
",
    },
    WrongWay {
        level: "follow-the-signs",
        mistake: "turns and steps in the same round, onto the second sign of a U-turn",
        refused_on: &[3],
        program: "\
while true:
    if front_is(red):
        break
    else if front_is(yellow):
        turn_left()
        forward()
    else if front_is(blue):
        turn_right()
        forward()
    else:
        forward()
",
    },
    WrongWay {
        level: "the-longer-side",
        mistake: "compares with `>=`, two cases for three",
        refused_on: &[3],
        program: "\
function walk_to_wall():
    let count = 0
    while front_is_clear():
        forward()
        count = count + 1
    return count

function turn_around():
    turn_left()
    turn_left()

let left = walk_to_wall()
turn_around()
repeat left:
    forward()
let right = walk_to_wall()
if left >= right:
    turn_around()
    walk_to_wall()
",
    },
    WrongWay {
        level: "the-longer-side",
        mistake: "paints the start at once, before the measures",
        refused_on: &[1, 2],
        program: "\
function walk_to_wall():
    let count = 0
    while front_is_clear():
        forward()
        count = count + 1
    return count

function turn_around():
    turn_left()
    turn_left()

start_painting(red)
stop_painting()
let left = walk_to_wall()
turn_around()
repeat left:
    forward()
let right = walk_to_wall()
if left > right:
    turn_around()
    walk_to_wall()
else if left == right:
    turn_around()
    repeat right:
        forward()
",
    },
    WrongWay {
        level: "cinnamon-roll",
        mistake: "paints two sides at each round, without looking at the wall between them",
        refused_on: &[2, 3],
        program: "\
let side = 1
start_painting(yellow)
while front_is_clear():
    repeat 2:
        repeat side:
            forward()
        turn_right()
    side = side + 1
",
    },
    WrongWay {
        level: "keep-the-rhythm",
        mistake: "starts the count again at each corner",
        refused_on: &[1, 2, 3],
        program: "\
let distance = 0
repeat 4:
    distance = 0
    while front_is_clear():
        forward()
        distance = distance + 1
        if distance % 3 == 0:
            start_painting(blue)
            stop_painting()
    turn_right()
",
    },
    WrongWay {
        level: "dashed-line",
        mistake: "lifts the brush once on the bare cell, which it has painted already",
        refused_on: &[1, 2, 3],
        program: "\
start_painting(blue)
let distance = 0
while front_is_clear():
    forward()
    distance = distance + 1
    if distance % 3 == 2:
        stop_painting()
    if distance % 3 == 0:
        start_painting(blue)
",
    },
    // The mirror of the one above, which paints the same cells, the whole line: the card names
    // both.
    WrongWay {
        level: "dashed-line",
        mistake: "puts the brush down on the bare cell, before stepping onto the next dash",
        refused_on: &[1, 2, 3],
        program: "\
start_painting(blue)
let distance = 0
while front_is_clear():
    if distance % 3 == 1:
        stop_painting()
    if distance % 3 == 2:
        start_painting(blue)
    forward()
    distance = distance + 1
",
    },
    WrongWay {
        level: "new-record",
        mistake: "keeps the record only when a stripe ends, which forgets the last one",
        refused_on: &[3],
        program: "\
let stripe = 0
let longest = 0
while front_is_clear():
    forward()
    if here_is(red):
        stripe = stripe + 1
    else:
        if stripe > longest:
            longest = stripe
        stripe = 0
print(longest)
",
    },
    WrongWay {
        level: "new-record",
        mistake: "prints the first stripe",
        refused_on: &[1, 3],
        program: "\
while not front_is(red):
    forward()
let stripe = 0
while front_is(red):
    forward()
    stripe = stripe + 1
while front_is_clear():
    forward()
print(stripe)
",
    },
    WrongWay {
        level: "new-record",
        mistake: "prints the last stripe",
        refused_on: &[1],
        program: "\
let stripe = 0
let last = 0
while front_is_clear():
    forward()
    if here_is(red):
        stripe = stripe + 1
        last = stripe
    else:
        stripe = 0
print(last)
",
    },
    WrongWay {
        level: "new-record",
        mistake: "prints the count of every red cell",
        refused_on: &[1, 2, 3],
        program: "\
let red_cells = 0
while front_is_clear():
    forward()
    if here_is(red):
        red_cells = red_cells + 1
print(red_cells)
",
    },
    WrongWay {
        level: "moving-day",
        mistake: "brings every item to the first slot, which holds one alone",
        refused_on: &[1, 2, 3],
        program: "\
function walk_to_wall():
    while front_is_clear():
        forward()

function turn_around():
    turn_left()
    turn_left()

while true:
    while front_is_clear() and not item_here():
        forward()
    if not item_here():
        break
    pick_up()
    turn_around()
    walk_to_wall()
    turn_left()
    forward()
    drop()
    turn_around()
    walk_to_wall()
    turn_right()
",
    },
    WrongWay {
        level: "moving-day",
        mistake: "stops at the wall without looking at its cell, where an item may lie",
        refused_on: &[3],
        program: "\
function walk_to_wall():
    while front_is_clear():
        forward()

function turn_around():
    turn_left()
    turn_left()

let stored = 0
while front_is_clear():
    if item_here():
        pick_up()
        turn_around()
        walk_to_wall()
        turn_left()
        stored = stored + 1
        repeat stored:
            forward()
        drop()
        turn_around()
        walk_to_wall()
        turn_right()
    forward()
",
    },
    WrongWay {
        level: "christmas-tree",
        mistake: "paints one stage alone, each row two cells shorter than the one below",
        refused_on: &[2, 3],
        program: "\
function walk(distance):
    repeat distance:
        forward()

function turn_around():
    turn_left()
    turn_left()

function branch(length):
    start_painting(blue)
    walk(length)
    start_painting(red)
    stop_painting()
    turn_around()
    walk(length)

function row(length):
    branch(length)
    branch(length)
    turn_left()
    start_painting(blue)
    forward()
    turn_right()

let base = 0
while front_is_clear():
    forward()
    base = base + 1
turn_around()
walk(base)
turn_right()
start_painting(blue)
walk(2)
turn_right()
while base > 0:
    row(base)
    base = base - 2
start_painting(yellow)
stop_painting()
",
    },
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

/// The chapters of the game in their order, each with the stable names of its levels in their
/// order. A level listed twice is refused with the file.
pub(crate) fn game_chapters() -> Chapters {
    let file = levels_folder().join(format!("{CHAPTERS}.toml"));
    let source = fs::read_to_string(&file).expect("the file of the chapters");
    Chapters::from_toml(&source).unwrap_or_else(|error| panic!("{}: {error}", file.display()))
}

/// The stable names of the levels, in the order of the chapters: the order of the game.
pub(crate) fn levels_in_game_order() -> Vec<String> {
    game_chapters()
        .chapters()
        .iter()
        .flat_map(Chapter::levels)
        .cloned()
        .collect()
}

/// The level of the website named `name`, which must be valid.
#[track_caller]
pub(crate) fn read_level(name: &str) -> Level {
    let file = levels_folder().join(format!("{name}.toml"));
    let source = fs::read_to_string(&file).expect("a level file");
    match Level::from_toml(&source) {
        Ok(level) => level,
        Err(error) => panic!("{name}: {error}"),
    }
}

/// The sandbox of the website, which must be valid.
#[track_caller]
pub(crate) fn read_sandbox() -> Sandbox {
    let file = levels_folder().join(format!("{SANDBOX}.toml"));
    let source = fs::read_to_string(&file).expect("the file of the sandbox");
    Sandbox::from_toml(&source).unwrap_or_else(|error| panic!("{SANDBOX}: {error}"))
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

/// Whether `code` ends with the locked lines `locked`, whole lines as they are written: what the
/// editor holds, the learner writing above them alone.
fn keeps_locked_lines(code: &str, locked: &str) -> bool {
    code.strip_suffix(locked)
        .is_some_and(|before| before.is_empty() || before.ends_with('\n'))
}

/// Whether the checks refuse the starting code `code`, locked from `locked`, only for the calls
/// of the functions that the learner writes above the locked lines: each error a function that
/// doesn't exist yet, on a locked line.
fn calls_functions_to_write(code: &str, locked: &str) -> bool {
    let Some(before) = code.strip_suffix(locked) else {
        return false;
    };
    let first_locked = before.matches('\n').count() + 1;
    match check(code) {
        Err(Refused::Check(errors)) => errors.iter().all(|error| {
            matches!(error.kind, CheckErrorKind::UnknownFunction { .. })
                && usize::try_from(error.span.start.line).is_ok_and(|line| line >= first_locked)
        }),
        _ => false,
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
            Sandbox::from_toml(&source).map(|sandbox| (sandbox.starting_code().to_owned(), None))
        } else {
            Level::from_toml(&source).map(|level| {
                let locked = level.locked_code().map(str::to_owned);
                (level.starting_code().to_owned(), locked)
            })
        };
        match starting_code {
            // The calls of the functions to write, locked, have no function yet.
            Ok((code, Some(locked))) => {
                if !calls_functions_to_write(&code, &locked) {
                    let errors = starting_code_errors(&code);
                    failures.push(format!(
                        "{name}: the starting code, locked: {errors:?}, while its errors are \
                         the calls of the functions to write"
                    ));
                }
            }
            Ok((code, None)) => {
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
        ..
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
    // The list refuses a level listed twice: each name of it is one level.
    let in_order = levels_in_game_order();
    let listed: BTreeSet<&str> = in_order.iter().map(String::as_str).collect();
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

/// No level brings again what a level before it brings, in the order of the chapters. That the
/// first level to use a word brings it: [`each_level_brings_the_words_its_solution_uses_first`].
#[test]
fn nothing_is_brought_by_two_levels() {
    let mut words = HashMap::new();
    let mut commands = HashMap::new();
    for name in &levels_in_game_order() {
        let level = read_level(name);
        for word in level.new_words() {
            if let Some(first) = words.insert(*word, name) {
                panic!("{name} brings `{word}`, which {first} brings already");
            }
        }
        for command in level.new_commands() {
            if let Some(first) = commands.insert(command.clone(), name) {
                panic!("{name} brings the command `{command}`, which {first} brings already");
            }
        }
    }
}

/// The column **New** of each level lists exactly the words that its solution is the first of the
/// game to use, in the order of the chapters (decided on 2026-12-05): a word used first and not
/// listed would reach the learner unannounced, and a word listed that the solution doesn't use
/// would be brought by a level that doesn't need it. But `#`, which the first level brings for
/// the comment of its starting code, and which no program uses: a comment is out of the tree.
#[test]
fn each_level_brings_the_words_its_solution_uses_first() {
    let mut known = HashSet::new();
    let mut failures = Vec::new();
    for name in &levels_in_game_order() {
        let level = read_level(name);
        let used = match read_solution(name) {
            Ok(solution) => solution.notions(),
            Err(failure) => {
                failures.push(failure);
                continue;
            }
        };
        let brought = level.new_words();
        let not_listed: Vec<_> = used
            .iter()
            .filter(|notion| !known.contains(*notion) && !brought.contains(*notion))
            .map(ToString::to_string)
            .collect();
        if !not_listed.is_empty() {
            failures.push(format!(
                "{name}: its solution is the first to use {}, which its column New doesn't list",
                not_listed.join(" ")
            ));
        }
        let not_used: Vec<_> = brought
            .iter()
            .filter(|notion| **notion != Notion::Comment && !used.contains(*notion))
            .map(ToString::to_string)
            .collect();
        if !not_used.is_empty() {
            failures.push(format!(
                "{name}: its column New lists {}, which its solution doesn't use",
                not_used.join(" ")
            ));
        }
        known.extend(used);
        known.extend(brought.iter().copied());
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

/// The legend of each level marks *New* exactly the elements that its maps are the first of the
/// game to show, in the order of the chapters (decided on 2026-12-06): an element shown first and
/// not marked would reach the learner unannounced, and an element marked that its maps don't show
/// would be brought by a level that doesn't show it. The interface reads one level at a time, and
/// can't find them itself: its file names them.
#[test]
fn each_level_brings_the_elements_its_maps_show_first() {
    let mut known = BTreeSet::new();
    let mut failures = Vec::new();
    for name in &levels_in_game_order() {
        let level = read_level(name);
        let shown: BTreeSet<MapElement> =
            level.maps().iter().flat_map(LevelMap::elements).collect();
        let first: BTreeSet<_> = shown.difference(&known).copied().collect();
        let brought: BTreeSet<_> = level.new_elements().iter().copied().collect();
        if brought != first {
            let names = |elements: &BTreeSet<MapElement>| {
                let names: Vec<_> = elements.iter().map(|element| element.as_str()).collect();
                format!("[{}]", names.join(", "))
            };
            failures.push(format!(
                "{name}: its maps are the first to show {}, while its file brings {}",
                names(&first),
                names(&brought)
            ));
        }
        known.extend(shown);
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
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
        let level = read_level(&name);
        for (map, end) in ends(&level, &program).iter().enumerate() {
            if *end != End::Passed {
                failures.push(format!("{name}: the solution on map {}: {end:?}", map + 1));
            }
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

#[test]
fn every_solution_and_wrong_way_keeps_the_locked_lines() {
    let mut failures = Vec::new();
    for name in level_names() {
        let level = read_level(&name);
        let Some(locked) = level.locked_code() else {
            continue;
        };
        let file = solutions_folder().join(format!("{name}.txt"));
        // A level without solution is told by the test of the solutions.
        if let Ok(solution) = fs::read_to_string(&file)
            && !keeps_locked_lines(&solution, locked)
        {
            failures.push(format!("{name}: the solution changes its locked lines"));
        }
        for way in WRONG_WAYS.iter().filter(|way| way.level == name) {
            if !keeps_locked_lines(way.program, locked) {
                failures.push(format!(
                    "{name}: the wrong way that {} changes its locked lines",
                    way.mistake
                ));
            }
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

#[test]
fn the_locked_lines_are_kept_whole_and_last() {
    let locked = "square()\nsquare()\n";
    assert!(keeps_locked_lines("square()\nsquare()\n", locked));
    assert!(keeps_locked_lines(
        "function square():\n    forward()\n\nsquare()\nsquare()\n",
        locked
    ));
    // A line changed, a line after them, a line between them, a call glued to the line above.
    assert!(!keeps_locked_lines("square()\nsquare(2)\n", locked));
    assert!(!keeps_locked_lines(
        "square()\nsquare()\nforward()\n",
        locked
    ));
    assert!(!keeps_locked_lines(
        "square()\nforward()\nsquare()\n",
        locked
    ));
    assert!(!keeps_locked_lines("forward()square()\nsquare()\n", locked));
}

#[test]
fn the_calls_of_the_functions_to_write_are_their_only_errors() {
    let locked = "square()\nsquare()\n";
    assert!(calls_functions_to_write(
        "# Write square()\nsquare()\nsquare()\n",
        locked
    ));
    // Another error, an unknown function above the locked lines, a code without them.
    assert!(!calls_functions_to_write(
        "x = 1\nsquare()\nsquare()\n",
        locked
    ));
    assert!(!calls_functions_to_write(
        "foward()\nsquare()\nsquare()\n",
        locked
    ));
    assert!(!calls_functions_to_write("# Nothing\n", locked));
    // A code whose functions are written has no error left.
    assert!(!calls_functions_to_write(
        "function square():\n    forward()\n\nsquare()\nsquare()\n",
        locked
    ));
}

#[test]
fn no_starting_code_passes_a_map() {
    let mut failures = Vec::new();
    for name in level_names() {
        let level = read_level(&name);
        // A program to fix runs once the errors that the checks find are fixed.
        let code = starting_code_checked(&name, &level);
        // Its calls have no function yet: the checks refuse it, as the test above holds.
        if level
            .locked_code()
            .is_some_and(|locked| calls_functions_to_write(&code, locked))
        {
            continue;
        }
        let program = match check(&code) {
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
fn every_program_to_fix_shows_its_mistake_on_every_map() {
    let mut failures = Vec::new();
    for program in PROGRAMS_TO_FIX {
        let name = program.level;
        let level = read_level(name);
        let code = starting_code_checked(name, &level);
        let checked = match check(&code) {
            Ok(checked) => checked,
            Err(refused) => {
                failures.push(format!(
                    "{name}: its errors fixed, it is refused: {refused:?}"
                ));
                continue;
            }
        };
        for (map, end) in ends(&level, &checked).iter().enumerate() {
            if !program.run_shows.is(end) {
                failures.push(format!(
                    "{name}: its errors fixed, it ends with {end:?} on map {}, where it should \
                     show {:?}",
                    map + 1,
                    program.run_shows
                ));
            }
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

#[test]
fn what_a_run_shows_is_read_from_its_end() {
    let bump = End::Stopped(RuntimeErrorKind::Robot(RobotError::Bump), 3);
    assert!(RunShows::BumpOn(3).is(&bump));
    assert!(!RunShows::BumpOn(4).is(&bump));
    assert!(!RunShows::RobotElsewhere.is(&bump));
    let robot = GoalNotMet::RobotNotAt(Point::new(1, 2));
    let paint = GoalNotMet::PaintMissing {
        at: Point::new(1, 2),
        color: Color::Blue,
    };
    let elsewhere = End::GoalsNotMet(vec![robot.clone()]);
    assert!(RunShows::RobotElsewhere.is(&elsewhere));
    assert!(!RunShows::BumpOn(3).is(&elsewhere));
    // Another goal not met, beside the robot or alone, is another mistake.
    assert!(!RunShows::RobotElsewhere.is(&End::GoalsNotMet(vec![robot, paint.clone()])));
    assert!(!RunShows::RobotElsewhere.is(&End::GoalsNotMet(vec![paint])));
    assert!(!RunShows::RobotElsewhere.is(&End::Passed));
}

#[test]
fn every_wrong_way_fails_the_maps_that_refuse_it() {
    let mut failures = Vec::new();
    for way in WRONG_WAYS {
        if way.refused_on.is_empty() {
            failures.push(format!(
                "{}: no map refuses it, yet {}",
                way.level, way.mistake
            ));
        }
        let on_maps = ends(&read_level(way.level), &checked(way.program));
        for &map in way.refused_on {
            match map.checked_sub(1).and_then(|index| on_maps.get(index)) {
                None => failures.push(format!("{}: has no map {map}", way.level)),
                Some(End::Passed) => failures.push(format!(
                    "{}: passes map {map}, yet {}",
                    way.level, way.mistake
                )),
                Some(_) => {}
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
