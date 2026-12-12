// The sentences of the robot of the large screen, on the right of the text of the manual (see
// Manual in specs.md): kind winks that a whole class can read, sayings of the Zen of Python, in the
// public domain, and the robot's own. Each is a message of the translation files.

/**
 * The sentences, in the order in which a click on the head of the robot goes through them: the
 * sayings of the Zen of Python among those of the robot.
 */
export const SAYINGS = [
	'explicit',
	'impressive',
	'four-spaces',
	'readability',
	'try-again',
	'errors-talk',
	'step',
	'simple',
	'loops',
	'good-name',
	'walls',
	'errors-silent',
	'one-step'
] as const;

/** A sentence of the robot. */
export type Saying = (typeof SAYINGS)[number];

/** The name of the message of `saying`. */
export function sayingMessage(saying: Saying): string {
	return `manual-saying-${saying}`;
}

/**
 * The sentence of a visit, for `chance`, a number from 0 to less than 1, as `Math.random()` gives
 * it: each sentence for an equal share of the chances.
 */
export function firstSaying(chance: number): Saying {
	return SAYINGS[Math.floor(chance * SAYINGS.length)] ?? SAYINGS[0];
}

/**
 * The sentence after `saying`, the first one after the last: a click never says the same one
 * again, and every sentence comes before one comes back.
 */
export function nextSaying(saying: Saying): Saying {
	return SAYINGS[SAYINGS.indexOf(saying) + 1] ?? SAYINGS[0];
}
