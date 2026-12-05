//! The notions of the language that a level brings, listed in the column **New** of its goal
//! (see *Level screen* in `specs.md`): its keywords, its built-in functions, its colors, its
//! signs, the comment, and the parameters of a function, which no word writes. One closed list,
//! so that a word mistyped in a level file is refused, and what a program uses can be told in the
//! same words. Each is written as a text of a level writes its code: a built-in function with its
//! parentheses, `forward()`; a keyword alone, `while`.

mod used;

pub(crate) use used::used_by;

use std::fmt;

use crate::ast::{BinaryOperator, UnaryOperator};
use crate::builtin::Builtin;
use crate::color::Color;
use crate::lexer::Keyword;
use crate::word_enum::word_enum;

word_enum! {
    /// A sign of the language: `=`, which declares or changes a variable, and the operators
    /// written with signs. `and`, `or` and `not` are keywords.
    pub enum Sign {
        /// `=`
        Assign => "=",
        /// `+`
        Plus => "+",
        /// `-`, which subtracts, or gives the opposite of a value.
        Minus => "-",
        /// `*`
        Star => "*",
        /// `/`
        Slash => "/",
        /// `%`
        Percent => "%",
        /// `==`
        EqualEqual => "==",
        /// `!=`
        NotEqual => "!=",
        /// `<`
        Less => "<",
        /// `<=`
        LessEqual => "<=",
        /// `>`
        Greater => ">",
        /// `>=`
        GreaterEqual => ">=",
    }
}

/// A notion of the language, as the column **New** names it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Notion {
    /// `#`, which starts a comment.
    Comment,
    /// A keyword, `while`.
    Keyword(Keyword),
    /// `else if`, two keywords that go together.
    ElseIf,
    /// A built-in function, written with its parentheses: `forward()`.
    Builtin(Builtin),
    /// A color, `red`.
    Color(Color),
    /// A sign, `+`.
    Sign(Sign),
    /// The parameters of a function, which no word writes: `parameters`.
    Parameters,
}

/// How [`Notion::Comment`] is written.
const COMMENT: &str = "#";

/// How [`Notion::ElseIf`] is written.
const ELSE_IF: &str = "else if";

/// How [`Notion::Parameters`] is written.
const PARAMETERS: &str = "parameters";

impl Notion {
    /// The notion written `text`, as [`fmt::Display`] writes it, if it is one: a built-in
    /// function with its parentheses (`forward()`, never `forward`), the others as a program
    /// writes them, with one space in `else if`.
    #[must_use]
    pub fn from_text(text: &str) -> Option<Self> {
        match text {
            COMMENT => Some(Self::Comment),
            ELSE_IF => Some(Self::ElseIf),
            PARAMETERS => Some(Self::Parameters),
            _ => {
                if let Some(name) = text.strip_suffix("()") {
                    Builtin::from_word(name).map(Self::Builtin)
                } else {
                    Keyword::from_word(text)
                        .map(Self::Keyword)
                        .or_else(|| Color::from_word(text).map(Self::Color))
                        .or_else(|| Sign::from_word(text).map(Self::Sign))
                }
            }
        }
    }
}

/// The notion of an operator written between two values: a sign, or `and` and `or`.
impl From<BinaryOperator> for Notion {
    fn from(operator: BinaryOperator) -> Self {
        match operator {
            BinaryOperator::Add => Self::Sign(Sign::Plus),
            BinaryOperator::Subtract => Self::Sign(Sign::Minus),
            BinaryOperator::Multiply => Self::Sign(Sign::Star),
            BinaryOperator::Divide => Self::Sign(Sign::Slash),
            BinaryOperator::Remainder => Self::Sign(Sign::Percent),
            BinaryOperator::Equal => Self::Sign(Sign::EqualEqual),
            BinaryOperator::NotEqual => Self::Sign(Sign::NotEqual),
            BinaryOperator::Less => Self::Sign(Sign::Less),
            BinaryOperator::LessEqual => Self::Sign(Sign::LessEqual),
            BinaryOperator::Greater => Self::Sign(Sign::Greater),
            BinaryOperator::GreaterEqual => Self::Sign(Sign::GreaterEqual),
            BinaryOperator::And => Self::Keyword(Keyword::And),
            BinaryOperator::Or => Self::Keyword(Keyword::Or),
        }
    }
}

/// The notion of an operator written in front of a value: the `-` of a subtraction too, and
/// `not`.
impl From<UnaryOperator> for Notion {
    fn from(operator: UnaryOperator) -> Self {
        match operator {
            UnaryOperator::Negate => Self::Sign(Sign::Minus),
            UnaryOperator::Not => Self::Keyword(Keyword::Not),
        }
    }
}

impl fmt::Display for Notion {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Comment => f.write_str(COMMENT),
            Self::Keyword(keyword) => f.write_str(keyword.as_str()),
            Self::ElseIf => f.write_str(ELSE_IF),
            Self::Builtin(function) => write!(f, "{}()", function.as_str()),
            Self::Color(color) => f.write_str(color.as_str()),
            Self::Sign(sign) => f.write_str(sign.as_str()),
            Self::Parameters => f.write_str(PARAMETERS),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{Notion, Sign};
    use crate::builtin::Builtin;
    use crate::color::Color;
    use crate::interpreter::{BinaryOperator, UnaryOperator};
    use crate::lexer::Keyword;

    /// Every notion of the language, each list in its order.
    fn every_notion() -> Vec<Notion> {
        let mut notions = vec![Notion::Comment, Notion::ElseIf, Notion::Parameters];
        notions.extend(Keyword::ALL.map(Notion::Keyword));
        notions.extend(Builtin::ALL.map(Notion::Builtin));
        notions.extend(Color::ALL.map(Notion::Color));
        notions.extend(Sign::ALL.map(Notion::Sign));
        notions
    }

    #[test]
    fn every_notion_reads_back_from_its_text() {
        for notion in every_notion() {
            assert_eq!(Notion::from_text(&notion.to_string()), Some(notion));
        }
    }

    #[test]
    fn the_notions_are_written_as_a_text_of_a_level_writes_code() {
        let texts = [
            "#",
            "if",
            "else if",
            "forward()",
            "print()",
            "red",
            "=",
            "==",
            "parameters",
        ];
        for text in texts {
            let notion = Notion::from_text(text).unwrap_or_else(|| panic!("`{text}`"));
            assert_eq!(notion.to_string(), text);
        }
    }

    #[test]
    fn no_two_notions_are_written_the_same() {
        let mut texts: Vec<_> = every_notion().iter().map(ToString::to_string).collect();
        let count = texts.len();
        texts.sort();
        texts.dedup();
        assert_eq!(texts.len(), count);
    }

    #[test]
    fn each_operator_is_the_notion_of_its_text() {
        for operator in BinaryOperator::ALL {
            assert_eq!(
                Some(Notion::from(operator)),
                Notion::from_text(operator.as_str()),
                "`{}`",
                operator.as_str()
            );
        }
        for operator in UnaryOperator::ALL {
            assert_eq!(
                Some(Notion::from(operator)),
                Notion::from_text(operator.as_str()),
                "`{}`",
                operator.as_str()
            );
        }
    }

    #[test]
    fn every_operator_is_a_notion() {
        let operators = BinaryOperator::ALL
            .map(BinaryOperator::as_str)
            .into_iter()
            .chain(UnaryOperator::ALL.map(UnaryOperator::as_str));
        for operator in operators {
            assert!(Notion::from_text(operator).is_some(), "`{operator}`");
        }
    }

    /// A sign that no operator writes would be a notion of nothing, but `=`.
    #[test]
    fn every_sign_is_an_operator_or_the_assignment() {
        let operators: Vec<_> = BinaryOperator::ALL
            .map(BinaryOperator::as_str)
            .into_iter()
            .chain(UnaryOperator::ALL.map(UnaryOperator::as_str))
            .collect();
        for sign in Sign::ALL {
            assert!(
                sign == Sign::Assign || operators.contains(&sign.as_str()),
                "`{}`",
                sign.as_str()
            );
        }
    }

    #[test]
    fn another_text_is_no_notion() {
        let texts = [
            "",
            "forward",
            "foward()",
            "forward( )",
            "else  if",
            "elif",
            "If",
            "green",
            "+=",
            "parameter",
            "Run",
            " while",
        ];
        for text in texts {
            assert_eq!(Notion::from_text(text), None, "`{text}`");
        }
    }
}
