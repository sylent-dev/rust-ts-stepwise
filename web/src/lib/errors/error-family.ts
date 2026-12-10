// The family of an error (see Error handling in specs.md), as Python names its errors and writes
// them before the message: `NameError: No function is named foward.`, so that a learner meets the
// names of a real language. Each code of the core has its family in the table of its kind, that of
// the checks (error-text.ts) or that of a run (runtime-error-text.ts). A family is a name of the
// language, as `forward`: it is never translated, so it is not a message of locales/.

/** The families, in the order of the parts of *Errors* in the manual, which its tests hold. */
export const ERROR_FAMILIES = [
	// The text of the program can't be read: a sign missing or out of place, a word of another
	// language, a statement where it has no meaning.
	'SyntaxError',
	// The spaces at the start of a line, which place it in a block.
	'IndentationError',
	// A name that doesn't exist where it is used, or that can't be given.
	'NameError',
	// A value of the wrong kind: a number where a condition needs a boolean, a call with too many
	// values, a function named without its parentheses.
	'TypeError',
	// A value of the right kind that can't be used there: a division by zero, a number too large.
	'ValueError',
	// A function that calls itself without end.
	'RecursionError',
	// What the map refuses to the robot, Stepwise's own: Python has no robot.
	'RobotError'
] as const;

/** The family of an error. */
export type ErrorFamily = (typeof ERROR_FAMILIES)[number];
