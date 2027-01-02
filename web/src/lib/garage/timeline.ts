// What goes from a value to another along the time of a film: a part of a move, and a value that
// goes through its keys.

/** A stretch of time, in seconds: when it starts, then when it ends. */
export type Span = readonly [from: number, to: number];

/** A value at a time, in seconds. */
export type Key = readonly [time: number, value: number];

/** How much of a stretch of time is gone, from 0 before it to 1 after it. */
export function partOf([from, to]: Span, time: number): number {
	return Math.min(Math.max((time - from) / (to - from), 0), 1);
}

/** A value between two others, 0 being the first and 1 the second. */
export function blend(from: number, to: number, part: number): number {
	return from + (to - from) * part;
}

/** How far a move goes past its end, before it comes back to it. */
const OVERSHOOT = 1.4;

/** A move that goes a little past its end, then comes back to it. */
export function pop(part: number): number {
	const left = part - 1;
	return 1 + (OVERSHOOT + 1) * left ** 3 + OVERSHOOT * left ** 2;
}

/** How fast a value goes from a key to the next; still without one of them. */
function slope(from: Key | undefined, to: Key | undefined): number {
	return from && to ? (to[1] - from[1]) / (to[0] - from[0]) : 0;
}

/**
 * How fast a value goes through a key: between the slopes on its two sides when both go the same
 * way, still where it turns back, and at the first and the last key.
 */
function speedAt(before: Key | undefined, key: Key, after: Key | undefined): number {
	const [a, b] = [slope(before, key), slope(key, after)];
	return a * b > 0 ? (2 * a * b) / (a + b) : 0;
}

/** A value that goes through its keys without a jerk, and never past them. */
export function alongKeys(keys: readonly Key[], time: number): number {
	const next = keys.findIndex(([at]) => at > time);
	const [from, to] = [keys[next - 1], keys[next]];
	// Before the first key, or after the last one.
	if (!from || !to) return (next === 0 ? keys[0] : keys.at(-1))?.[1] ?? 0;
	const long = to[0] - from[0];
	const part = (time - from[0]) / long;
	const rest = 1 - part;
	const leaves = long * speedAt(keys[next - 2], from, to);
	const arrives = long * speedAt(from, to, keys[next + 1]);
	return (
		(1 + 2 * part) * rest ** 2 * from[1] +
		part * rest ** 2 * leaves +
		part ** 2 * (3 - 2 * part) * to[1] -
		part ** 2 * rest * arrives
	);
}
