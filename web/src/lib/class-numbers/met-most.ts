/**
 * Of what a class met, every time it met what it met the most; none when it met nothing. Two are
 * the same by their `cause`, the first by its name between two met as often, so that the order of
 * the files changes nothing.
 */
export function metMost<Met>(met: readonly Met[], causeOf: (one: Met) => string): readonly Met[] {
	const [most] = [...Map.groupBy(met, causeOf)].sort(
		([one, times], [other, otherTimes]) =>
			otherTimes.length - times.length || (one < other ? -1 : 1)
	);
	return most?.[1] ?? [];
}
