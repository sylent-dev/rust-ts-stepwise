// The place of each error in the manual (see Manual and Error handling in specs.md): its entry of
// *Errors*, or else the part of its family, which the link of an error opens, in the console and in
// the bubble of the editor. Keyed by the subjects of the messages of the errors, those of the checks
// and those of a run (errors/error-text.ts), so that an error added to the core is refused here
// until it has its place. The places are written as a level file writes its own, as the address of
// the manual writes them after `/manual/`; the tests check that each exists, that the example of
// each entry of *Errors* leads to that entry, and that each entry is the place of an error.

import type {
	ProgramError,
	ProgramErrorKind,
	RuntimeError,
	RuntimeErrorKind,
	ValueType
} from '#lib/core/core.ts';
import { ERROR_FAMILIES } from '#lib/errors/error-family.ts';
import { errorSubject, type ErrorSubject } from '#lib/errors/error-text.ts';
import { placeOf, type ManualPlace } from './manual-link.ts';
import { anchorOf } from './manual-section.ts';

/**
 * The place of each error, by the subject of its messages, in the order of the tables of the
 * messages. The internal error, a mistake of the core, never one of the program, has none, as it
 * has no family.
 */
export const ERROR_PLACES = {
	// The characters of the source: the lexer.
	tab: 'errors#tab',
	'wrong-indent': 'errors#wrong-indentation',
	'unclosed-text': 'errors#syntaxerror',
	'unknown-escape': 'errors#syntaxerror',
	'single-quote': 'errors#syntaxerror',
	'number-too-large': 'errors#valueerror',
	'name-starts-with-digit': 'errors#syntaxerror',
	// `&&` for `and`: a sign of another language, which the second sentence writes as Stepwise does.
	'symbol-for-keyword': 'errors#another-language',
	'unexpected-character': 'errors#syntaxerror',

	// The order of its words: the parser.
	'expected-value': 'errors#syntaxerror',
	'trailing-comma': 'errors#syntaxerror',
	'not-after-operator': 'errors#syntaxerror',
	'unexpected-token': 'errors#syntaxerror',
	'unclosed-paren': 'errors#unclosed-parenthesis',
	'unmatched-paren': 'errors#syntaxerror',
	'assign-in-expression': 'errors#single-equals',
	'chained-comparison': 'errors#syntaxerror',
	'expected-name': 'errors#syntaxerror',
	'keyword-as-name': 'errors#syntaxerror',
	'expected-equal': 'errors#syntaxerror',
	'unexpected-indent': 'errors#indentationerror',
	'expected-colon': 'errors#missing-colon',
	'after-colon': 'errors#syntaxerror',
	'empty-block': 'errors#empty-block',
	// A block of comments alone is empty too, as the entry says.
	'comment-only-block': 'errors#empty-block',
	'else-without-if': 'errors#else-without-if',
	'else-after-else': 'errors#syntaxerror',
	'expected-function-name': 'errors#syntaxerror',
	'expected-parentheses': 'errors#syntaxerror',
	'invalid-parameter': 'errors#syntaxerror',
	'expression-too-deep': 'errors#syntaxerror',
	'blocks-too-deep': 'errors#syntaxerror',

	// Each word of another language, which the second sentence of its error writes as Stepwise does.
	'foreign-word-elif': 'errors#another-language',
	'foreign-word-def': 'errors#another-language',
	'foreign-word-var': 'errors#another-language',
	'foreign-word-const': 'errors#another-language',
	'foreign-word-for': 'errors#another-language',
	'foreign-word-continue': 'errors#another-language',
	'foreign-word-pass': 'errors#another-language',
	'foreign-word-none': 'errors#another-language',
	'foreign-word-null': 'errors#another-language',

	// Its names and its structure: the checker.
	'break-outside-loop': 'errors#syntaxerror',
	'return-outside-function': 'errors#syntaxerror',
	'nested-function': 'errors#syntaxerror',
	'not-snake-case': 'errors#not-snake-case',
	'reserved-name': 'errors#nameerror',
	'duplicate-parameter': 'errors#nameerror',
	'unknown-name': 'errors#misspelled-name',
	'undeclared-variable-changed': 'errors#nameerror',
	'variable-before-let': 'errors#used-before-let',
	'variable-after-block': 'errors#used-after-block',
	'main-variable-in-function': 'errors#nameerror',
	'already-declared': 'errors#nameerror',
	'duplicate-function': 'errors#nameerror',
	'name-of-function': 'errors#nameerror',
	'called-before-definition': 'errors#call-above-function',
	'wrong-value-count': 'errors#wrong-number-of-values',
	'function-without-parentheses': 'errors#missing-parentheses',
	'variable-called': 'errors#typeerror',
	// `foward()`: a name misspelled, as a variable's.
	'unknown-function': 'errors#misspelled-name',
	'expression-alone': 'errors#syntaxerror',

	// While running: the values a statement or an operator refuses.
	'condition-not-boolean': 'errors#condition-not-boolean',
	'repeat-count-not-number': 'errors#typeerror',
	'negative-repeat-count': 'errors#valueerror',
	'unary-operand': 'errors#typeerror',
	// Every operator but `+` between a text and a number (`binaryOperandsPlace`).
	'binary-operands': 'errors#typeerror',
	'logic-operand': 'errors#typeerror',
	'division-by-zero': 'errors#division-by-zero',
	overflow: 'errors#valueerror',
	'text-too-long': 'errors#valueerror',

	// The calls.
	'no-value': 'errors#typeerror',
	'too-many-calls': 'errors#endless-recursion',

	// What the robot can't do.
	bump: 'errors#wall-in-the-way',
	'already-carrying': 'errors#already-carrying',
	'no-item-here': 'errors#nothing-to-pick-up',
	'not-carrying': 'errors#roboterror',
	'item-already-here': 'errors#roboterror',
	'value-not-color': 'errors#typeerror',

	// What `print` can't write.
	'line-too-long': 'errors#valueerror',

	// A mistake of the core.
	internal: undefined
} as const satisfies Record<ErrorSubject, string | undefined>;

/**
 * The entry of `+` between a text and a number, the one value of `binary-operands` that has an
 * entry of its own: `"Distance: " + distance`.
 */
export const TEXT_PLUS_NUMBER = 'errors#text-plus-number';

/** The place of the advice of a long line, which the bubble of the editor links to. */
export const LONG_LINE_PLACE = 'conventions#short-lines';

/** Whether two values are a text and a number, in either order. */
function textAndNumber(left: ValueType, right: ValueType): boolean {
	const both = new Set([left, right]);
	return both.size === 2 && both.has('text') && both.has('number');
}

/** The place of two values that an operator refuses: `+` between a text and a number has its own. */
function binaryOperandsPlace({
	operator,
	left,
	right
}: Extract<RuntimeErrorKind, { code: 'binary-operands' }>): string {
	return operator === '+' && textAndNumber(left, right)
		? TEXT_PLUS_NUMBER
		: ERROR_PLACES['binary-operands'];
}

/** The place of the manual that explains an error of the checks. */
export function checkErrorPlace({ kind }: ProgramError): ManualPlace {
	return placeOf(ERROR_PLACES[errorSubject(kind)]);
}

/**
 * The place of the manual that explains an error that stopped a program; nothing for a mistake of
 * the core, which the program didn't make.
 */
export function runtimeErrorPlace({ kind }: RuntimeError): ManualPlace | undefined {
	const written =
		kind.code === 'binary-operands' ? binaryOperandsPlace(kind) : ERROR_PLACES[kind.code];
	return written === undefined ? undefined : placeOf(written);
}

/**
 * The place of the manual that explains an error known by its code alone, as the session journal
 * keeps it: every word of another language has the same one. Nothing for a mistake of the core.
 */
export function errorCodePlace(
	code: ProgramErrorKind['code'] | RuntimeErrorKind['code']
): ManualPlace | undefined {
	const written = ERROR_PLACES[code === 'foreign-word' ? 'foreign-word-elif' : code];
	return written === undefined ? undefined : placeOf(written);
}

/** The anchors of the parts of *Errors*, one for each family. */
const FAMILY_ANCHORS: ReadonlySet<string> = new Set(ERROR_FAMILIES.map(anchorOf));

/** Whether the place of an error is an entry of its own, rather than the part of its family. */
export function isErrorEntry({ anchor }: ManualPlace): boolean {
	return anchor !== undefined && !FAMILY_ANCHORS.has(anchor);
}
