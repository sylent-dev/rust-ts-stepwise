import { describe, expect, it } from 'vitest';
import { menuEntries } from '#lib/command-menu/words.ts';
import { check, Level, Sandbox, usedWords, vocabulary, type Outcome } from '#lib/core/core.ts';
import { levelMessage, loadLevels } from '#lib/levels/levels.ts';
import { loadTestCore } from '#lib/core/test-support.ts';
import { findMessage, t } from '#lib/i18n.ts';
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
	type ManualFiles
} from './manual.ts';
import {
	anchorsOf,
	type Block,
	type Example,
	type Inline,
	nameAnchor,
	plainText,
	type ManualSection,
	type Part,
	type PlayedExample
} from './manual-section.ts';
import { WORD_PLACES } from './word-places.ts';

loadTestCore();

/** The most steps an example runs: a few dozen, to be followed on its small map. */
const MAX_STEPS = 200;

/** The most steps an example runs on the map of a level, larger than its own. */
const MAX_STEPS_ON_A_LEVEL = 2_000;

/** A folder of the manual whose files are `texts`, by the names of their sections. */
function folder(texts: Record<string, string>): ManualFiles {
	return Object.fromEntries(
		Object.entries(texts).map(([name, text]) => [
			`/manual/en/${name}.md`,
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

/** The section of the manual named `name`. */
async function sectionNamed(name: string): Promise<ManualSection> {
	const found = (await loadManual()).find((section) => section.name === name);
	if (!found) throw new Error(`no section ${name}`);
	return found.text;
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

/**
 * When the errors of a family are found, as the column *Found* of the table of the families says
 * it, then the first sentence of its part, from the families that the checks and a run give.
 */
function whenFound(family: ErrorFamily): [string, string] {
	const before = FAMILIES_BEFORE_RUNNING.has(family);
	const running = FAMILIES_WHILE_RUNNING.has(family);
	if (before && running) {
		return [
			'Before or while running',
			'Found before running when Stepwise sees it in the code, while running otherwise.'
		];
	}
	if (before) return ['Before running', 'Found before running.'];
	if (running) return ['While running', 'Found while running.'];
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

/** The examples of the manual, each with the name of its section. */
async function manualExamples(): Promise<[string, Example][]> {
	const sections = await loadManual();
	return sections.flatMap(({ name, text }) =>
		blocksOf(text).flatMap((block): [string, Example][] =>
			block.kind === 'example' ? [[name, block.example]] : []
		)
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

/** The anchors of each section of the manual, by its name. */
async function manualAnchors(): Promise<Map<string, Set<string>>> {
	return new Map((await loadManual()).map(({ name, text }) => [name, new Set(anchorsOf(text))]));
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
		const sections = await readManual(folder(texts));
		expect(sections.map(({ name, number, text }) => [name, number, text.title])).toStrictEqual(
			SECTION_NAMES.map((name, index) => [name, index + 1, `The ${name}`])
		);
	});

	it('fail for a file that is missing, or that the manual cannot read', async () => {
		await expect(readManual(folder({}))).rejects.toThrow('manual: no file your-first-program.md');
		const texts = Object.fromEntries(SECTION_NAMES.map((name) => [name, '## No title']));
		await expect(readManual(folder(texts))).rejects.toThrow('a section starts with its title');
	});

	it('are known by their names, as an address holds them', () => {
		expect(isSectionName('commands')).toBe(true);
		expect(isSectionName('Commands')).toBe(false);
		expect(isSectionName('')).toBe(false);
	});
});

describe('the manual of the website', () => {
	it('has a file for each section, and none that is not one', () => {
		const files = Object.keys(import.meta.glob('/manual/en/*.md'));
		const names = files.map((path) => path.replace(/^\/manual\/en\/|\.md$/g, ''));
		expect(names.toSorted()).toStrictEqual([...SECTION_NAMES].toSorted());
	});

	it('names in Commands each built-in function and color as the command menu writes it, in its categories and order', async () => {
		const commands = (await loadManual()).find(({ name }) => name === 'commands');
		const written = commands?.text.parts.map((part) => [
			part.anchor,
			part.entries.flatMap((entry) => (entry.heading.kind === 'names' ? entry.heading.names : []))
		]);

		const menu = menuEntries(vocabulary());
		const categories = ['move', 'paint', 'carry', 'sense', 'write', 'colors'] as const;
		expect(written).toStrictEqual(
			categories.map((category) => [
				category,
				menu.filter((entry) => entry.category === category).map((entry) => entry.label)
			])
		);
	});

	it('draws in The map each element of the legend of a map, and the painted passages, once each, every entry with its drawing', async () => {
		const map = (await loadManual()).find(({ name }) => name === 'the-map');
		const drawn = drawnEntries(map?.text).map(({ drawing }) => drawing);
		expect(drawn.toSorted()).toStrictEqual([...MAP_ELEMENTS, 'painted-passages'].toSorted());
		const entries = map?.text.parts.flatMap((part) => part.entries);
		expect(drawn).toHaveLength(entries?.length ?? 0);
	});

	it('names each element of the map in The map as its legend does, so that the learner finds it there', async () => {
		const map = (await loadManual()).find(({ name }) => name === 'the-map');
		const named = drawnEntries(map?.text).flatMap(({ drawing, title }) =>
			drawing === 'painted-passages' ? [] : [{ title, legend: t(elementMessage(drawing, 'name')) }]
		);
		expect(named).toHaveLength(MAP_ELEMENTS.length);
		for (const { title, legend } of named) expect(title).toBe(legend);
	});

	it('links only to sections and anchors that exist', async () => {
		const anchors = await manualAnchors();
		const wrong: string[] = [];
		for (const { name, text } of await loadManual()) {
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

	it('has examples that the checks accept, on a map that the core reads, run to their end without error, but those that never end or have an error on purpose', async () => {
		const examples = await manualExamples();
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

	it('has in Errors how to read an error, the table of the families, then a part per family, in their order', async () => {
		const errors = await sectionNamed('errors');
		expect(errors.parts.map(({ anchor, title }) => [anchor, title])).toStrictEqual([
			['reading-an-error', [{ kind: 'text', text: 'Reading an error' }]],
			['the-families', [{ kind: 'text', text: 'The families' }]],
			...ERROR_FAMILIES.map((family) => [family.toLowerCase(), [{ kind: 'code', text: family }]])
		]);
	});

	it('has in each part of a family of Errors examples whose error is of that family, an example per entry but one', async () => {
		const [, , ...families] = (await sectionNamed('errors')).parts;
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

	it('links from the table of the families of Errors to each family and to each of its entries, in their order', async () => {
		const [, table, ...families] = (await sectionNamed('errors')).parts;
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

	it('says in Errors when the errors of each family are found, as the checks and a run find them', async () => {
		const [, table, ...families] = (await sectionNamed('errors')).parts;
		const lookup = table?.blocks.find((block) => block.kind === 'lookup');
		const rows = lookup?.kind === 'lookup' ? lookup.table.rows : [];
		// The column Found of its row, and the first sentence of its part.
		const written = ERROR_FAMILIES.map((family, index) => {
			const [, found = []] = rows[index] ?? [];
			const lead = families[index]?.blocks[0];
			const sentence = lead?.kind === 'paragraph' ? firstSentence(plainText(lead.inlines)) : '';
			return [family, plainText(found), sentence];
		});
		expect(written).toStrictEqual(ERROR_FAMILIES.map((family) => [family, ...whenFound(family)]));
	});

	it('opens each level at a place that exists, and a level without a hint at its start, so that the manual gives no hint either', async () => {
		const anchors = await manualAnchors();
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

	it('places each word of the language at a place that exists', async () => {
		const anchors = await manualAnchors();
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

	it('places each word that a part or an entry is named by at that part or entry', async () => {
		/** The word that a heading names, as the column New writes it: `start_painting()`. */
		const wordOf = (name: string) => name.replace(/\(.*\)$/, '()');
		const named: [string, string][] = [];
		for (const { name: section, text } of await loadManual()) {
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

	it('places each error, and the advice of a long line, at a place that exists', async () => {
		const anchors = await manualAnchors();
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

	it('leads the error of the example of each entry of Errors to that entry', async () => {
		const [, , ...families] = (await sectionNamed('errors')).parts;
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

	it('places each error in the part of its family, or at one of its entries', async () => {
		const [, , ...families] = (await sectionNamed('errors')).parts;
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

	it('leads an error to each entry of Errors, so that each is reached from the console', async () => {
		const [, , ...families] = (await sectionNamed('errors')).parts;
		const reached = new Set<string | undefined>([...Object.values(ERROR_PLACES), TEXT_PLUS_NUMBER]);
		const entries = families.flatMap((part) =>
			part.entries.map(({ anchor }) => `errors#${anchor}`)
		);
		expect(entries.filter((entry) => !reached.has(entry))).toStrictEqual([]);
	});

	it('has no example that passes every map of a level, so that the manual gives away no solution', async () => {
		const examples = await manualExamples();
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
