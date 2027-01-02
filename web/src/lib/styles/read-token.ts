// Reads a design token from the page, for what a canvas draws, which no style sheet reaches.

/**
 * The value of a design token. One that is missing is an error: a canvas would ignore its empty
 * value, and draw with the color before it.
 */
export function readToken(styles: CSSStyleDeclaration, name: `--${string}`): string {
	const value = styles.getPropertyValue(name).trim();
	if (value === '') throw new Error(`styles: no design token ${name}`);
	return value;
}
