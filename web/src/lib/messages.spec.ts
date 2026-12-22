// The names of the messages: the ones that the code writes and the ones that the Fluent files
// define are the same, and they follow the rule written at the top of locales/en/interface.ftl.
// `t` takes any text, and a wrong name only shows itself on the screen, with a warning in the
// console: this test reads the code instead, so that no module has to check its own names.
//
// It reads the text of the code, not what the code means: a call is `t(` as it is written. So `t`
// is always called, under its own name, with a name that the test can read, and what is written
// another way is refused rather than left unread.

import {
	FluentParser,
	Visitor,
	type MessageReference,
	type Resource,
	type SelectExpression,
	type TermReference,
	type VariableReference
} from '@fluent/syntax';
import { describe, expect, it } from 'vitest';
import {
	CATEGORIES,
	categoryMessage,
	GIVEN_NAMES,
	givenMessage,
	MENU_WORDS,
	WORD_PARTS,
	wordMessage
} from '#lib/command-menu/words.ts';
import { ERROR_PARTS, ERROR_SUBJECTS, errorMessage } from '#lib/errors/error-text.ts';
import { RUNTIME_ERROR_SUBJECTS } from '#lib/errors/runtime-error-text.ts';
import { COMMAND_TEXTS, commandMessage } from '#lib/level-screen/level-commands.ts';
import { ELEMENT_PARTS, elementMessage, MAP_ELEMENTS } from '#lib/legend/legend.ts';
import { SAYINGS, sayingMessage } from '#lib/manual/sayings.ts';
import { chapters } from '#lib/core/core.ts';
import { levelFile, loadTestCore } from '#lib/core/test-support.ts';
import {
	CHAPTER_PARTS,
	chapterMessage,
	CHAPTERS,
	LEVEL_FILE_NAMES,
	LEVEL_PARTS,
	levelMessage,
	OPTIONAL_LEVEL_PARTS
} from '#lib/levels/levels.ts';
import {
	MUSIC,
	musicMessage,
	SOUNDS,
	soundsMessage,
	themeMessage,
	THEMES
} from '#lib/settings/settings.ts';
import { KEY_NAMES, keyMessage } from '#lib/shell/commands.ts';
import { adviceMessage, WINDOW_ADVICES } from '#lib/shell/window-size.ts';
import page from '../app.html?raw';
import {
	createBundle,
	english,
	filesOf,
	formatMessage,
	LANGUAGES,
	languageMessage,
	type MessageFiles
} from './i18n.ts';

// The core reads the list of the chapters, whose names name their messages.
loadTestCore();

/** A family of messages: its prefix, its names, and the names that it may leave out. */
interface Family {
	prefix: string;
	names: readonly string[];
	optional?: readonly string[];
}

/**
 * The families: the messages whose names hold a name of the data. Each is known by the one
 * function that builds its names, which the code calls in place of writing a name, and has its
 * prefix, which no other message uses, and its names, one per value of the data; some may have a
 * message or not (`optional`), as the hint of a level. A new family is added here.
 */
const FAMILIES: Readonly<Record<string, Family>> = {
	levelMessage: {
		prefix: 'level-',
		names: LEVEL_FILE_NAMES.flatMap((name) => LEVEL_PARTS.map((part) => levelMessage(name, part))),
		optional: LEVEL_FILE_NAMES.flatMap((name) =>
			OPTIONAL_LEVEL_PARTS.map((part) => levelMessage(name, part))
		)
	},
	chapterMessage: {
		prefix: 'chapter-',
		names: chapters(levelFile(CHAPTERS)).flatMap(({ name }) =>
			CHAPTER_PARTS.map((part) => chapterMessage(name, part))
		)
	},
	languageMessage: { prefix: 'language-', names: LANGUAGES.map(languageMessage) },
	themeMessage: { prefix: 'theme-', names: THEMES.map(themeMessage) },
	soundsMessage: { prefix: 'sounds-', names: SOUNDS.map(soundsMessage) },
	musicMessage: { prefix: 'music-', names: MUSIC.map(musicMessage) },
	adviceMessage: { prefix: 'window-advice-', names: WINDOW_ADVICES.map(adviceMessage) },
	commandMessage: { prefix: 'command-', names: COMMAND_TEXTS.map(commandMessage) },
	elementMessage: {
		prefix: 'legend-element-',
		names: MAP_ELEMENTS.flatMap((element) =>
			ELEMENT_PARTS.map((part) => elementMessage(element, part))
		)
	},
	keyMessage: { prefix: 'key-', names: KEY_NAMES.map(keyMessage) },
	categoryMessage: { prefix: 'commands-category-', names: CATEGORIES.map(categoryMessage) },
	wordMessage: {
		prefix: 'commands-word-',
		names: MENU_WORDS.flatMap((word) => WORD_PARTS.map((part) => wordMessage(word, part)))
	},
	givenMessage: { prefix: 'commands-given-', names: GIVEN_NAMES.map(givenMessage) },
	sayingMessage: { prefix: 'manual-saying-', names: SAYINGS.map(sayingMessage) },
	errorMessage: {
		prefix: 'error-',
		names: [...ERROR_SUBJECTS, ...RUNTIME_ERROR_SUBJECTS].flatMap((subject) =>
			ERROR_PARTS.map((part) => errorMessage(subject, part))
		)
	}
};

/** The code of the application without its tests, the text of each file by its path. */
const sources = import.meta.glob<string>(['/src/**/*.{ts,svelte}', '!/src/**/*.spec.ts'], {
	query: '?raw',
	import: 'default',
	eager: true
});

/** The line of a place in a source, from 1. */
function lineAt(source: string, index: number): number {
	return source.slice(0, index).split('\n').length;
}

/** What a call of `t`, of `tAround`, of `tPieces` or of `findMessage` gives as the name of its message. */
interface Call {
	/** The line of the call in its file, from 1. */
	line: number;
	/** The name, when it is written as it is: `t('settings-title')`. */
	name: string | undefined;
	/** The function called to build it, when it is: `t(themeMessage(theme))`. */
	builder: string | undefined;
}

/**
 * The calls of `t`, of `tAround`, of `tPieces` and of `findMessage` in a source. A name given another way (a
 * variable, a template, a condition, a call that isn't the whole value) has neither `name` nor
 * `builder`: nothing could check it. A comment is read as the code is, since nothing here tells
 * one from the other: a call written in a comment names a message that exists, and counts as a
 * reading of it.
 */
function readCalls(source: string): Call[] {
	// Neither `format(` nor `i18n.t(`, unless the dots spread what `t` gives (`...t(`), nor the
	// declaration of the function; then a name between quotes, or the call of a function without
	// a call among its values, each being the whole value.
	const call =
		/(?<![\w$])(?<!(?<!\.\.)\.)(?<!function )(?:t|tAround|tPieces|findMessage)\(\s*(?:(?:'([^'\\]*)'|(\w+)\([^()]*\))\s*[,)])?/g;
	return [...source.matchAll(call)].map((match) => ({
		line: lineAt(source, match.index),
		name: match[1],
		builder: match[2]
	}));
}

/**
 * The lines of a source that name `t`, `tAround` or `tPieces` without calling it: given as a value
 * (`names.map(t)`, `const say = t`), imported under another name or with the whole module
 * (`import * as i18n`), it would be called where `readCalls` reads nothing. The clause that
 * imports it names it too, and is left out unless it renames. Only in a source that imports the
 * module of the messages: elsewhere, `t` is a time or a text, and nothing is found.
 *
 * In such a source, a comment names `t` between backticks, as the code does; written bare, as a
 * word of its sentence, it is found, like a variable or a field declared under that name.
 */
function readMentions(source: string): number[] {
	if (!/from '[^']*\/i18n(?:\.ts)?'/.test(source)) return [];
	const clause = /^[ \t]*import \{[^}]*\} from '[^']*\/i18n(?:\.ts)?';$/m;
	const code = source.replace(clause, (found) =>
		/\bas\b/.test(found) ? found : found.replace(/[^\n]/g, ' ')
	);
	// Neither the end or the start of a word (`don’t`, `--t`, `t-shirt`), nor a field (`at.t`),
	// nor a tab (`\t`), nor a name between backticks, nor a call; then the import of the module.
	const mention =
		/(?<![\w$.'’`\\-])(?:t|tAround|tPieces)(?![\w$'’`(-])|\* as \w+ from '[^']*\/i18n(?:\.ts)?'/g;
	return [...code.matchAll(mention)].map((match) => lineAt(code, match.index));
}

/** The names that the messages of a Fluent file read: other messages, and terms. */
class References extends Visitor {
	readonly messages: string[] = [];
	readonly terms: string[] = [];

	override visitMessageReference(node: MessageReference): void {
		this.messages.push(node.id.name);
	}

	override visitTermReference(node: TermReference): void {
		this.terms.push(node.id.name);
	}
}

/** The variables that a message reads: in its text, its variants and its selectors. */
class Variables extends Visitor {
	readonly names = new Set<string>();

	override visitVariableReference(node: VariableReference): void {
		this.names.add(node.id.name);
	}
}

/** The variables of each message of a Fluent file, by the name of the message, in order. */
function readVariables(resource: Resource): (readonly [string, string])[] {
	return resource.body.flatMap((entry) => {
		if (entry.type !== 'Message') return [];
		const read = new Variables();
		read.visit(entry);
		return [[entry.id.name, [...read.names].sort().join(' ')] as const];
	});
}

/** The keys of the variants of a message (`[text]`, `[one]`), by the variable that chooses them. */
class VariantKeys extends Visitor {
	readonly byVariable = new Map<string, Set<string>>();

	override visitSelectExpression(node: SelectExpression): void {
		if (node.selector.type === 'VariableReference') {
			const keys = this.byVariable.get(node.selector.id.name) ?? new Set<string>();
			for (const { key } of node.variants) {
				keys.add(key.type === 'Identifier' ? key.name : key.value);
			}
			this.byVariable.set(node.selector.id.name, keys);
		}
		this.genericVisit(node);
	}
}

/** The keys of the variants of each message of a Fluent file, by the name of the message. */
function readVariantKeys(
	resource: Resource
): (readonly [string, ReadonlyMap<string, ReadonlySet<string>>])[] {
	return resource.body.flatMap((entry) => {
		if (entry.type !== 'Message') return [];
		const read = new VariantKeys();
		read.visit(entry);
		return [[entry.id.name, read.byVariable] as const];
	});
}

/**
 * The selectors of `translation`, in `language`, that a value may not reach, each named by its
 * message and its variable or its key: where English chooses by words (`[text]`, `[blank]`), the
 * translation chooses by the same words; any other key is a number (`[0]`) or a form that the
 * numbers of `language` take (`[one]`, `[many]`), which a translation may choose by another variable
 * than English. Fluent falls back to the default variant without an error, so that a word
 * misspelled (`[texte]`) or a form that the language doesn't have (`[un]`) would show the text of
 * another value.
 */
function wrongVariants(
	language: string,
	translation: Resource,
	reference: readonly Resource[]
): string[] {
	const forms = new Set<string>(new Intl.PluralRules(language).resolvedOptions().pluralCategories);
	const isForm = (key: string) => forms.has(key) || /^\d+$/.test(key);
	const english = new Map(reference.flatMap((resource) => readVariantKeys(resource)));
	return readVariantKeys(translation).flatMap(([message, byVariable]) =>
		[...byVariable].flatMap(([variable, keys]) => {
			const words = english.get(message)?.get(variable);
			if (words !== undefined && [...words].some((key) => !isForm(key))) {
				const same = words.size === keys.size && [...words].every((key) => keys.has(key));
				return same ? [] : [`${message} $${variable}`];
			}
			return [...keys].filter((key) => !isForm(key)).map((key) => `${message} [${key}]`);
		})
	);
}

/** What the messages of a Fluent file read. Fluent only looks for them when a message shows. */
function readReferences(resource: Resource): References {
	const references = new References();
	references.visit(resource);
	return references;
}

/** Fluent files, read whole: the bundle of the interface skips what it can't read. */
function parse(sources: MessageFiles) {
	return Object.entries(sources).map(([path, source]) => ({
		path,
		resource: new FluentParser().parse(source)
	}));
}

/** The Fluent files of English, the reference. */
const files = parse(english);

const entries = files.flatMap(({ resource }) => resource.body);

/** The names of the messages that the Fluent files define. */
const defined = entries.flatMap((entry) => (entry.type === 'Message' ? [entry.id.name] : []));

/** The names of the terms that the Fluent files define, without their dash. */
const terms = entries.flatMap((entry) => (entry.type === 'Term' ? [entry.id.name] : []));

/** The names that the messages of all the files read, in their own file or in another. */
const references = files.map(({ resource }) => readReferences(resource));
const readMessages = references.flatMap((read) => read.messages);
const readTerms = references.flatMap((read) => read.terms);

const calls = Object.entries(sources).flatMap(([file, source]) =>
	readCalls(source).map((call) => ({ file, ...call }))
);

/** The names that the code writes as they are, and the ones that the page itself asks for. */
const written = new Set([
	...calls.flatMap(({ name }) => name ?? []),
	...[...page.matchAll(/%stepwise\.texts?\.([^%\s]*)%/g)].flatMap((match) => match[1] ?? [])
]);

describe('readCalls', () => {
	const unread = (lines: number[]) =>
		lines.map((line) => ({ line, name: undefined, builder: undefined }));

	it('reads a name written as it is, on the line of the call or on the next one', () => {
		const source =
			"const a = t('app-name');\nconst b = tAround(\n\t'window-small-size',\n\t'size'\n);";
		expect(readCalls(source)).toEqual([
			{ line: 1, name: 'app-name', builder: undefined },
			{ line: 2, name: 'window-small-size', builder: undefined }
		]);
	});

	it('reads the function that builds a name, with its values', () => {
		const source =
			"<p>{t(adviceMessage(advice), { platform })}</p>\n<h1>{t(levelMessage(name, 'title'))}</h1>";
		expect(readCalls(source)).toEqual([
			{ line: 1, name: undefined, builder: 'adviceMessage' },
			{ line: 2, name: undefined, builder: 'levelMessage' }
		]);
	});

	it('reads a call of `tPieces`', () => {
		const source = "const pieces = tPieces('success-numbers', { lines, steps });";
		expect(readCalls(source)).toEqual([{ line: 1, name: 'success-numbers', builder: undefined }]);
	});

	it('reads a call whose value is spread, and a call of `findMessage`', () => {
		const source =
			"const parts = [...tAround('window-small-size', 'size')];\nfindMessage('app-name');";
		expect(readCalls(source)).toEqual([
			{ line: 1, name: 'window-small-size', builder: undefined },
			{ line: 2, name: 'app-name', builder: undefined }
		]);
	});

	it('reads neither in a name given another way', () => {
		const source = [
			't(name);',
			't(`theme-${theme}`);',
			"t(dark ? 'theme-night' : 'theme-day');",
			"t('theme-' + theme);",
			't("app-name");',
			'findMessage(name);'
		].join('\n');
		expect(readCalls(source)).toEqual(unread([1, 2, 3, 4, 5, 6]));
	});

	it('reads no function in a call that isn’t the whole value, nor in a call within a call', () => {
		const source = "t(themeMessage(theme) + '-more');\nt(themeMessage(pick(theme)));";
		expect(readCalls(source)).toEqual(unread([1, 2]));
	});

	it('leaves out what only looks like a call of `t`', () => {
		const source = "export function t(id: string) {}\nformat('a');\nlist.at(0);\ni18n.t('b');";
		expect(readCalls(source)).toEqual([]);
	});

	// Nothing here tells a comment from the code. Taking the comments out with another expression
	// would be worse: `'/locales/en/*.ftl'` opens one that isn't, and real calls would go.
	it('reads a call written in a comment as one of the code', () => {
		expect(readCalls("// As `t('app-name')` does.\n/** See `t(name)`. */")).toEqual([
			{ line: 1, name: 'app-name', builder: undefined },
			{ line: 2, name: undefined, builder: undefined }
		]);
	});
});

describe('readMentions', () => {
	it('finds `t` given as a value, kept under another name or imported under one', () => {
		const source = [
			"import { t as say } from '#lib/i18n.ts';",
			'const labels = names.map(t);',
			'const around = tAround;',
			'const pieces = tPieces;',
			'const texts = { t };'
		].join('\n');
		expect(readMentions(source)).toEqual([1, 2, 3, 4, 5]);
	});

	it('finds the whole module imported under a name, with its extension or without it', () => {
		expect(readMentions("import * as i18n from '#lib/i18n.ts';\ni18n.t('app-name');")).toEqual([1]);
		expect(readMentions("import * as i18n from './i18n';\ni18n.t('app-name');")).toEqual([1]);
	});

	it('finds `t` after an import written over several lines, on its own line', () => {
		const source = "import {\n\tt,\n\ttAround\n} from './i18n';\nconst labels = names.map(t);";
		expect(readMentions(source)).toEqual([5]);
	});

	it('finds none where `t` is imported, then called', () => {
		const source = [
			'<script lang="ts">',
			"\timport {\n\t\tt,\n\t\ttAround\n\t} from '#lib/i18n.ts';",
			"\tconst [before, after] = tAround('window-small-size', 'size');",
			'</script>',
			"<p title={t('panel-close')}>{before}{after}</p>"
		].join('\n');
		expect(readMentions(source)).toEqual([]);
	});

	it('finds none in a word, a field, a design token, a tab or a name between backticks', () => {
		const source = [
			"import { t } from '#lib/i18n.ts';",
			"// It doesn’t, and it can't: the name comes from `t`, or from `tAround`.",
			"const at = step.t + 't';",
			'/* var(--t) */',
			"const indent = '\\t\\t'.replace(/^\\t+/, '');"
		].join('\n');
		expect(readMentions(source)).toEqual([]);
	});

	it('finds none in a source that doesn’t import the messages, where `t` is a time', () => {
		expect(readMentions('const ease = (t: number) => t * t;\nframes.map(t);')).toEqual([]);
	});
});

describe('readReferences', () => {
	it('reads the messages and the terms that a message names, in a variant too', () => {
		const resource = new FluentParser().parse(
			[
				'tab-title = { $page } · { app-name }',
				'advice =',
				'    { $platform ->',
				'        [mac] { advice-mac }, in { -brand }',
				'       *[other] Zoom out.',
				'    }'
			].join('\n')
		);
		const { messages, terms: named } = readReferences(resource);
		expect(messages).toEqual(['app-name', 'advice-mac']);
		expect(named).toEqual(['brand']);
	});
});

describe('wrongVariants', () => {
	const read = (...lines: string[]) => new FluentParser().parse(lines.join('\n'));
	const english = read(
		'found = { $found ->',
		'        [text] a text',
		'       *[color] a color',
		'    }',
		'spaces = { $count ->',
		'        [one] 1 space',
		'       *[other] { $count } spaces',
		'    }'
	);

	it('accepts the words of English, and the forms of the numbers of the language', () => {
		const french = read(
			'found = { $found ->',
			'        [text] un texte',
			'       *[color] une couleur',
			'    }',
			'spaces = { $count ->',
			'        [0] aucune espace',
			'        [one] { $count } espace',
			'        [many] { $count } d’espaces',
			'       *[other] { $count } espaces',
			'    }'
		);
		expect(wrongVariants('fr', french, [english])).toEqual([]);
	});

	it('refuses a word misspelled or left out, and a form that the language does not have', () => {
		const french = read(
			'found = { $found ->',
			'        [texte] un texte',
			'       *[color] une couleur',
			'    }',
			'spaces = { $count ->',
			'        [un] { $count } espace',
			'       *[other] { $count } espaces',
			'    }'
		);
		const short = read('found = { $found ->', '       *[color] une couleur', '    }');
		expect(wrongVariants('fr', french, [english])).toEqual(['found $found', 'spaces [un]']);
		expect(wrongVariants('fr', short, [english])).toEqual(['found $found']);
	});

	it('takes a variable that English does not choose by as a number', () => {
		const french = read(
			'spaces = { $total ->',
			'        [one] une espace',
			'        [few] quelques espaces',
			'       *[other] { $count } espaces',
			'    }'
		);
		expect(wrongVariants('fr', french, [english])).toEqual(['spaces [few]']);
	});
});

describe('the Fluent files', () => {
	// The parser of the bundle skips a message it can't read without a word: the full parser
	// keeps it as `Junk`, with what went wrong.
	it.each(files)('$path has no syntax error', ({ resource }) => {
		const junk = resource.body
			.filter((entry) => entry.type === 'Junk')
			.map((entry) => ({
				content: entry.content,
				errors: entry.annotations.map((a) => a.message)
			}));
		expect(junk).toEqual([]);
	});

	it('define each message once, in one file', () => {
		expect(defined.length).toBeGreaterThan(0);
		expect(createBundle('en', english).errors).toEqual([]);
	});

	it('name each message after its zone and what it is there, never with a single word', () => {
		expect(defined.filter((name) => !/^[a-z]+(-[a-z0-9]+)+$/.test(name))).toEqual([]);
	});

	// A message that reads `{ app-nam }` loads without a word, and shows `{app-nam}`.
	it('read, from a message, only messages and terms that they define', () => {
		expect(readMessages.filter((name) => !defined.includes(name))).toEqual([]);
		expect(readTerms.filter((name) => !terms.includes(name))).toEqual([]);
	});

	it('define no term that no message reads', () => {
		expect(terms.filter((name) => !readTerms.includes(name))).toEqual([]);
	});
});

/** The Fluent files of the other languages, each by its path. */
const translated = import.meta.glob<string>(['/locales/*/*.ftl', '!/locales/en/*.ftl'], {
	query: '?raw',
	import: 'default',
	eager: true
});

/** The languages of Stepwise but English: their files translate those of English. */
const translations = LANGUAGES.filter((language) => language !== 'en');

/**
 * The messages of English that a translation may leave out, since they hold no text to translate:
 * the examples of code of the command menu, the shape of a level code, and the names of the
 * languages, each written in its own language. English stands in for those it leaves out; one that
 * it translates takes its place as any other.
 */
const MAY_BE_LEFT_OUT = new Set([
	...MENU_WORDS.map((word) => wordMessage(word, 'example')),
	'home-code-example',
	...LANGUAGES.map(languageMessage)
]);

/**
 * What a Fluent file holds, in its order: the titles of its sections (`##`), and the names of its
 * messages and of its terms (`-name`) but the messages `leftOut`.
 */
function outline(resource: Resource, leftOut: ReadonlySet<string> = new Set()): string[] {
	return resource.body.flatMap((entry) => {
		if (entry.type === 'GroupComment') return [`## ${entry.content}`];
		if (entry.type === 'Term') return [`-${entry.id.name}`];
		if (entry.type === 'Message' && !leftOut.has(entry.id.name)) return [entry.id.name];
		return [];
	});
}

/** The path of the English file that a file of a translation translates: `/locales/en/levels.ftl`. */
function referenceOf(path: string): string {
	return path.replace(/^\/locales\/[^/]+\//, '/locales/en/');
}

describe.each(translations)('the Fluent files in %s', (language) => {
	const own = filesOf(language, translated);
	const body = parse(own).flatMap(({ resource }) => resource.body);
	const names = body.flatMap((entry) => (entry.type === 'Message' ? [entry.id.name] : []));
	const ownTerms = body.flatMap((entry) => (entry.type === 'Term' ? [entry.id.name] : []));
	const read = parse(own).map(({ resource }) => readReferences(resource));

	it('have no syntax error, and define each message once', () => {
		expect(body.filter((entry) => entry.type === 'Junk')).toEqual([]);
		expect(createBundle(language, own).errors).toEqual([]);
	});

	it('translate only the messages and the terms of English', () => {
		expect(names.filter((name) => !defined.includes(name))).toEqual([]);
		expect(ownTerms.filter((name) => !terms.includes(name))).toEqual([]);
	});

	// A file of a translation, once there, is whole: a message added in English finds its place
	// in it, under the same titles, so that both read side by side (In French, in Messages of
	// docs/design-system.md). A file not there yet leaves its texts in English.
	it.each(parse(own))(
		'$path translates every message of its English file, in its order, under its titles',
		({ path, resource }) => {
			const reference = files.find((file) => file.path === referenceOf(path));
			if (!reference) throw new Error(`${path} has no English file.`);
			const translatedHere = outline(resource);
			const leftOut = new Set(
				[...MAY_BE_LEFT_OUT].filter((name) => !translatedHere.includes(name))
			);
			expect(translatedHere).toEqual(outline(reference.resource, leftOut));
		}
	);

	// A message is formatted by the bundle of its language alone: one that names a message or a
	// term that this language doesn't translate yet would show `{command-run}`, rather than the
	// English text, which stands in only for a whole message (see Interface translations in
	// docs/technical-choices.md).
	it('read, from a message, only messages and terms that they translate too', () => {
		const readNames = read.flatMap((references) => references.messages);
		const readOwnTerms = read.flatMap((references) => references.terms);
		expect(readNames.filter((name) => !names.includes(name))).toEqual([]);
		expect(readOwnTerms.filter((name) => !ownTerms.includes(name))).toEqual([]);
	});

	// A variable written another way shows as it is, `{$nombre}`, and one left out leaves
	// `tAround` and `tPieces` without the value that they cut the text around.
	it('read the variables of English, no more, no fewer', () => {
		const reference = new Map(files.flatMap(({ resource }) => readVariables(resource)));
		const differing = parse(own)
			.flatMap(({ resource }) => readVariables(resource))
			.filter(([name, read]) => read !== (reference.get(name) ?? ''));
		expect(differing).toEqual([]);
	});

	// A key that no value takes falls back to the default variant without an error.
	it('choose their variants by the words of English, or by the forms of their numbers', () => {
		const reference = files.map(({ resource }) => resource);
		const wrong = parse(own).flatMap(({ resource }) =>
			wrongVariants(language, resource, reference)
		);
		expect(wrong).toEqual([]);
	});

	// A learner who doesn't read the language shown finds theirs by its name.
	it('name each language as English does, in its own language', () => {
		const { bundle } = createBundle(language, own);
		const { bundle: reference } = createBundle('en', english);
		const named = LANGUAGES.map(languageMessage).filter((name) => bundle.hasMessage(name));
		expect(named.map((name) => formatMessage([bundle], name))).toEqual(
			named.map((name) => formatMessage([reference], name))
		);
	});
});

describe('the names that the code writes', () => {
	it('are each written as they are, or built by the function of a family', () => {
		const unread = calls
			.filter(
				({ name, builder }) =>
					name === undefined && !(builder !== undefined && Object.hasOwn(FAMILIES, builder))
			)
			.map(({ file, line }) => `${file}:${line}`);
		expect(unread).toEqual([]);
	});

	it('are read by `t` under its own name: never renamed, never given as a value', () => {
		const named = Object.entries(sources).flatMap(([file, source]) =>
			readMentions(source).map((line) => `${file}:${line}`)
		);
		expect(named).toEqual([]);
	});

	it('each have their message', () => {
		expect(written.size).toBeGreaterThan(0);
		expect([...written].filter((name) => !defined.includes(name))).toEqual([]);
	});

	it('are never a name of a family: its function builds it', () => {
		const prefixes = Object.values(FAMILIES).map(({ prefix }) => prefix);
		expect(
			[...written].filter((name) => prefixes.some((prefix) => name.startsWith(prefix)))
		).toEqual([]);
	});
});

describe('the messages', () => {
	it('are each read by the code, or belong to a family', () => {
		const built = Object.values(FAMILIES).flatMap(({ names, optional = [] }) => [
			...names,
			...optional
		]);
		expect(defined.filter((name) => !written.has(name) && !built.includes(name))).toEqual([]);
	});
});

describe.each(Object.entries(FAMILIES))('the family of %s', (builder, family) => {
	const { prefix, names, optional = [] } = family;
	// The messages of a family that nothing builds any more would stay, read by no one; and the
	// name of the function is a text here, which nothing else ties to the function.
	it('is built by its function, which the code calls', () => {
		expect(calls.filter((call) => call.builder === builder).length).toBeGreaterThan(0);
	});

	it('has a message for each of its names, and no other message has its prefix', () => {
		expect(names.length).toBeGreaterThan(0);
		const ofFamily = defined.filter((name) => name.startsWith(prefix));
		expect(names.filter((name) => !ofFamily.includes(name))).toEqual([]);
		expect(ofFamily.filter((name) => !names.includes(name) && !optional.includes(name))).toEqual(
			[]
		);
	});
});
