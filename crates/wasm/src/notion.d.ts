/**
 * A notion of the language, as the column **New** of a goal writes it: `#`, `else if`,
 * `parameters`, `=`, a keyword, a built-in function with its parentheses (`forward()`), a color,
 * or the sign of an operator (`+`, `==`).
 */
export type Notion =
    | "#"
    | "else if"
    | "parameters"
    | "="
    | Keyword
    | `${Builtin}()`
    | Color
    | Exclude<BinaryOperator | UnaryOperator, Keyword>;
