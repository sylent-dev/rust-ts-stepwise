// The texts of the interface, from the Fluent files of `locales/` (see docs/technical-choices.md):
// never written in the code, so that a language is added without touching it. The code writes the
// names of the messages, which follow the rule at the top of locales/en/interface.ftl; a test
// reads them all (messages.spec.ts). The page speaks one language, which its script chose before
// the application started (src/app.html; see Interface language in specs.md): the messages of that
// language, then the English ones for those that it doesn't translate yet.

import { FluentBundle, FluentNumber, FluentResource, type FluentVariable } from '@fluent/bundle';

/**
 * The languages of the interface, each by its tag, as the page names it (`<html lang="fr">`):
 * English first, the reference, which every message is written in.
 */
export const LANGUAGES = ['en', 'fr'] as const;

/** A language of the interface. */
export type Language = (typeof LANGUAGES)[number];

/** Whether a value is the tag of a language of the interface. */
export function isLanguage(value: unknown): value is Language {
	return LANGUAGES.some((language) => language === value);
}

/**
 * The name of the message that holds the name of a language, written in that language, so that a
 * learner who doesn't read the one shown finds theirs: `language-fr` is *Français*.
 */
export function languageMessage(language: Language): string {
	return `language-${language}`;
}

/**
 * The language of the page: the one that its script gave it before the application started
 * (src/app.html), chosen in the settings or else the one of the browser. English where there is
 * no page, in a test.
 */
export const LANGUAGE: Language = pageLanguage();

function pageLanguage(): Language {
	const tag = 'document' in globalThis ? document.documentElement.lang : undefined;
	return isLanguage(tag) ? tag : 'en';
}

/** The values a message takes, such as `{ version: '0.1.0' }` for `{ $version }`. */
export type MessageArguments = Record<string, FluentVariable>;

/** The Fluent files of a language, the text of each by its path: one file per domain. */
export type MessageFiles = Readonly<Record<string, string>>;

/**
 * The files of `files` that belong to `language`, by their folder: `/locales/fr/levels.ftl`. For
 * Vite, a path that starts with `/` starts at the root of `web/`, wherever this module lives.
 */
export function filesOf<Source>(
	language: Language,
	files: Readonly<Record<string, Source>>
): Record<string, Source> {
	return Object.fromEntries(
		Object.entries(files).filter(([path]) => path.startsWith(`/locales/${language}/`))
	);
}

/**
 * Reads the Fluent files of a language into one bundle, with the messages defined twice, in a
 * file or in two (only the first one is kept), each error starting with the path of its file. A
 * message with a syntax error is skipped without an error, and the messages around it still load:
 * the syntax of the files is checked by the tests, with `@fluent/syntax`.
 */
export function createBundle(
	locale: string,
	files: MessageFiles
): { bundle: FluentBundle; errors: Error[] } {
	// Without the invisible marks that isolate each value from the text around it: they only
	// matter when a right-to-left language mixes with a left-to-right one.
	const bundle = new FluentBundle(locale, { useIsolating: false });
	const errors = Object.entries(files).flatMap(([path, source]) =>
		bundle
			.addResource(new FluentResource(source))
			.map((error) => new Error(`${path}: ${error.message}`, { cause: error }))
	);
	return { bundle, errors };
}

/**
 * The messages of the interface, in the order they are looked for: the bundle of the language of
 * the page, then the English one, which has every message, for those that the first doesn't
 * translate yet. Each message is formatted by the bundle that has it, so that a number takes the
 * forms of its language (`[one]`, `[other]`).
 */
export type Messages = readonly FluentBundle[];

/** The bundle of `messages` that has the message `id`, with its text; nothing when none has. */
function lookUp(messages: Messages, id: string) {
	for (const bundle of messages) {
		const value = bundle.getMessage(id)?.value;
		if (value != null) return { bundle, value };
	}
	return undefined;
}

/**
 * Formats a message of `messages`. A missing message, or a value it lacks, is written to the
 * console and never stops the page: the message shows its name, or the name of the value.
 */
export function formatMessage(messages: Messages, id: string, args?: MessageArguments): string {
	const found = lookUp(messages, id);
	if (!found) {
		console.warn(`i18n: no message "${id}" in ${messages.flatMap((b) => b.locales).join(', ')}`);
		return id;
	}
	const errors: Error[] = [];
	const text = found.bundle.formatPattern(found.value, args, errors);
	for (const error of errors) {
		console.warn(`i18n: message "${id}": ${error.message}`);
	}
	return text;
}

/** A piece of a message drawn around its values: a text, or a value that the interface draws. */
export type MessagePiece =
	| { readonly kind: 'text'; readonly text: string }
	| { readonly kind: 'value'; readonly name: string; readonly text: string };

/**
 * A number that a message writes as the sign of its place, and that still chooses its forms
 * (`{ $lines -> [one] … }`), which a sign alone couldn't.
 */
class PlacedNumber extends FluentNumber {
	readonly #place: string;

	constructor(value: number, place: string) {
		super(value);
		this.#place = place;
	}

	override toString(): string {
		return this.#place;
	}
}

/**
 * The sign of the place of the value at `index` among the values that `formatPieces` draws: a
 * character of private use, which no text holds.
 */
function placeOf(index: number): string {
	return String.fromCodePoint(0xe000 + index);
}

/** The signs of `placeOf`, around which a message is cut. */
const PLACES = /([\uE000-\uE0FF])/u;

/**
 * Formats a message around several of its values, `values`, which the interface draws by itself
 * (in bold, in a color): its texts and its values, in the order of the message, so that each
 * language places them where its sentence needs them. A number is written as the language of the
 * message writes it (`1,234`, `1 234`), and still chooses the forms of the message; a value that
 * the message doesn't hold is left out.
 */
export function formatPieces(
	messages: Messages,
	id: string,
	values: Readonly<Record<string, string | number>>,
	args?: MessageArguments
): MessagePiece[] {
	const locales = lookUp(messages, id)?.bundle.locales;
	const places = new Map<string, { name: string; text: string }>();
	const placed: MessageArguments = {};
	for (const [index, [name, value]] of Object.entries(values).entries()) {
		const place = placeOf(index);
		if (typeof value === 'number') {
			places.set(place, { name, text: new Intl.NumberFormat(locales).format(value) });
			placed[name] = new PlacedNumber(value, place);
		} else {
			places.set(place, { name, text: value });
			placed[name] = place;
		}
	}
	return formatMessage(messages, id, { ...args, ...placed })
		.split(PLACES)
		.filter((part) => part !== '')
		.map((part): MessagePiece => {
			const value = places.get(part);
			return value ? { kind: 'value', ...value } : { kind: 'text', text: part };
		});
}

/**
 * Formats a message on both sides of one of its values, `value`, which the interface draws by
 * itself (in bold, as a link): the text before it and the text after it. Each language places
 * the value where its sentence needs it; a message without it is all before.
 */
export function formatAround(
	messages: Messages,
	id: string,
	value: string,
	args?: MessageArguments
): [before: string, after: string] {
	const pieces = formatPieces(messages, id, { [value]: '' }, args);
	const at = pieces.findIndex(({ kind }) => kind === 'value');
	const texts = (some: readonly MessagePiece[]) => some.map(({ text }) => text).join('');
	return at < 0 ? [texts(pieces), ''] : [texts(pieces.slice(0, at)), texts(pieces.slice(at + 1))];
}

/** Writes the errors of reading the files of a language to the console, for the developer. */
function warnOf(errors: readonly Error[]): void {
	for (const error of errors) {
		console.warn(`i18n: ${error.message}`);
	}
}

/** The files of English, the reference language: every file of `locales/en/`. */
export const english: MessageFiles = import.meta.glob<string>('/locales/en/*.ftl', {
	query: '?raw',
	import: 'default',
	eager: true
});

/** Fluent files that load when they are asked for, each by its path. */
export type MessageLoaders = Readonly<Record<string, () => Promise<string>>>;

/**
 * The files of the other languages, each loaded only by a page in its language: a learner never
 * downloads the texts of a language that they don't read.
 */
const translations: MessageLoaders = import.meta.glob<string>(
	['/locales/*/*.ftl', '!/locales/en/*.ftl'],
	{
		query: '?raw',
		import: 'default'
	}
);

const englishBundle = createBundle('en', english);
warnOf(englishBundle.errors);

/** The messages of the page: English alone until the files of its language are loaded. */
let messages: Messages = [englishBundle.bundle];

/**
 * Loads the files of a language, among `files` (the files of every language but English, which
 * comes with the code), so that the messages of the page come in it, the English ones standing in
 * for those that it doesn't translate yet. Called once, as the application starts, with the
 * language of the page, before any screen shows (src/routes/+layout.ts); a language without
 * files keeps English, and one whose files don't load keeps what it had.
 */
export async function loadLanguage(
	language: Language,
	files: MessageLoaders = translations
): Promise<void> {
	if (language === 'en') {
		messages = [englishBundle.bundle];
		return;
	}
	const loading = Object.entries(filesOf(language, files)).map(
		async ([path, load]) => [path, await load()] as const
	);
	const { bundle, errors } = createBundle(language, Object.fromEntries(await Promise.all(loading)));
	warnOf(errors);
	messages = [bundle, englishBundle.bundle];
}

/**
 * The text of a message of the interface, in the language of the page. Its name is written as it
 * is, between quotes, or built by the function of its family (`themeMessage`), and `t` is always
 * called, under its own name, never renamed nor given as a value: the test of the names reads the
 * calls as they are written (messages.spec.ts). It is called in a function or a component, never
 * as a module loads: the modules load before the files of the language (`loadLanguage`), and a
 * text read then would stay in English for the life of the page. The same goes for `tAround`,
 * `tPieces` and `findMessage`.
 */
export function t(id: string, args?: MessageArguments): string {
	return formatMessage(messages, id, args);
}

/** The text of a message of the interface on both sides of its value `value`; named as for `t`. */
export function tAround(
	id: string,
	value: string,
	args?: MessageArguments
): [before: string, after: string] {
	return formatAround(messages, id, value, args);
}

/** The pieces of a message of the interface around its values `values`; named as for `t`. */
export function tPieces(
	id: string,
	values: Readonly<Record<string, string | number>>,
	args?: MessageArguments
): MessagePiece[] {
	return formatPieces(messages, id, values, args);
}

/**
 * The text of a message whose name comes from outside the code, or nothing when the interface has
 * no such message: a level names the texts that it has (its hint), and takes this function as it
 * is. A name of the code goes to `t`.
 */
export function findMessage(id: string): string | undefined {
	return lookUp(messages, id) ? formatMessage(messages, id) : undefined;
}
