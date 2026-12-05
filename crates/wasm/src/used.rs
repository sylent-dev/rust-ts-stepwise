//! The words of the language that a program uses, for the interface (see *Levels and
//! progression* in `specs.md`): what the success panel of a level lists under *"# You used"*.

use stepwise_core::program;
use wasm_bindgen::prelude::wasm_bindgen;

/// The words of the language that `source` uses, as the column **New** of a goal writes them
/// (`forward()`, `else if`, `+`, `parameters`), each once, in the order the source first writes
/// them; a comment is none. Nothing for a source that the checks refuse, which never runs.
#[wasm_bindgen(js_name = usedWords)]
#[must_use]
pub fn used_words(source: &str) -> Vec<String> {
    program::check(source).map_or_else(
        |_| Vec::new(),
        |checked| checked.notions().iter().map(ToString::to_string).collect(),
    )
}

#[cfg(test)]
mod tests {
    use super::used_words;

    #[test]
    fn a_program_gives_its_words_as_the_column_new_writes_them() {
        let source = "\
# The square
function side(length):
    repeat length:
        forward()
    turn_right()

if front_is(red):
    side(3)
else if front_is_clear():
    side(2)
";
        assert_eq!(
            used_words(source),
            [
                "function",
                "parameters",
                "repeat",
                "forward()",
                "turn_right()",
                "if",
                "front_is()",
                "red",
                "else if",
                "front_is_clear()",
            ]
        );
    }

    #[test]
    fn a_source_that_the_checks_refuse_uses_nothing() {
        for source in ["forward(\n", "foward()\n", "repeat 3:\nforward()\n"] {
            assert_eq!(used_words(source), [""; 0], "in {source:?}");
        }
    }
}
