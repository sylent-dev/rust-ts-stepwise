//! The notions that a program uses: what the success panel lists under *"# You used"*, and what
//! the tests of the levels compare with the column **New** (see *Levels and progression* in
//! `specs.md`).
//!
//! A walk of the syntax tree in the order of the source, each notion noted the first time it is
//! written. A comment is none: it isn't in the tree.

use crate::ast::{Expression, ExpressionKind, Program, Statement, StatementKind};
use crate::builtin::Builtin;
use crate::color::Color;
use crate::lexer::Keyword;

use super::{Notion, Sign};

/// The notions that `program` uses, each once, in the order its source first writes them.
///
/// A reserved word is never a name of the program, which the checker sees to: a call of a
/// built-in function is always that function, and a name that is a color always that color.
pub(crate) fn used_by(program: &Program) -> Vec<Notion> {
    let mut used = Used::default();
    used.block(&program.statements);
    used.0
}

/// The notions found so far, in the order they were found. A list rather than a set: a program
/// uses a few dozen at most, and the order is the one of the source.
#[derive(Default)]
struct Used(Vec<Notion>);

impl Used {
    /// Notes `notion`, unless it is noted already.
    fn note(&mut self, notion: Notion) {
        if !self.0.contains(&notion) {
            self.0.push(notion);
        }
    }

    /// Notes a keyword.
    fn keyword(&mut self, keyword: Keyword) {
        self.note(Notion::Keyword(keyword));
    }

    /// The statements of a block, in order. The tree is never deeper than
    /// [`MAX_DEPTH`](crate::parser::MAX_DEPTH): the recursion is bounded.
    fn block(&mut self, statements: &[Statement]) {
        for statement in statements {
            self.statement(statement);
        }
    }

    /// A statement and the blocks it opens, in the order the source writes them.
    fn statement(&mut self, statement: &Statement) {
        match &statement.kind {
            StatementKind::Let { name: _, value } => {
                self.keyword(Keyword::Let);
                self.note(Notion::Sign(Sign::Assign));
                self.expression(value);
            }
            StatementKind::Assign { name: _, value } => {
                self.note(Notion::Sign(Sign::Assign));
                self.expression(value);
            }
            StatementKind::Break => self.keyword(Keyword::Break),
            StatementKind::Return { value } => {
                self.keyword(Keyword::Return);
                if let Some(value) = value {
                    self.expression(value);
                }
            }
            StatementKind::If {
                branches,
                otherwise,
            } => {
                // The first branch is the `if`, each one after it an `else if`.
                let mut opening = Notion::Keyword(Keyword::If);
                for branch in branches {
                    self.note(opening);
                    opening = Notion::ElseIf;
                    self.expression(&branch.condition);
                    self.block(&branch.body);
                }
                if let Some(otherwise) = otherwise {
                    self.keyword(Keyword::Else);
                    self.block(otherwise);
                }
            }
            StatementKind::While { condition, body } => {
                self.keyword(Keyword::While);
                self.expression(condition);
                self.block(body);
            }
            StatementKind::Repeat { count, body } => {
                self.keyword(Keyword::Repeat);
                self.expression(count);
                self.block(body);
            }
            StatementKind::Function {
                name: _,
                parameters,
                body,
            } => {
                self.keyword(Keyword::Function);
                if !parameters.is_empty() {
                    self.note(Notion::Parameters);
                }
                self.block(body);
            }
            StatementKind::Expression(expression) => self.expression(expression),
        }
    }

    /// An expression, in the order the source writes it: the operator between its two values.
    fn expression(&mut self, expression: &Expression) {
        match &expression.kind {
            ExpressionKind::Number(_) | ExpressionKind::Text(_) => {}
            ExpressionKind::Boolean(true) => self.keyword(Keyword::True),
            ExpressionKind::Boolean(false) => self.keyword(Keyword::False),
            ExpressionKind::Name(name) => {
                if let Some(color) = Color::from_word(&name.text) {
                    self.note(Notion::Color(color));
                }
            }
            ExpressionKind::Call {
                function,
                arguments,
            } => {
                if let Some(builtin) = Builtin::from_word(&function.text) {
                    self.note(Notion::Builtin(builtin));
                }
                for argument in arguments {
                    self.expression(argument);
                }
            }
            ExpressionKind::Unary { operator, operand } => {
                self.note(Notion::from(*operator));
                self.expression(operand);
            }
            ExpressionKind::Binary {
                operator,
                left,
                right,
            } => {
                self.expression(left);
                self.note(Notion::from(*operator));
                self.expression(right);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::parser::{MAX_BLOCK_DEPTH, MAX_DEPTH};
    use crate::program::check;

    /// The notions that `source` uses, as the column **New** writes them.
    fn used(source: &str) -> Vec<String> {
        let checked = check(source).unwrap_or_else(|refused| panic!("{refused:?}"));
        checked.notions().iter().map(ToString::to_string).collect()
    }

    #[test]
    fn a_program_gives_its_notions_once_in_the_order_of_the_source() {
        let source = "\
let doors = 0
while front_is_clear():
    forward()
    if left_is_clear():
        doors = doors + 1
    forward()
print(doors)
";
        assert_eq!(
            used(source),
            [
                "let",
                "=",
                "while",
                "front_is_clear()",
                "forward()",
                "if",
                "left_is_clear()",
                "+",
                "print()",
            ]
        );
    }

    #[test]
    fn a_program_that_does_nothing_uses_nothing() {
        for source in ["", "\n\n", "# Paint the hall\n"] {
            assert_eq!(used(source), [""; 0], "in {source:?}");
        }
    }

    #[test]
    fn a_comment_is_no_notion() {
        assert_eq!(
            used("# Three steps\nforward()  # the first\n"),
            ["forward()"]
        );
    }

    #[test]
    fn an_else_if_is_one_notion_and_an_if_in_an_else_is_not_one() {
        let chain = "\
if front_is(red):
    turn_left()
else if front_is(blue):
    turn_right()
else:
    forward()
";
        assert_eq!(
            used(chain),
            [
                "if",
                "front_is()",
                "red",
                "turn_left()",
                "else if",
                "blue",
                "turn_right()",
                "else",
                "forward()",
            ]
        );
        let nested = "\
if front_is_clear():
    forward()
else:
    if left_is_clear():
        turn_left()
";
        assert_eq!(
            used(nested),
            [
                "if",
                "front_is_clear()",
                "forward()",
                "else",
                "left_is_clear()",
                "turn_left()",
            ]
        );
    }

    #[test]
    fn a_function_uses_parameters_only_when_it_has_some() {
        let without =
            "function turn_around():\n    turn_left()\n    turn_left()\n\nturn_around()\n";
        assert_eq!(used(without), ["function", "turn_left()"]);
        let with = "\
function walk(steps):
    repeat steps:
        forward()
    return steps

walk(3)
";
        assert_eq!(
            used(with),
            ["function", "parameters", "repeat", "forward()", "return"]
        );
    }

    #[test]
    fn the_call_of_a_function_of_the_program_is_no_notion() {
        let source = "function walk():\n    forward()\n\nwalk()\nwalk()\n";
        assert_eq!(used(source), ["function", "forward()"]);
    }

    #[test]
    fn the_values_given_to_a_function_of_the_program_are_walked() {
        let source =
            "function paint(color):\n    start_painting(color)\n    return\n\npaint(red)\n";
        assert_eq!(
            used(source),
            [
                "function",
                "parameters",
                "start_painting()",
                "return",
                "red"
            ]
        );
    }

    /// The deepest blocks, around the deepest value, as a chain of `not` (a value in front of
    /// another) and as a chain of `+` (a tree as deep as it is long): the walk goes down to the
    /// bottom of each, and one level more is refused by the checks, so it is the deepest.
    #[test]
    fn the_deepest_program_gives_its_notions() {
        let blocks = usize::try_from(MAX_BLOCK_DEPTH).unwrap();
        let depth = usize::try_from(MAX_DEPTH).unwrap() - blocks - 2;
        let deepest = |value: &str| {
            let mut lines: Vec<String> = (0..blocks)
                .map(|level| format!("{}if true:", "    ".repeat(level)))
                .collect();
            lines.push(format!("{}print({value})", "    ".repeat(blocks)));
            lines.join("\n")
        };
        let negated = |nots: usize| deepest(&format!("{}true", "not ".repeat(nots)));
        assert!(check(&negated(depth + 1)).is_err(), "not at the limit");
        assert_eq!(used(&negated(depth)), ["if", "true", "print()", "not"]);
        let sum = |terms: usize| deepest(&vec!["1"; terms].join(" + "));
        assert!(check(&sum(depth + 2)).is_err(), "not at the limit");
        assert_eq!(used(&sum(depth + 1)), ["if", "true", "print()", "+"]);
    }

    #[test]
    fn a_text_is_never_a_color() {
        assert_eq!(used("print(\"red\")\n"), ["print()"]);
        assert_eq!(used("print(red)\n"), ["print()", "red"]);
    }

    #[test]
    fn every_operator_is_noted_where_the_source_writes_it() {
        let source = "\
let a = -1
let b = a * 2 / 3 % 4 - 5
while not (a == b or a != b) and true:
    break
if a < b and a <= b and a > b and a >= b or false:
    print(a)
";
        assert_eq!(
            used(source),
            [
                "let", "=", "-", "*", "/", "%", "while", "not", "==", "or", "!=", "and", "true",
                "break", "if", "<", "<=", ">", ">=", "false", "print()",
            ]
        );
    }

    #[test]
    fn the_minus_of_a_value_and_of_a_subtraction_are_one_notion() {
        assert_eq!(used("let a = 3 - 1\nlet b = -a\n"), ["let", "=", "-"]);
    }

    #[test]
    fn a_change_of_a_variable_uses_the_assignment() {
        assert_eq!(used("let count = 0\ncount = 2\n"), ["let", "="]);
        assert_eq!(
            used("let count = 0\nrepeat 2:\n    count = count + 1\n"),
            ["let", "=", "repeat", "+"]
        );
    }

    #[test]
    fn every_built_in_function_is_noted_with_its_arguments_after_it() {
        let source = "\
start_painting(yellow)
repeat 2:
    if here_is(red) and not is_carrying():
        pick_up()
stop_painting()
";
        assert_eq!(
            used(source),
            [
                "start_painting()",
                "yellow",
                "repeat",
                "if",
                "here_is()",
                "red",
                "and",
                "not",
                "is_carrying()",
                "pick_up()",
                "stop_painting()",
            ]
        );
    }
}
