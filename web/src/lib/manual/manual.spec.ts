import { beforeAll, describe, expect, it } from 'vitest';
import { categoryMessage, menuEntries } from '#lib/command-menu/words.ts';
import { check, Level, Sandbox, usedWords, vocabulary, type Outcome } from '#lib/core/core.ts';
import { levelMessage, loadLevels } from '#lib/levels/levels.ts';
import { loadTestCore, shapeOf } from '#lib/core/test-support.ts';
import { findMessage, isLanguage, type Language, LANGUAGES, loadLanguage, t } from '#lib/i18n.ts';
import { elementMessage, MAP_ELEMENTS } from '#lib/legend/legend.ts';
import { ERROR_FAMILIES, type ErrorFamily } from '#lib/errors/error-family.ts';
import {
	CHECK_ERROR_FAMILIES,
	errorText,
	FAMILIES_BEFORE_RUNNING
} from '#lib/errors/error-text.ts';
import {
	FAMILIES_WHILE_RUNNING,
	RUNTIME_ERROR_FAMILIES,
	runtimeErrorText
} from '#lib/errors/runtime-error-text.ts';
import type { DrawingName } from './drawings.ts';
import { placeOf, type ManualPlace } from './manual-link.ts';
import {
	checkErrorPlace,
	ERROR_PLACES,
	LONG_LINE_PLACE,
	runtimeErrorPlace,
	TEXT_PLUS_NUMBER
} from './error-places.ts';
import { exampleLines, wavePlace } from './example-lines.ts';
import {
	isSectionName,
	loadManual,
	readManual,
	SECTION_NAMES,
	type ManualFiles,
	type Section,
	websiteManual
} from './manual.ts';
import {
	anchorsOf,
	type Block,
	type Example,
	type Inline,
	nameAnchor,
	type ManualSection,
	type Part,
	type PlayedExample
} from './manual-section.ts';
import { plainText } from './text-pieces.ts';
import { WORD_PLACES } from './word-places.ts';

loadTestCore();

/** The most steps an example runs: a few dozen, to be followed on its small map. */
const MAX_STEPS = 200;

/** The most steps an example runs on the map of a level, larger than its own. */
const MAX_STEPS_ON_A_LEVEL = 2_000;

/** A folder of the manual in `language` whose files are `texts`, by the names of their sections. */
function folder(texts: Record<string, string>, language: Language = 'en'): ManualFiles {
	return Object.fromEntries(
		Object.entries(texts).map(([name, text]) => [
			`/manual/${language}/${name}.md`,
			() => Promise.resolve(text)
		])
	);
}

/** The entries of a section drawn above their titles, with their drawings and their titles. */
function drawnEntries(
	section: ManualSection | undefined
): { drawing: DrawingName; title: string }[] {
	return (section?.parts ?? []).flatMap(({ entries }) =>
		entries.flatMap(({ heading }) =>
			heading.kind === 'title' && heading.drawing !== undefined
				? [{ drawing: heading.drawing, title: plainText(heading.title) }]
				: []
		)
	);
}

/** The blocks of a section, wherever they stand: before its parts, in a part, in an entry. */
function blocksOf(section: {
	blocks: readonly Block[];
	parts: readonly { blocks: readonly Block[]; entries: readonly { blocks: readonly Block[] }[] }[];
}): Block[] {
	return [
		...section.blocks,
		...section.parts.flatMap((part) => [
			...part.blocks,
			...part.entries.flatMap((entry) => entry.blocks)
		])
	];
}

/**
 * What `read` gives in the language `language`, the messages of the interface in it, which a
 * function of the interface reads with `t`; English again after it.
 */
async function inLanguage<Read>(language: Language, read: () => Read): Promise<Read> {
	await loadLanguage(language);
	try {
		return read();
	} finally {
		await loadLanguage('en');
	}
}

/** The section named `name` of `manual`. */
function sectionIn(manual: readonly Section[], name: string): Section {
	const found = manual.find((section) => section.name === name);
	if (!found) throw new Error(`no section ${name}`);
	return found;
}

/** The examples of a part, before its entries and in them. */
function examplesOf(part: Part): Example[] {
	return [...part.blocks, ...part.entries.flatMap((entry) => entry.blocks)].flatMap((block) =>
		block.kind === 'example' ? [block.example] : []
	);
}

/**
 * Plays an example on its map, up to its end or a number of steps, then gives how it stopped:
 * nothing while it still runs.
 */
function played({ code, map }: PlayedExample): Outcome | undefined {
	using sandbox = Sandbox.fromMap(map);
	using run = sandbox.start(code);
	let steps = 0;
	while (run.line !== undefined && steps < MAX_STEPS) {
		run.step();
		steps += 1;
	}
	return run.outcome();
}

/**
 * The family of the error of an example: the first one that the checks find, or the one that stops
 * it while it runs.
 */
function familyOf(example: Example): ErrorFamily | undefined {
	if (example.end === 'refused') {
		const [first] = check(example.code);
		return first && errorText(first).family;
	}
	const outcome = played(example);
	return outcome?.type === 'failed' ? runtimeErrorText(outcome.error).family : undefined;
}

/**
 * The entry of *Errors* that has no example: it would take at least 100 seconds to reach its error,
 * at two steps per second.
 */
const WITHOUT_EXAMPLE = 'endless-recursion';

/** When the errors of a family are found: before running, while running, or either. */
type FoundWhen = 'before' | 'running' | 'either';

/** The text of the column *Found* of a family, then the first sentence of its part. */
type FoundSentences = readonly [found: string, lead: string];

/**
 * How *Errors* says, in each language, when the errors of a family are found: the column *Found*
 * of the table of the families, then the first sentence of the part of the family.
 */
const FOUND_WHEN = {
	en: {
		before: ['Before running', 'Found before running.'],
		running: ['While running', 'Found while running.'],
		either: [
			'Before or while running',
			'Found before running when Stepwise sees it in the code, while running otherwise.'
		]
	},
	fr: {
		before: ['Avant l’exécution', 'Trouvée avant l’exécution.'],
		running: ['Pendant l’exécution', 'Trouvée pendant l’exécution.'],
		either: [
			'Avant ou pendant l’exécution',
			'Trouvée avant l’exécution quand Stepwise la voit dans le code, pendant l’exécution sinon.'
		]
	}
} satisfies Record<Language, Record<FoundWhen, FoundSentences>>;

/**
 * When the errors of a family are found, as *Errors* says it in `language` (`FOUND_WHEN`), from
 * the families that the checks and a run give.
 */
function whenFound(family: ErrorFamily, language: Language): FoundSentences {
	const before = FAMILIES_BEFORE_RUNNING.has(family);
	const running = FAMILIES_WHILE_RUNNING.has(family);
	const sentences = FOUND_WHEN[language];
	if (before && running) return sentences.either;
	if (before) return sentences.before;
	if (running) return sentences.running;
	throw new Error(`${family}: neither the checks nor a run give an error of this family`);
}

/** A place as a level file writes it: `errors#tab`. */
function written({ section, anchor }: ManualPlace): string {
	return anchor === undefined ? section : `${section}#${anchor}`;
}

/**
 * The place of the manual that the error of an example leads to: that of the first error that the
 * checks find, or of the one that stops it while it runs.
 */
function errorPlaceOf(example: Example): string | undefined {
	if (example.end === 'refused') {
		const [first] = check(example.code);
		return first && written(checkErrorPlace(first));
	}
	const outcome = played(example);
	const place = outcome?.type === 'failed' ? runtimeErrorPlace(outcome.error) : undefined;
	return place && written(place);
}

/** The first sentence of a text, up to its first full stop followed by a space, or the whole. */
function firstSentence(text: string): string {
	const end = text.indexOf('. ');
	return end === -1 ? text : text.slice(0, end + 1);
}

/** The examples of a section, wherever they stand, in their order. */
function examplesIn(section: ManualSection): Example[] {
	return blocksOf(section).flatMap((block) => (block.kind === 'example' ? [block.example] : []));
}

/** The examples of `manual`, each with the name of its section. */
function manualExamples(manual: readonly Section[]): [string, Example][] {
	return manual.flatMap(({ name, text }) =>
		examplesIn(text).map((example): [string, Example] => [name, example])
	);
}

/**
 * What an example does on its map, which a translation of it does the same: the lines it runs in
 * their order and how it stops, its error by its code and its line, the world it leaves and the
 * lines it prints, by their number; for one that the checks refuse, its errors by their codes and
 * their lines.
 */
function doneBy(example: Example): unknown {
	if (example.end === 'refused') {
		return check(example.code).map(({ kind, span }) => [kind.code, span.line]);
	}
	using sandbox = Sandbox.fromMap(example.map);
	using run = sandbox.start(example.code);
	const lines: number[] = [];
	let printed = 0;
	while (run.line !== undefined && run.steps < MAX_STEPS) {
		lines.push(run.line);
		run.step();
		printed += run.printed()?.split('\n').length ?? 0;
	}
	const outcome = run.outcome();
	return {
		lines,
		outcome:
			outcome?.type === 'failed' ? [outcome.error.kind.code, outcome.error.span.line] : outcome,
		world: run.world(),
		printed
	};
}

/**
 * The drawings of a section, in their order: the element of *The map* that each entry draws
 * above its title.
 */
function drawingsIn(section: ManualSection): (DrawingName | undefined)[] {
	return section.parts.flatMap(({ entries }) =>
		entries.map(({ heading }) => (heading.kind === 'title' ? heading.drawing : undefined))
	);
}

/** Whether `code` passes the map of index `map` of `level`, within a number of steps. */
function passes(level: Level, map: number, code: string): boolean {
	using run = level.start(map, code);
	while (run.line !== undefined && run.steps < MAX_STEPS_ON_A_LEVEL) run.step();
	return run.outcome()?.type === 'passed';
}

/** The places that the pieces of a sentence link to. */
function linksOf(inlines: readonly Inline[]): ManualPlace[] {
	return inlines.flatMap((inline) => {
		if (inline.kind === 'link') return [inline.to, ...linksOf(inline.children)];
		if (inline.kind === 'strong' || inline.kind === 'emphasis') return linksOf(inline.children);
		return [];
	});
}

/**
 * The sentences of a block: its paragraph, the items of its list, the headings and the cells of
 * its tables.
 */
function sentencesOf(block: Block): (readonly Inline[])[] {
	switch (block.kind) {
		case 'paragraph':
			return [block.inlines];
		case 'list':
			return [...block.items];
		case 'tables':
			return block.tables.flatMap((table) => [
				...table.columns.map((column) => column.title),
				...table.rows.flat()
			]);
		case 'lookup':
			return [...block.table.columns, ...block.table.rows.flat()];
		case 'example':
			return [];
	}
}

/** The anchors of each section of `manual`, by its name. */
function anchorsIn(manual: readonly Section[]): Map<string, Set<string>> {
	return new Map(manual.map(({ name, text }) => [name, new Set(anchorsOf(text))]));
}

/** Why `place` leads nowhere among `anchors`; nothing when it leads to a place that exists. */
function missingPlace(
	anchors: ReadonlyMap<string, ReadonlySet<string>>,
	{ section, anchor }: ManualPlace
): string | undefined {
	const there = anchors.get(section);
	if (!there) return `no section ${section}`;
	if (anchor !== undefined && !there.has(anchor)) return `no anchor ${anchor} in ${section}`;
	return undefined;
}

describe('the sections of the manual', () => {
	it('are read from their files, in their order, numbered from 1', async () => {
		const texts = Object.fromEntries(SECTION_NAMES.map((name) => [name, `# The ${name}`]));
		const sections = await readManual(folder(texts), 'en');
		expect(
			sections.map(({ name, number, language, text }) => [name, number, language, text.title])
		).toStrictEqual(SECTION_NAMES.map((name, index) => [name, index + 1, 'en', `The ${name}`]));
	});

	it('are read in the language asked for, and in English where it has no file', async () => {
		const english = Object.fromEntries(SECTION_NAMES.map((name) => [name, `# The ${name}`]));
		const files = { ...folder(english), ...folder({ loops: '# Les boucles' }, 'fr') };
		const sections = await readManual(files, 'fr');
		expect(sections.map(({ name, language, text }) => [name, language, text.title])).toStrictEqual(
			SECTION_NAMES.map((name) =>
				name === 'loops' ? [name, 'fr', 'Les boucles'] : [name, 'en', `The ${name}`]
			)
		);
	});

	it('fail for a file that is missing, or that the manual cannot read', async () => {
		await expect(readManual(folder({}), 'en')).rejects.toThrow(
			'manual: no file your-first-program.md'
		);
		await expect(readManual(folder({}), 'fr')).rejects.toThrow(
			'manual: no file your-first-program.md'
		);
		const texts = Object.fromEntries(SECTION_NAMES.map((name) => [name, '## No title']));
		await expect(readManual(folder(texts), 'en')).rejects.toThrow(
			'a section starts with its title'
		);
	});

	it('are known by their names, as an address holds them', () => {
		expect(isSectionName('commands')).toBe(true);
		expect(isSectionName('Commands')).toBe(false);
		expect(isSectionName('')).toBe(false);
	});
});

describe('the manual of the website', () => {
	// English has every section; a translation, those it has translated so far.
	it('has a file for each section in English, and in a translation none that is not one', () => {
		const files = Object.keys(import.meta.glob('/manual/*/*.md')).map((path) => {
			const [, language = '', name = ''] = /^\/manual\/([^/]+)\/(.+)\.md$/.exec(path) ?? [];
			return { language, name };
		});
		expect(files.filter(({ language }) => !isLanguage(language))).toEqual([]);
		const named = (language: string) =>
			files.filter((file) => file.language === language).map(({ name }) => name);
		expect(named('en').toSorted()).toStrictEqual([...SECTION_NAMES].toSorted());
		for (const language of LANGUAGES) {
			expect(named(language).filter((name) => !isSectionName(name))).toEqual([]);
		}
	});

	it('reads the sections of the language of the page, English in a test', async () => {
		const sections = await loadManual();
		expect(sections.map(({ language }) => language)).toStrictEqual(SECTION_NAMES.map(() => 'en'));
	});
});

// In each language: its sections, and those that it doesn't translate yet, in English.
describe.each(LANGUAGES)('the manual of the website in %s', (language) => {
	let manual: readonly Section[] = [];
	let english: readonly Section[] = [];
	beforeAll(async () => {
		[manual, english] = await Promise.all([websiteManual(language), websiteManual('en')]);
	});

	// A section of a translation is the English one in its language: an address is the same in
	// every language, and the text names the lines of its examples.
	it.skipIf(language === 'en')(
		'translates each section with the anchors of English, in their order, its examples doing what they do in English',
		() => {
			for (const section of manual) {
				const reference = sectionIn(english, section.name);
				expect(anchorsOf(section.text), section.name).toStrictEqual(anchorsOf(reference.text));
				expect(drawingsIn(section.text), section.name).toStrictEqual(drawingsIn(reference.text));
				const examples = examplesIn(section.text);
				const references = examplesIn(reference.text);
				expect(examples.length, `${section.name}: its examples`).toBe(references.length);
				for (const [index, example] of examples.entries()) {
					const original = references[index];
					const where = `${section.name}: the example ${JSON.stringify(original?.code.split('\n')[0])}`;
					expect(example.end, where).toBe(original?.end);
					if (example.end !== 'refused' && original?.end !== 'refused') {
						expect(example.map, `${where}, its map`).toBe(original?.map);
					}
					expect(shapeOf(example.code), where).toStrictEqual(shapeOf(original?.code ?? ''));
					expect(doneBy(example), where).toStrictEqual(original && doneBy(original));
				}
			}
		}
	);

	it('names in Commands each built-in function and color as the command menu writes it, in its categories and order', async () => {
		const commands = sectionIn(manual, 'commands');
		const categories = ['move', 'paint', 'carry', 'sense', 'write', 'colors'] as const;
		// The command menu and its groups in the language of the section.
		const { menu, titles } = await inLanguage(commands.language, () => ({
			menu: menuEntries(vocabulary()),
			titles: categories.map((category) => t(categoryMessage(category)))
		}));
		const written = commands.text.parts.map((part) => [
			part.anchor,
			plainText(part.title),
			part.entries.flatMap((entry) => (entry.heading.kind === 'names' ? entry.heading.names : []))
		]);

		expect(written).toStrictEqual(
			categories.map((category, index) => [
				category,
				titles[index],
				menu.filter((entry) => entry.category === category).map((entry) => entry.label)
			])
		);
	});

	it('draws in The map each element of the legend of a map, and the painted passages, once each, every entry with its drawing', () => {
		const map = sectionIn(manual, 'the-map');
		const drawn = drawnEntries(map.text).map(({ drawing }) => drawing);
		expect(drawn.toSorted()).toStrictEqual([...MAP_ELEMENTS, 'painted-passages'].toSorted());
		const entries = map.text.parts.flatMap((part) => part.entries);
		expect(drawn).toHaveLength(entries.length);
	});

	it('names each element of the map in The map as its legend does, so that the learner finds it there', async () => {
		const map = sectionIn(manual, 'the-map');
		// The legend in the language of the section.
		const named = await inLanguage(map.language, () =>
			drawnEntries(map.text).flatMap(({ drawing, title }) =>
				drawing === 'painted-passages'
					? []
					: [{ title, legend: t(elementMessage(drawing, 'name')) }]
			)
		);
		expect(named).toHaveLength(MAP_ELEMENTS.length);
		for (const { title, legend } of named) expect(title).toBe(legend);
	});

	it('links only to sections and anchors that exist', () => {
		const anchors = anchorsIn(manual);
		const wrong: string[] = [];
		for (const { name, text } of manual) {
			const sentences = [
				text.lead,
				...text.parts.map((part) => part.title),
				...blocksOf(text).flatMap(sentencesOf)
			];
			for (const to of sentences.flatMap(linksOf)) {
				const missing = missingPlace(anchors, to);
				if (missing !== undefined) wrong.push(`${name}: a link, ${missing}`);
			}
		}
		// Every link that leads nowhere, named at once.
		expect(wrong).toStrictEqual([]);
	});

	it('has examples that the checks accept, on a map that the core reads, run to their end without error, but those that never end or have an error on purpose', () => {
		const examples = manualExamples(manual);
		expect(examples.length).toBeGreaterThan(0);
		for (const [name, example] of examples) {
			const { code } = example;
			const where = `${name}: the example ${JSON.stringify(code.split('\n')[0])}`;
			if (example.end === 'refused') {
				// One error, which its console says and its wave shows, on a line of its code.
				const errors = check(code);
				expect(errors, `${where} is refused`).toHaveLength(1);
				const [error] = errors;
				const lines = error ? exampleLines(code, wavePlace(code, error.span)) : [];
				expect(
					lines.some((line) => line.wave !== undefined),
					`${where} shows its wave`
				).toBe(true);
				continue;
			}
			expect(check(code), where).toStrictEqual([]);
			const outcome = played(example);
			switch (example.end) {
				case 'ends':
					expect(outcome, where).toStrictEqual({ type: 'ended' });
					break;
				case 'endless':
					// Still running, and printing nothing: its console, which has the room of what an
					// example prints once played to its end, would grow as it plays.
					expect(outcome, `${where} never ends`).toBeUndefined();
					expect(usedWords(code), `${where} never ends`).not.toContain('print()');
					break;
				case 'fails':
					expect(outcome?.type, `${where} stops on an error`).toBe('failed');
					break;
			}
		}
	});

	it('has in Errors how to read an error, the table of the families, then a part per family, in their order', () => {
		const { text } = sectionIn(manual, 'errors');
		expect(text.parts.map(({ anchor }) => anchor)).toStrictEqual([
			'reading-an-error',
			'the-families',
			...ERROR_FAMILIES.map((family) => family.toLowerCase())
		]);
		// A family is a name of the language, the same in every language.
		expect(text.parts.slice(2).map(({ title }) => title)).toStrictEqual(
			ERROR_FAMILIES.map((family) => [{ kind: 'code', text: family }])
		);
	});

	it('says in Errors when the errors of each family are found, as the checks and a run find them', () => {
		const errors = sectionIn(manual, 'errors');
		const [, table, ...families] = errors.text.parts;
		const lookup = table?.blocks.find((block) => block.kind === 'lookup');
		const rows = lookup?.kind === 'lookup' ? lookup.table.rows : [];
		// The column Found of its row, and the first sentence of its part, in the language of the
		// section.
		const written = ERROR_FAMILIES.map((family, index) => {
			const [, found = []] = rows[index] ?? [];
			const lead = families[index]?.blocks[0];
			const sentence = lead?.kind === 'paragraph' ? firstSentence(plainText(lead.inlines)) : '';
			return [family, plainText(found), sentence];
		});
		expect(written).toStrictEqual(
			ERROR_FAMILIES.map((family) => [family, ...whenFound(family, errors.language)])
		);
	});

	it('has in each part of a family of Errors examples whose error is of that family, an example per entry but one', () => {
		const [, , ...families] = sectionIn(manual, 'errors').text.parts;
		for (const [index, part] of families.entries()) {
			const family = ERROR_FAMILIES[index];
			for (const example of examplesOf(part)) {
				const first = JSON.stringify(example.code.split('\n')[0]);
				expect(familyOf(example), `${String(family)}: the example ${first}`).toBe(family);
			}
			for (const entry of part.entries) {
				const examples = entry.blocks.filter((block) => block.kind === 'example');
				const expected = entry.anchor === WITHOUT_EXAMPLE ? 0 : 1;
				expect(examples.length, `${String(family)}: ${entry.anchor}`).toBe(expected);
			}
		}
	});

	it('links from the table of the families of Errors to each family and to each of its entries, in their order', () => {
		const [, table, ...families] = sectionIn(manual, 'errors').text.parts;
		const lookup = table?.blocks.find((block) => block.kind === 'lookup');
		const rows = lookup?.kind === 'lookup' ? lookup.table.rows : [];
		const address = (anchor: string) => `errors#${anchor}`;
		expect(
			rows.map(([family = [], , common = []]) =>
				[...linksOf(family), ...linksOf(common)].map((to) => `${to.section}#${String(to.anchor)}`)
			)
		).toStrictEqual(
			families.map((part) => [
				address(part.anchor),
				...part.entries.map((entry) => address(entry.anchor))
			])
		);
	});

	it('places each word that a part or an entry is named by at that part or entry', () => {
		/** The word that a heading names, as the column New writes it: `start_painting()`. */
		const wordOf = (name: string) => name.replace(/\(.*\)$/, '()');
		const named: [string, string][] = [];
		for (const { name: section, text } of manual) {
			for (const part of text.parts) {
				const [only, ...more] = part.title;
				if (only?.kind === 'code' && more.length === 0) {
					named.push([only.text, `${section}#${part.anchor}`]);
				}
				for (const { heading } of part.entries) {
					if (heading.kind !== 'names') continue;
					for (const name of heading.names) {
						named.push([wordOf(name), `${section}#${nameAnchor(name)}`]);
					}
				}
			}
		}
		const placed = new Map<string, string>(Object.entries(WORD_PLACES));
		const words = named.filter(([word]) => placed.has(word));
		// The parts of Conditions, Loops, Variables and Functions, and the entries of Commands.
		expect(words.length).toBeGreaterThan(30);
		for (const [word, place] of words) expect([word, placed.get(word)]).toEqual([word, place]);
	});

	it('leads the error of the example of each entry of Errors to that entry', () => {
		const [, , ...families] = sectionIn(manual, 'errors').text.parts;
		const led = families.flatMap((part) =>
			part.entries.flatMap(({ anchor, blocks }) =>
				blocks.flatMap((block): [string, string | undefined][] =>
					block.kind === 'example' ? [[anchor, errorPlaceOf(block.example)]] : []
				)
			)
		);
		const entries = families.flatMap((part) => part.entries.map(({ anchor }) => anchor));
		expect(led.map(([anchor]) => anchor)).toStrictEqual(
			entries.filter((anchor) => anchor !== WITHOUT_EXAMPLE)
		);
		expect(led).toStrictEqual(led.map(([anchor]) => [anchor, `errors#${anchor}`]));
	});

	it('has no example that passes every map of a level, so that the manual gives away no solution', async () => {
		const examples = manualExamples(manual);
		// The first level is passed by a few moves forward, which the first examples are.
		const [, ...levels] = await loadLevels();
		const solutions: string[] = [];
		for (const entry of levels) {
			using level = new Level(await entry.file());
			const maps = Array.from({ length: level.mapCount() }, (_, map) => map);
			for (const [name, { code, end }] of examples) {
				// A code that the checks refuse never runs.
				if (end === 'refused') continue;
				if (maps.every((map) => passes(level, map, code))) {
					const first = JSON.stringify(code.split('\n')[0]);
					solutions.push(`${name}: the example ${first} passes the level ${entry.name}`);
				}
			}
		}
		// Every example that gives a solution away, named at once.
		expect(solutions).toStrictEqual([]);
	});
});

// The places that the interface gives, the same in every language, which the anchors of a
// translation are.
describe('the places of the manual', () => {
	let manual: readonly Section[] = [];
	beforeAll(async () => {
		manual = await loadManual();
	});

	it('opens each level at a place that exists, and a level without a hint at its start, so that the manual gives no hint either', async () => {
		const anchors = anchorsIn(manual);
		const wrong: string[] = [];
		for (const entry of await loadLevels()) {
			using level = new Level(await entry.file());
			const written = level.manual();
			const hinted = findMessage(levelMessage(entry.name, 'hint')) !== undefined;
			if (written === undefined) {
				if (hinted) wrong.push(`${entry.name}: a hint, and no place of the manual`);
				continue;
			}
			if (!hinted) wrong.push(`${entry.name}: a place of the manual, and no hint`);
			const missing = missingPlace(anchors, placeOf(written));
			if (missing !== undefined) wrong.push(`${entry.name}: ${missing}`);
		}
		// Every level that leads nowhere, named at once.
		expect(wrong).toStrictEqual([]);
	});

	it('places each word of the language at a place that exists', () => {
		const anchors = anchorsIn(manual);
		const wrong: string[] = [];
		for (const [word, written] of Object.entries(WORD_PLACES)) {
			const missing = missingPlace(anchors, placeOf(written));
			if (missing !== undefined) wrong.push(`${word}: ${missing}`);
		}
		// Every word that leads nowhere, named at once.
		expect(wrong).toStrictEqual([]);
	});

	it('places each word that a level of the website brings, as the core gives it', async () => {
		const unplaced: string[] = [];
		for (const entry of await loadLevels()) {
			using level = new Level(await entry.file());
			for (const word of level.newWords()) {
				if (!Object.hasOwn(WORD_PLACES, word)) unplaced.push(`${entry.name}: ${word}`);
			}
		}
		expect(unplaced).toStrictEqual([]);
	});

	it('places each error, and the advice of a long line, at a place that exists', () => {
		const anchors = anchorsIn(manual);
		const places: [string, string | undefined][] = [
			...Object.entries(ERROR_PLACES),
			['binary-operands of + between a text and a number', TEXT_PLUS_NUMBER],
			['a long line', LONG_LINE_PLACE]
		];
		const wrong: string[] = [];
		for (const [subject, place] of places) {
			const missing = place === undefined ? undefined : missingPlace(anchors, placeOf(place));
			if (missing !== undefined) wrong.push(`${subject}: ${missing}`);
		}
		// Every error that leads nowhere, named at once.
		expect(wrong).toStrictEqual([]);
		// The internal error alone, a mistake of the core, leads nowhere.
		expect(places.filter(([, place]) => place === undefined)).toStrictEqual([
			['internal', undefined]
		]);
	});

	it('places each error in the part of its family, or at one of its entries', () => {
		const [, , ...families] = sectionIn(manual, 'errors').text.parts;
		// The family of each place of Errors: its part, and each entry of its part.
		const familyAt = new Map(
			families.flatMap((part, index) =>
				[part.anchor, ...part.entries.map(({ anchor }) => anchor)].map(
					(anchor): [string, ErrorFamily | undefined] => [`errors#${anchor}`, ERROR_FAMILIES[index]]
				)
			)
		);
		const familyOf = new Map<string, ErrorFamily | undefined>([
			...Object.entries(CHECK_ERROR_FAMILIES),
			...Object.entries(RUNTIME_ERROR_FAMILIES)
		]);
		/** The code of an error that a subject names: a word of another language is one code. */
		const codeOf = (subject: string) =>
			subject.startsWith('foreign-word-') ? 'foreign-word' : subject;
		const wrong = Object.entries(ERROR_PLACES).flatMap(([subject, place]) => {
			const family = familyOf.get(codeOf(subject));
			return place !== undefined && familyAt.get(place) !== family
				? [`${subject}, a ${String(family)}: ${place}`]
				: [];
		});
		// Every error placed in another family, named at once.
		expect(wrong).toStrictEqual([]);
		expect(familyAt.get(TEXT_PLUS_NUMBER)).toBe(familyOf.get('binary-operands'));
	});

	it('leads an error to each entry of Errors, so that each is reached from the console', () => {
		const [, , ...families] = sectionIn(manual, 'errors').text.parts;
		const reached = new Set<string | undefined>([...Object.values(ERROR_PLACES), TEXT_PLUS_NUMBER]);
		const entries = families.flatMap((part) =>
			part.entries.map(({ anchor }) => `errors#${anchor}`)
		);
		expect(entries.filter((entry) => !reached.has(entry))).toStrictEqual([]);
	});
});
