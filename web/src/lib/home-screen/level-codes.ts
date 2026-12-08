// The level codes as the field of a level locked reads them (see Level codes in specs.md): the
// letters of the code alone, whatever their case and whatever stands between its two words, so
// that a code dictated as `green owl` or written `greenowl` is right too (decided on 2026-12-08).
// The tests of the core hold that no two codes have the same letters
// (`crates/core/tests/levels/codes.rs`).

/** The letters of a code, in capital letters: `GREENOWL` for `green-owl`. */
export function codeLetters(text: string): string {
	return text.toUpperCase().replace(/[^A-Z]/g, '');
}

/**
 * The level whose code is `typed`, among `levels`: nothing when no level has it, nor when
 * `typed` holds no letter.
 */
export function levelOfCode<Level extends { readonly levelCode: string }>(
	levels: readonly Level[],
	typed: string
): Level | undefined {
	const letters = codeLetters(typed);
	if (letters === '') return undefined;
	return levels.find(({ levelCode }) => codeLetters(levelCode) === letters);
}
