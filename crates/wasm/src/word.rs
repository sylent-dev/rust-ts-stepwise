//! The words of the language, for the interface: the keywords, the words of other languages,
//! the built-in functions and the operators, each list a TypeScript union of the words as they
//! are written (`'let' | 'if' | …`, `'+' | '-' | …`), so that a table of the interface keyed by
//! one of them names every word, and a word added to the core is refused there until it is
//! placed.
//!
//! Each enum is the one of the same name in the core, and each variant the word of the same
//! name: the conversion names them all, and two tests compare what the interface reads with
//! what the core writes, the words then their conversion. The colors have their enum with the
//! world (`world.rs`), and are held by the same tests.
//!
//! The notions of the language, as the column **New** of a goal writes them, are a union built
//! from those (`Notion`), which two tests compare with the core.

use serde::Serialize;
use stepwise_core::{builtin, foreign_word, interpreter, lexer};
use tsify::Tsify;
use wasm_bindgen::prelude::wasm_bindgen;

/// The type of a notion of the language, as the column **New** of a goal writes it and as
/// `newWords()` and `usedWords()` give it (`stepwise_core::notion::Notion`): `#`, `else if`,
/// `parameters`, `=`, a keyword, a built-in function with its parentheses, a color, or the sign
/// of an operator (`and`, `or` and `not` being keywords). A table of the interface keyed by it,
/// written `satisfies Record<Notion, …>`, names every notion. Its declaration is a file of its
/// own, which the tests read too: each notion of the core is a word that it writes between
/// quotes or a word of one of the unions that it is built from, and its other members are those
/// unions.
#[wasm_bindgen(typescript_custom_section)]
const NOTION: &str = include_str!("notion.d.ts");

/// A keyword of the language.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Tsify)]
#[serde(rename_all = "snake_case")]
pub enum Keyword {
    Let,
    If,
    Else,
    While,
    Repeat,
    Break,
    Function,
    Return,
    And,
    Or,
    Not,
    True,
    False,
}

impl From<lexer::Keyword> for Keyword {
    fn from(keyword: lexer::Keyword) -> Self {
        use lexer::Keyword as K;
        match keyword {
            K::Let => Self::Let,
            K::If => Self::If,
            K::Else => Self::Else,
            K::While => Self::While,
            K::Repeat => Self::Repeat,
            K::Break => Self::Break,
            K::Function => Self::Function,
            K::Return => Self::Return,
            K::And => Self::And,
            K::Or => Self::Or,
            K::Not => Self::Not,
            K::True => Self::True,
            K::False => Self::False,
        }
    }
}

/// A word of another language that a learner may write, reserved with a message of its own.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Tsify)]
#[serde(rename_all = "snake_case")]
pub enum ForeignWord {
    Elif,
    Def,
    Var,
    Const,
    For,
    Continue,
    Pass,
    /// `none`, named as in the core, where `None` is already a word of Rust.
    #[serde(rename = "none")]
    NoneWord,
    Null,
}

impl From<foreign_word::ForeignWord> for ForeignWord {
    fn from(word: foreign_word::ForeignWord) -> Self {
        use foreign_word::ForeignWord as W;
        match word {
            W::Elif => Self::Elif,
            W::Def => Self::Def,
            W::Var => Self::Var,
            W::Const => Self::Const,
            W::For => Self::For,
            W::Continue => Self::Continue,
            W::Pass => Self::Pass,
            W::NoneWord => Self::NoneWord,
            W::Null => Self::Null,
        }
    }
}

/// A built-in function, by its name, without its parentheses.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Tsify)]
#[serde(rename_all = "snake_case")]
pub enum Builtin {
    Forward,
    TurnLeft,
    TurnRight,
    StartPainting,
    StopPainting,
    StartErasing,
    StopErasing,
    PickUp,
    Drop,
    FrontIsClear,
    LeftIsClear,
    RightIsClear,
    HereIs,
    FrontIs,
    LeftIs,
    RightIs,
    ItemHere,
    ItemInFront,
    IsCarrying,
    IsPainting,
    IsErasing,
    Print,
}

impl From<builtin::Builtin> for Builtin {
    fn from(function: builtin::Builtin) -> Self {
        use builtin::Builtin as B;
        match function {
            B::Forward => Self::Forward,
            B::TurnLeft => Self::TurnLeft,
            B::TurnRight => Self::TurnRight,
            B::StartPainting => Self::StartPainting,
            B::StopPainting => Self::StopPainting,
            B::StartErasing => Self::StartErasing,
            B::StopErasing => Self::StopErasing,
            B::PickUp => Self::PickUp,
            B::Drop => Self::Drop,
            B::FrontIsClear => Self::FrontIsClear,
            B::LeftIsClear => Self::LeftIsClear,
            B::RightIsClear => Self::RightIsClear,
            B::HereIs => Self::HereIs,
            B::FrontIs => Self::FrontIs,
            B::LeftIs => Self::LeftIs,
            B::RightIs => Self::RightIs,
            B::ItemHere => Self::ItemHere,
            B::ItemInFront => Self::ItemInFront,
            B::IsCarrying => Self::IsCarrying,
            B::IsPainting => Self::IsPainting,
            B::IsErasing => Self::IsErasing,
            B::Print => Self::Print,
        }
    }
}

/// An operator written in front of a value, as it is written.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Tsify)]
pub enum UnaryOperator {
    #[serde(rename = "-")]
    Negate,
    #[serde(rename = "not")]
    Not,
}

impl From<interpreter::UnaryOperator> for UnaryOperator {
    fn from(operator: interpreter::UnaryOperator) -> Self {
        use interpreter::UnaryOperator as U;
        match operator {
            U::Negate => Self::Negate,
            U::Not => Self::Not,
        }
    }
}

/// An operator written between two values, as it is written.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Tsify)]
pub enum BinaryOperator {
    #[serde(rename = "+")]
    Add,
    #[serde(rename = "-")]
    Subtract,
    #[serde(rename = "*")]
    Multiply,
    #[serde(rename = "/")]
    Divide,
    #[serde(rename = "%")]
    Remainder,
    #[serde(rename = "==")]
    Equal,
    #[serde(rename = "!=")]
    NotEqual,
    #[serde(rename = "<")]
    Less,
    #[serde(rename = "<=")]
    LessEqual,
    #[serde(rename = ">")]
    Greater,
    #[serde(rename = ">=")]
    GreaterEqual,
    #[serde(rename = "and")]
    And,
    #[serde(rename = "or")]
    Or,
}

impl From<interpreter::BinaryOperator> for BinaryOperator {
    fn from(operator: interpreter::BinaryOperator) -> Self {
        use interpreter::BinaryOperator as B;
        match operator {
            B::Add => Self::Add,
            B::Subtract => Self::Subtract,
            B::Multiply => Self::Multiply,
            B::Divide => Self::Divide,
            B::Remainder => Self::Remainder,
            B::Equal => Self::Equal,
            B::NotEqual => Self::NotEqual,
            B::Less => Self::Less,
            B::LessEqual => Self::LessEqual,
            B::Greater => Self::Greater,
            B::GreaterEqual => Self::GreaterEqual,
            B::And => Self::And,
            B::Or => Self::Or,
        }
    }
}

#[cfg(test)]
mod tests {
    use stepwise_core::notion::{Notion, Sign};
    use stepwise_core::{builtin, color, foreign_word, interpreter, lexer};
    use tsify::Tsify;

    use super::{BinaryOperator, Builtin, ForeignWord, Keyword, UnaryOperator};
    use crate::world::Color;

    /// The words of a TypeScript union of texts, in its order: what its declaration holds
    /// between quotes.
    fn union(declaration: &str) -> Vec<&str> {
        declaration.split('"').skip(1).step_by(2).collect()
    }

    /// The interface reads a word by the name that `serde` gives its variant, which is also
    /// the one of its TypeScript type: each list must be the one of the core, word for word
    /// and in its order.
    #[test]
    fn each_union_holds_the_words_of_the_core_as_they_are_written() {
        assert_eq!(
            union(Keyword::DECL),
            lexer::Keyword::ALL.map(lexer::Keyword::as_str)
        );
        assert_eq!(
            union(ForeignWord::DECL),
            foreign_word::ForeignWord::ALL.map(foreign_word::ForeignWord::as_str)
        );
        assert_eq!(
            union(Builtin::DECL),
            builtin::Builtin::ALL.map(builtin::Builtin::as_str)
        );
        assert_eq!(
            union(Color::DECL),
            color::Color::ALL.map(color::Color::as_str)
        );
        assert_eq!(
            union(UnaryOperator::DECL),
            interpreter::UnaryOperator::ALL.map(interpreter::UnaryOperator::as_str)
        );
        assert_eq!(
            union(BinaryOperator::DECL),
            interpreter::BinaryOperator::ALL.map(interpreter::BinaryOperator::as_str)
        );
    }

    /// A conversion that names every word may still cross two of them. The unions are in the
    /// order of the core (the test above): a word that keeps its rank through its conversion
    /// is then the variant written the same.
    #[test]
    fn each_word_of_the_core_becomes_the_variant_written_the_same() {
        for (rank, word) in lexer::Keyword::ALL.into_iter().enumerate() {
            assert_eq!(Keyword::from(word) as usize, rank, "{word:?}");
        }
        for (rank, word) in foreign_word::ForeignWord::ALL.into_iter().enumerate() {
            assert_eq!(ForeignWord::from(word) as usize, rank, "{word:?}");
        }
        for (rank, word) in builtin::Builtin::ALL.into_iter().enumerate() {
            assert_eq!(Builtin::from(word) as usize, rank, "{word:?}");
        }
        for (rank, word) in color::Color::ALL.into_iter().enumerate() {
            assert_eq!(Color::from(word) as usize, rank, "{word:?}");
        }
        for (rank, operator) in interpreter::UnaryOperator::ALL.into_iter().enumerate() {
            assert_eq!(UnaryOperator::from(operator) as usize, rank, "{operator:?}");
        }
        for (rank, operator) in interpreter::BinaryOperator::ALL.into_iter().enumerate() {
            assert_eq!(
                BinaryOperator::from(operator) as usize,
                rank,
                "{operator:?}"
            );
        }
    }

    /// The declaration of the type `Notion`, which the module writes.
    const NOTION: &str = include_str!("notion.d.ts");

    /// The members of the type `Notion`, one a line, as its declaration writes them after its
    /// doc comment, which TypeScript doesn't read: nothing if it no longer declares the type.
    fn notion_members() -> Vec<&'static str> {
        NOTION
            .split_once("export type Notion =")
            .map_or("", |(_, members)| members)
            .lines()
            .map(|line| line.trim().trim_end_matches(';'))
            .filter(|line| !line.is_empty())
            .collect()
    }

    /// The members of the type `Notion` built from the unions of the bridge, as its
    /// declaration writes them.
    const BUILT_MEMBERS: [&str; 4] = [
        "| Keyword",
        "| `${Builtin}()`",
        "| Color",
        "| Exclude<BinaryOperator | UnaryOperator, Keyword>",
    ];

    /// How the type `Notion` writes `notion`: a word that its members write between quotes,
    /// read from them, or a word of the union of the bridge that a member of it is built from
    /// (`BUILT_MEMBERS`). Each variant is named, so that a notion added to a list of the core is
    /// refused here until the declaration writes it; a new kind of notion joins the list of the
    /// test below too.
    fn written_by_the_type(notion: Notion) -> Option<String> {
        let keywords = union(Keyword::DECL);
        let among = |words: &[&str], word: &str| words.contains(&word).then(|| word.to_owned());
        match notion {
            Notion::Comment | Notion::ElseIf | Notion::Parameters | Notion::Sign(Sign::Assign) => {
                among(&union(&notion_members().join(" ")), &notion.to_string())
            }
            Notion::Keyword(keyword) => among(&keywords, keyword.as_str()),
            Notion::Builtin(function) => {
                among(&union(Builtin::DECL), function.as_str()).map(|name| format!("{name}()"))
            }
            Notion::Color(color) => among(&union(Color::DECL), color.as_str()),
            Notion::Sign(sign) => {
                let operators: Vec<_> = union(BinaryOperator::DECL)
                    .into_iter()
                    .chain(union(UnaryOperator::DECL))
                    .filter(|operator| !keywords.contains(operator))
                    .collect();
                among(&operators, sign.as_str())
            }
        }
    }

    #[test]
    fn the_type_notion_is_built_from_the_unions_of_the_bridge() {
        let members = notion_members();
        for member in BUILT_MEMBERS {
            assert!(members.contains(&member), "{member}");
        }
        // Nothing else, which would widen it: `| string` would make every table keyed by it
        // name nothing.
        for member in members {
            let quoted = member
                .strip_prefix("| \"")
                .is_some_and(|word| word.ends_with('"'));
            assert!(quoted || BUILT_MEMBERS.contains(&member), "{member}");
        }
    }

    /// The interface reads the words of the column **New** as the type `Notion`, which keys
    /// the table of their places in the manual: it must write each notion of the core as the
    /// core does.
    #[test]
    fn the_type_notion_writes_each_notion_of_the_core() {
        // Every notion of the core, as `every_notion` lists them in its tests: a new kind of
        // notion joins both lists.
        let mut notions = vec![Notion::Comment, Notion::ElseIf, Notion::Parameters];
        notions.extend(lexer::Keyword::ALL.map(Notion::Keyword));
        notions.extend(builtin::Builtin::ALL.map(Notion::Builtin));
        notions.extend(color::Color::ALL.map(Notion::Color));
        notions.extend(Sign::ALL.map(Notion::Sign));
        for notion in notions {
            assert_eq!(
                written_by_the_type(notion),
                Some(notion.to_string()),
                "{notion:?}"
            );
        }
    }

    #[test]
    fn the_words_of_a_union_are_what_it_holds_between_quotes() {
        assert_eq!(
            union(r#"export type Side = "left" | "right";"#),
            ["left", "right"]
        );
    }
}
