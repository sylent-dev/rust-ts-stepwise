// What an error of the checks says (see An error in docs/design-system.md): its family, then two
// sentences, what happened in this program, then the rule, true of every program. The core gives
// an error as a code with its values (crates/wasm/src/check.rs), never as a sentence; its sentences
// are the messages of locales/en/errors.ftl, which this module names and gives their values, and
// its family a name of the language, never translated (error-family.ts). The errors while running
// have theirs too (runtime-error-text.ts), their messages named as these.

import type {
	ForeignWord,
	ProgramError,
	ProgramErrorKind,
	RuntimeErrorKind,
	Span
} from '#lib/core/core.ts';
import { type MessageArguments, t } from '#lib/i18n.ts';
import type { ErrorFamily } from './error-family.ts';

/** What an error says: its family, then its two sentences. */
export interface ErrorText {
	/**
	 * Its family, written before the sentence in extra-bold, in the red of an error:
	 * `TypeError`. A mistake of the core has none.
	 */
	readonly family?: ErrorFamily;
	/** What happened in this program, written in extra-bold: `paint_side takes 1 value, not 2.` */
	readonly title: string;
	/** The rule, true of every program: `A call gives one value for each parameter…` */
	readonly rule: string;
}

/** The code of an error of the checks. */
type ErrorCode = ProgramErrorKind['code'];

/** The error of each code, with the values it carries. */
type KindOf = { [C in ErrorCode]: Extract<ProgramErrorKind, { code: C }> };

/**
 * What the messages of an error are about: its code, or for a word of another language, the
 * word. The codes of the errors while running are subjects too: no code is one of both kinds
 * (tested with the bridge, core/run.spec.ts).
 */
export type ErrorSubject = CheckErrorSubject | RuntimeErrorKind['code'];

/** What the messages of an error of the checks are about. */
export type CheckErrorSubject = Exclude<ErrorCode, 'foreign-word'> | `foreign-word-${ForeignWord}`;

/** The two parts of what an error says, each a message. */
export const ERROR_PARTS = ['title', 'rule'] as const;

/** A part of what an error says. */
export type ErrorPart = (typeof ERROR_PARTS)[number];

/** The name of the message that holds a part of an error: `error-unknown-name-title`. */
export function errorMessage(subject: ErrorSubject, part: ErrorPart): string {
	return `error-${subject}-${part}`;
}

/**
 * Each word of another language has its own two sentences, which show the way of Stepwise
 * (`elif` is written `else if`): with the signs of other languages (`&&`), the one exception to
 * the rule that an error suggests nothing (see Names in specs.md). A word added to the core is
 * refused here until it is placed.
 */
const FOREIGN_WORDS = {
	elif: 'foreign-word-elif',
	def: 'foreign-word-def',
	var: 'foreign-word-var',
	const: 'foreign-word-const',
	for: 'foreign-word-for',
	continue: 'foreign-word-continue',
	pass: 'foreign-word-pass',
	none: 'foreign-word-none',
	null: 'foreign-word-null'
} satisfies { [W in ForeignWord]: `foreign-word-${W}` };

/** No value: the message says what happened without a name nor a number. */
function none(): MessageArguments {
	return {};
}

/** The name that the error is about. */
function named({ name }: { name: string }): MessageArguments {
	return { name };
}

/**
 * How a character that the code refuses shows in the editor, which draws it as it is, so that its
 * title never quotes a blank or nothing between its quotes: `hidden`, one that shows nothing, such
 * as a zero-width space, the mark of the order of the bytes, a selector of an emoji (any that no
 * software draws, `Default_Ignorable_Code_Point`) or a control character; `blank`, a blank
 * character other than the space, such as a non-breaking space pasted from a document; `seen`, any
 * other. The hidden ones first: a form feed and a line separator are blank too, but no space.
 */
function lookOf(character: string): 'blank' | 'hidden' | 'seen' {
	if (/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]/u.test(character)) {
		return 'hidden';
	}
	if (/\p{White_Space}/u.test(character)) return 'blank';
	return 'seen';
}

/** The line of a place that the error keeps: the line of a `let` or of a definition. */
function lineOf(span: Span): number {
	return span.line;
}

/**
 * The values that the messages of each error take, by its code: every value the core gives,
 * a place by its line. A code added to the core is refused here until it is placed, and the
 * test of the messages then asks for its two sentences.
 *
 * Annotated rather than `satisfies`: `valuesOf` calls the function of a code only when the type
 * of the table is the mapped type itself, which ties each code to the error that carries it; with
 * `satisfies`, the table keeps the type of its object, and the call is refused. A code missing or
 * one too many is refused all the same.
 */
const VALUES: { [C in ErrorCode]: (kind: KindOf[C]) => MessageArguments } = {
	// The characters of the source: the lexer.
	tab: none,
	'wrong-indent': ({ found, below, above }) => ({ found, below, above }),
	'unclosed-text': none,
	'unknown-escape': ({ escape }) => ({ escape }),
	'single-quote': none,
	'number-too-large': ({ limit }) => ({ limit }),
	'name-starts-with-digit': ({ word }) => ({ word }),
	'symbol-for-keyword': ({ symbol, keyword }) => ({ symbol, keyword }),
	'unexpected-character': ({ character }) => ({ character, look: lookOf(character) }),

	// The order of its words: the parser.
	'expected-value': none,
	'trailing-comma': none,
	'not-after-operator': none,
	'unexpected-token': none,
	'unclosed-paren': none,
	'unmatched-paren': none,
	'assign-in-expression': none,
	'chained-comparison': none,
	'foreign-word': ({ word }) => ({ word }),
	'expected-name': none,
	'keyword-as-name': ({ keyword }) => ({ keyword }),
	'expected-equal': none,
	'unexpected-indent': none,
	'expected-colon': none,
	'after-colon': none,
	'empty-block': none,
	'comment-only-block': none,
	'else-without-if': none,
	'else-after-else': none,
	'expected-function-name': none,
	'expected-parentheses': none,
	'invalid-parameter': none,
	'expression-too-deep': ({ limit }) => ({ limit }),
	'blocks-too-deep': ({ limit }) => ({ limit }),

	// Its names and its structure: the checker.
	'break-outside-loop': none,
	'return-outside-function': none,
	'nested-function': none,
	'not-snake-case': named,
	'reserved-name': ({ word, belongsTo }) => ({ word, belongsTo }),
	'duplicate-parameter': named,
	'unknown-name': named,
	'undeclared-variable-changed': named,
	'variable-before-let': ({ name, declared }) => ({ name, declared: lineOf(declared) }),
	'variable-after-block': ({ name, declared }) => ({ name, declared: lineOf(declared) }),
	'main-variable-in-function': named,
	'already-declared': ({ name, first }) => ({ name, first: lineOf(first) }),
	'duplicate-function': ({ name, first }) => ({ name, first: lineOf(first) }),
	'name-of-function': ({ name, defined }) => ({ name, defined: lineOf(defined) }),
	'called-before-definition': ({ name, defined }) => ({ name, defined: lineOf(defined) }),
	'wrong-value-count': ({ name, expected, given }) => ({ name, expected, given }),
	'function-without-parentheses': named,
	'variable-called': named,
	'unknown-function': named,
	'expression-alone': none
};

/**
 * The family of each error of the checks, as Python would name it: a sign out of place is a
 * `SyntaxError`, a call with too many values a `TypeError`, as in Python, even if the checks find
 * it before running. A code added to the core is refused here until it is placed. The tests hold
 * its place in the manual in the part of its family (manual/error-places.ts).
 */
export const CHECK_ERROR_FAMILIES = {
	// The characters of the source: the lexer.
	tab: 'IndentationError',
	'wrong-indent': 'IndentationError',
	'unclosed-text': 'SyntaxError',
	'unknown-escape': 'SyntaxError',
	'single-quote': 'SyntaxError',
	'number-too-large': 'ValueError',
	'name-starts-with-digit': 'SyntaxError',
	'symbol-for-keyword': 'SyntaxError',
	'unexpected-character': 'SyntaxError',

	// The order of its words: the parser.
	'expected-value': 'SyntaxError',
	'trailing-comma': 'SyntaxError',
	'not-after-operator': 'SyntaxError',
	'unexpected-token': 'SyntaxError',
	'unclosed-paren': 'SyntaxError',
	'unmatched-paren': 'SyntaxError',
	'assign-in-expression': 'SyntaxError',
	'chained-comparison': 'SyntaxError',
	'foreign-word': 'SyntaxError',
	'expected-name': 'SyntaxError',
	'keyword-as-name': 'SyntaxError',
	'expected-equal': 'SyntaxError',
	'unexpected-indent': 'IndentationError',
	'expected-colon': 'SyntaxError',
	'after-colon': 'SyntaxError',
	'empty-block': 'IndentationError',
	'comment-only-block': 'IndentationError',
	'else-without-if': 'SyntaxError',
	'else-after-else': 'SyntaxError',
	'expected-function-name': 'SyntaxError',
	'expected-parentheses': 'SyntaxError',
	'invalid-parameter': 'SyntaxError',
	'expression-too-deep': 'SyntaxError',
	'blocks-too-deep': 'SyntaxError',

	// Its names and its structure: the checker.
	'break-outside-loop': 'SyntaxError',
	'return-outside-function': 'SyntaxError',
	'nested-function': 'SyntaxError',
	'not-snake-case': 'NameError',
	'reserved-name': 'NameError',
	'duplicate-parameter': 'NameError',
	'unknown-name': 'NameError',
	'undeclared-variable-changed': 'NameError',
	'variable-before-let': 'NameError',
	'variable-after-block': 'NameError',
	'main-variable-in-function': 'NameError',
	'already-declared': 'NameError',
	'duplicate-function': 'NameError',
	'name-of-function': 'NameError',
	'called-before-definition': 'NameError',
	'wrong-value-count': 'TypeError',
	'function-without-parentheses': 'TypeError',
	'variable-called': 'TypeError',
	'unknown-function': 'NameError',
	'expression-alone': 'SyntaxError'
} satisfies Record<ErrorCode, ErrorFamily>;

/** The families of the errors that the checks find, before running: *Errors* says them so. */
export const FAMILIES_BEFORE_RUNNING: ReadonlySet<ErrorFamily> = new Set(
	Object.values(CHECK_ERROR_FAMILIES)
);

/** Whether a text is the code of an error of the checks. */
function isErrorCode(code: string): code is ErrorCode {
	return Object.hasOwn(VALUES, code);
}

/**
 * Every subject that an error of the checks may have, each with its two messages; those of the
 * errors while running are `RUNTIME_ERROR_SUBJECTS`.
 */
export const ERROR_SUBJECTS: readonly ErrorSubject[] = [
	...Object.keys(VALUES)
		.filter(isErrorCode)
		.filter((code) => code !== 'foreign-word'),
	...Object.values(FOREIGN_WORDS)
];

/**
 * What the messages of an error of the checks are about: its code, or for a word of another
 * language, the word. The place of the error in the manual is keyed by it too
 * (manual/error-places.ts).
 */
export function errorSubject(kind: ProgramErrorKind): CheckErrorSubject {
	return kind.code === 'foreign-word' ? FOREIGN_WORDS[kind.word] : kind.code;
}

/** The values of the messages of an error, by the table of its code. */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- `C` ties the code of the error to the function of its code, so that the table is called without `as`
function valuesOf<C extends ErrorCode>(kind: KindOf[C]): MessageArguments {
	const code: C = kind.code;
	return VALUES[code](kind);
}

/**
 * The family and the two sentences of an error of the checks. Besides the values of its code, each
 * message may write the line of the error (`$line`).
 */
export function errorText(error: ProgramError): ErrorText {
	const subject = errorSubject(error.kind);
	const values = { line: error.span.line, ...valuesOf(error.kind) };
	return {
		family: CHECK_ERROR_FAMILIES[error.kind.code],
		title: t(errorMessage(subject, 'title'), values),
		rule: t(errorMessage(subject, 'rule'), values)
	};
}
