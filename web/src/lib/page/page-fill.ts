// What the page itself holds (src/app.html), filled when the website is built: a browser where
// the application can't start still gets a message, with its texts, its drawing and its look.
// The template names what it needs, and src/hooks.server.ts hands it to `fillPage`:
//
// - `%stepwise.text.<name>%`: the text of a message of the interface, in English, where a text
//   can't be told apart by its language, as in the title of the page;
// - `%stepwise.texts.<name>%`: the text of a message in every language that has it, English
//   first, each in a span of its language: the page shows them one under the other, and its
//   script keeps the language of the page alone (see Interface language in specs.md);
// - `%stepwise.drawing.<name>%`: a drawing, written as it is;
// - `%stepwise.styles%`: the style sheets the page carries, in a `<style>`.

/** The text of a message in a language, as its tag names it (`fr`). */
export interface LanguageText {
	language: string;
	text: string;
}

/** What a page is filled with. */
export interface PageParts {
	/** The text of a message of the interface in English; nothing for a name it doesn't know. */
	text: (name: string) => string | undefined;
	/**
	 * The text of a message of the interface in every language that has it, English first; none
	 * for a name that English doesn't know.
	 */
	texts: (name: string) => readonly LanguageText[];
	/** The drawings by their names, each the text of an SVG file. */
	drawings: Readonly<Record<string, string>>;
	/** The style sheets the page carries, in their order. */
	styles: readonly string[];
}

/** A text as HTML writes it between two tags; the value of an attribute would need its quotes too. */
function escapeHtml(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** A style sheet without its comments nor its line breaks: the page is read by no one. */
function compactCss(css: string): string {
	return css
		.replace(/\/\*[\s\S]*?\*\//g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Fills what `template` names. A name that nothing answers stops the build, however it is
 * written: a page never ships with a hole.
 */
export function fillPage(template: string, parts: PageParts): string {
	// Everything that looks like a place is read, then checked: a name badly written is refused
	// rather than left in the page as a text.
	return template.replace(/%stepwise\.([^%\s]*)%/g, (place: string, path: string) => {
		const [kind, name, ...rest] = path.split('.');
		if (kind === 'styles' && name === undefined) {
			return `<style>${parts.styles.map(compactCss).join(' ')}</style>`;
		}
		const filled =
			name === undefined || rest.length > 0
				? undefined
				: kind === 'text'
					? escaped(parts.text(name))
					: kind === 'texts'
						? inLanguages(parts.texts(name))
						: kind === 'drawing'
							? parts.drawings[name]?.trim()
							: undefined;
		if (filled === undefined) throw new Error(`app.html: nothing to fill ${place} with`);
		return filled;
	});
}

/** A text as HTML writes it, if there is one. */
function escaped(text: string | undefined): string | undefined {
	return text === undefined ? undefined : escapeHtml(text);
}

/** The texts of a message in its languages, each in a span of its own; nothing without one. */
function inLanguages(texts: readonly LanguageText[]): string | undefined {
	if (texts.length === 0) return undefined;
	const spans = texts.map(
		({ language, text }) => `<span lang="${language}">${escapeHtml(text)}</span>`
	);
	return `<span class="page-texts">${spans.join('')}</span>`;
}
