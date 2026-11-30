//! What the tests of the levels share: a program run on each map of a level, and how it ends.

use stepwise_core::interpreter::{Action, Event, RuntimeErrorKind};
use stepwise_core::level::{GoalNotMet, Level, LevelMap};
use stepwise_core::lexer::text_literal;
use stepwise_core::program::{Checked, check};
use stepwise_core::run::{Outcome, Run};
use stepwise_core::world::Tool;

/// The most steps a program of these tests runs: the solutions of the levels end well before,
/// and a program that doesn't end fails its test rather than freezing it.
pub const MAX_STEPS: usize = 100_000;

/// How a program ends on a map: the outcome of its run, an error told by its kind and its
/// line alone.
#[derive(Debug, PartialEq, Eq)]
pub enum End {
    /// It ended, every goal met: the map is passed.
    Passed,
    /// It ended with these goals not met.
    GoalsNotMet(Vec<GoalNotMet>),
    /// It stopped on this error, on this line: the goals aren't checked.
    Stopped(RuntimeErrorKind, u32),
    /// It still ran after [`MAX_STEPS`] steps.
    Endless,
}

/// The checked program of `source`, which must have no error.
#[track_caller]
pub fn checked(source: &str) -> Checked {
    match check(source) {
        Ok(checked) => checked,
        Err(refused) => panic!("{refused:?} in {source:?}"),
    }
}

/// Runs `program` on each map of `level`, and says how it ends on each.
pub fn ends(level: &Level, program: &Checked) -> Vec<End> {
    let ends = level.maps().iter().map(|map| {
        // Each map starts from its own world, which the level keeps as it is.
        let mut run = Run::on_map(program, map);
        for _ in 0..MAX_STEPS {
            if run.outcome().is_some() {
                break;
            }
            run.step();
        }
        match run.outcome() {
            Some(Outcome::Passed) => End::Passed,
            Some(Outcome::GoalsNotMet(not_met)) => End::GoalsNotMet(not_met),
            Some(Outcome::Failed(error)) => End::Stopped(error.kind, error.span.start.line),
            Some(Outcome::Ended) => panic!("a map of a level has goals"),
            None => End::Endless,
        }
    });
    ends.collect()
}

/// Runs `source` on each map of `level`, a level file, and says how it ends on each.
#[track_caller]
pub fn run(level: &str, source: &str) -> Vec<End> {
    let level = Level::from_toml(level).expect("a valid level file");
    ends(&level, &checked(source))
}

/// What `program` makes the robot do on `map`, and what it prints there, written as a program
/// of its own: one line per action or line printed, without condition nor loop, a program that
/// knows this map alone. A line printed is written as a text (`print("6")`), the line that a
/// learner would type after reading it in the console.
pub fn moves_on(map: &LevelMap, program: &Checked) -> String {
    let mut run = Run::on_map(program, map);
    let mut lines = Vec::new();
    for _ in 0..MAX_STEPS {
        if run.outcome().is_some() {
            break;
        }
        let line = match run.step() {
            Some(Event::Robot(action)) => action_line(&run, action),
            Some(Event::Printed(text)) => {
                format!("print({})", text_literal(&text).collect::<String>())
            }
            // A step that the map doesn't show writes no line.
            None => continue,
        };
        lines.push(line);
    }
    lines.join("\n")
}

/// The call that makes the robot do `action`, which `run` has just done.
fn action_line(run: &Run, action: Action) -> String {
    match action {
        Action::Moved => "forward()".to_owned(),
        Action::TurnedLeft => "turn_left()".to_owned(),
        Action::TurnedRight => "turn_right()".to_owned(),
        // The event doesn't say the color: the brush just put down does.
        Action::StartedPainting => match run.machine().world().robot().tool() {
            Some(Tool::Brush(color)) => format!("start_painting({})", color.as_str()),
            tool => panic!("a brush down after start_painting(), not {tool:?}"),
        },
        Action::StoppedPainting => "stop_painting()".to_owned(),
        Action::StartedErasing => "start_erasing()".to_owned(),
        Action::StoppedErasing => "stop_erasing()".to_owned(),
        Action::PickedUp => "pick_up()".to_owned(),
        Action::Dropped => "drop()".to_owned(),
    }
}
