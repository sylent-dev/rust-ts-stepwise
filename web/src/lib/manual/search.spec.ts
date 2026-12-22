import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LANGUAGES, loadLanguage, t } from '#lib/i18n.ts';
import { loadManual, sectionTitle, type Section, websiteManual } from './manual.ts';
import { anchorsOf } from './manual-section.ts';
import {
	fold,
	foldQuery,
	search,
	searchIndex,
	type Findable,
	type Group,
	SUGGESTED_COMMAND
} from './search.ts';

let manual: readonly Section[];
let index: Findable[];

beforeAll(async () => {
	manual = await loadManual();
	index = searchIndex(manual, sectionTitle);
});

/** The results as text: each place, its names joined, with the names of its results. */
function read(groups: readonly Group[]): [string, string[]][] {
	return groups.map(({ place, results }) => [
		place.map((name) => name.map(({ text }) => text).join('')).join(' › '),
		results.map(({ name }) =>
			[...name.before, ...name.found, ...name.after].map(({ text }) => text).join('')
		)
	]);
}

describe('fold', () => {
	it('reads the case, the accents and an underscore as the search compares them', () => {
		expect(fold('Turn_Left()')).toBe('turn left()');
		expect(fold('Répéter À')).toBe('repeter a');
		expect(fold('un mot')).toBe('un mot');
	});

	it('keeps the length of the text, so that a letter found lies at the same place', () => {
		for (const text of ['İstanbul', 'ﬁn', 'a😀b', 'Ça_va']) {
			expect(fold(text)).toHaveLength(text.length);
		}
	});

	it('reads the spaces around the letters typed and in a row as one', () => {
		expect(foldQuery('  turn   LEFT ')).toBe('turn left');
	});
});

describe('search', () => {
	it('finds the sections, the parts and the entries by their names, each under its place', () => {
		expect(read(search(index, 'paint'))).toEqual([
			['2. Commands', ['Paint']],
			['2. Commands › Paint', ['start_painting(color)', 'stop_painting()']],
			['2. Commands › Sense', ['is_painting()']],
			['10. The map', ['Paint']],
			['10. The map › Paint', ['Paint', 'Painted passages']],
			['10. The map › Goals', ['Paint to do']]
		]);
	});

	it('finds a section, which lies in the manual and opens at its top', () => {
		const [group, ...others] = search(index, 'loop');
		expect(others).toEqual([]);
		expect(group?.place).toEqual([]);
		expect(group?.results.map(({ findable }) => findable)).toEqual([
			{ name: [{ text: '5. Loops', code: false }], place: [], section: 'loops', language: 'en' }
		]);
	});

	it('gives each place and each result the language of its section, the place of the sections none', () => {
		const translated = manual.map((section) =>
			section.name === 'commands' ? { ...section, language: 'fr' as const } : section
		);
		const groups = search(searchIndex(translated, sectionTitle), 'paint');
		expect(
			groups.map(({ place, language, results }) => [
				place.length,
				language,
				results.map(({ findable }) => findable.language)
			])
		).toEqual([
			[1, 'fr', ['fr']],
			[2, 'fr', ['fr', 'fr']],
			[2, 'fr', ['fr']],
			[1, 'en', ['en']],
			[2, 'en', ['en', 'en']],
			[2, 'en', ['en']]
		]);
		const [sections] = search(searchIndex(translated, sectionTitle), 'command');
		expect([sections?.place, sections?.language]).toEqual([[], undefined]);
		expect(sections?.results.map(({ findable }) => findable.language)).toEqual(['fr']);
	});

	it('reads an underscore as a space, and finds each name of an entry apart, at its own anchor', () => {
		const found = (query: string) =>
			search(index, query).flatMap(({ results }) =>
				results.map(({ findable }) => [findable.section, findable.anchor])
			);
		expect(found('turn left')).toEqual([['commands', 'turn_left']]);
		expect(found('LEFT_IS')).toEqual([
			['commands', 'left_is_clear'],
			['commands', 'left_is']
		]);
	});

	it('cuts a name around the letters found, across its words and its code', () => {
		const names = (query: string) =>
			search(index, query).flatMap(({ results }) => results.map(({ name }) => name));
		expect(names('a missing :')).toEqual([
			{
				before: [],
				found: [
					{ text: 'A missing ', code: false },
					{ text: ':', code: true }
				],
				after: []
			}
		]);
		expect(names('out its IF')).toEqual([
			{
				before: [
					{ text: 'else', code: true },
					{ text: ' with', code: false }
				],
				found: [
					{ text: 'out its ', code: false },
					{ text: 'if', code: true }
				],
				after: []
			}
		]);
		expect(names('painted pass')).toEqual([
			{
				before: [],
				found: [{ text: 'Painted pass', code: false }],
				after: [{ text: 'ages', code: false }]
			}
		]);
	});

	it('writes the words of code of a place in their font', () => {
		const [group] = search(index, 'misspelled');
		expect(group?.place).toEqual([
			[{ text: '9. Errors', code: false }],
			[{ text: 'NameError', code: true }]
		]);
	});

	it('finds nothing for letters that are only spaces, nor for a word the manual lacks', () => {
		expect(search(index, '   ')).toEqual([]);
		expect(search(index, 'pizza')).toEqual([]);
	});

	it('opens every part and every entry at an anchor of its section', () => {
		for (const findable of index) {
			if (findable.anchor === undefined) continue;
			const section = manual.find(({ name }) => name === findable.section);
			expect(section && anchorsOf(section.text)).toContain(findable.anchor);
		}
	});
});

// The word that the search suggests is one of the manual of its language.
describe.each(LANGUAGES)('the search in %s', (language) => {
	let found: Findable[] = [];
	beforeAll(async () => {
		await loadLanguage(language);
		found = searchIndex(await websiteManual(language), sectionTitle);
	});
	afterAll(async () => {
		await loadLanguage('en');
	});

	it('finds something for each word that the search finding nothing suggests', () => {
		for (const word of [SUGGESTED_COMMAND, t('manual-search-try-word')]) {
			expect(search(found, word), word).not.toEqual([]);
		}
	});
});
