/** What a class met the most, and how many times. */
export interface MetMost<Met> {
	/** One of them, the same as the others by its cause. */
	readonly met: Met;
	readonly times: number;
}

/**
 * What a class met the most; nothing when it met nothing. Two are the same by their `cause`, and
 * between two met as often, the first by its name, so that the order of the files changes nothing.
 */
export function metMost<Met>(
	all: readonly Met[],
	causeOf: (one: Met) => string
): MetMost<Met> | undefined {
	const [most] = [...Map.groupBy(all, causeOf)].sort(
		([one, met], [other, otherMet]) => otherMet.length - met.length || (one < other ? -1 : 1)
	);
	const [met] = most?.[1] ?? [];
	return most && met !== undefined ? { met, times: most[1].length } : undefined;
}
