import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LANGUAGES, loadLanguage, t } from '#lib/i18n.ts';
import { loadManual, sectionTitle, type Section, websiteManual } from './manual.ts';
import { anchorsOf } from './manual-section.ts';
import type { Stretch } from './marked-text.ts';
import { search, type Group, SUGGESTED_COMMAND } from './search.ts';
import { type Findable, searchIndex } from './search-index.ts';
import { type Piece, textOf } from './text-pieces.ts';

let manual: readonly Section[];
let index: Findable[];

beforeAll(async () => {
	manual = await loadManual();
	index = searchIndex(manual, sectionTitle);
});

/** A text cut, as one line: the letters found between brackets. */
const read = (stretches: readonly Stretch[]) =>
	stretches.map(({ found, pieces }) => (found ? `[${textOf(pieces)}]` : textOf(pieces))).join('');

const placeOf = (place: readonly (readonly Piece[])[]) => place.map(textOf).join(' › ');

/** The groups as text: each place, with the names of its results. */
function named(groups: readonly Group[]): [string, string[]][] {
	return groups.map(({ place, results }) => [
		placeOf(place),
		results.map(({ name }) => name.map(({ pieces }) => textOf(pieces)).join(''))
	]);
}

/** The places that the results of `groups` open, as an address writes them. */
const opened = (groups: readonly Group[]) =>
	groups.flatMap(({ results }) =>
		results.map(({ section, anchor }) => (anchor === undefined ? section : `${section}#${anchor}`))
	);

const names = (query: string) => search(index, query).names;
const texts = (query: string) => search(index, query).texts;

describe('the names found', () => {
	it('are those of the sections, the parts and the entries, each under its place', () => {
		expect(named(names('paint'))).toEqual([
			['2. Commands', ['Paint']],
			['2. Commands › Paint', ['start_painting(color)', 'stop_painting()']],
			['2. Commands › Sense', ['is_painting()']],
			['10. The map', ['Paint']],
			['10. The map › Paint', ['Paint', 'Painted passages']],
			['10. The map › Goals', ['Paint to do']]
		]);
	});

	it('are, for a section, in the manual, and open it at its top', () => {
		const [group, ...others] = names('loop');
		expect(others).toEqual([]);
		expect(group?.place).toEqual([]);
		expect(group?.results).toEqual([
			{
				section: 'loops',
				language: 'en',
				name: [
					{ found: false, pieces: [{ text: '5. ', code: false }] },
					{ found: true, pieces: [{ text: 'Loop', code: false }] },
					{ found: false, pieces: [{ text: 's', code: false }] }
				]
			}
		]);
	});

	it('keep the language of their section, as their place, the place of the sections none', () => {
		const translated = manual.map((section) =>
			section.name === 'commands' ? { ...section, language: 'fr' as const } : section
		);
		const languages = (query: string) =>
			search(searchIndex(translated, sectionTitle), query).names.map(
				({ place, language, results }) => [
					place.length,
					language,
					results.map((result) => result.language)
				]
			);
		expect(languages('paint')).toEqual([
			[1, 'fr', ['fr']],
			[2, 'fr', ['fr', 'fr']],
			[2, 'fr', ['fr']],
			[1, 'en', ['en']],
			[2, 'en', ['en', 'en']],
			[2, 'en', ['en']]
		]);
		expect(languages('command')).toEqual([[0, undefined, ['fr']]]);
	});

	it('are each name of an entry apart, at its own anchor, an underscore read as a space', () => {
		expect(opened(names('turn left'))).toEqual(['commands#turn_left']);
		expect(opened(names('LEFT_IS'))).toEqual(['commands#left_is_clear', 'commands#left_is']);
	});

	it('hold the letters typed side by side, across words and code, or else each word on its own', () => {
		const cut = (query: string) =>
			names(query).flatMap(({ results }) => results.map(({ name }) => read(name)));
		expect(cut('a missing :')).toEqual(['[A missing :]']);
		expect(cut('out its IF')).toEqual(['else with[out its if]']);
		expect(cut('left turn')).toEqual(['[turn]_[left]()']);
	});

	it('are those of an entry together, when each holds a word typed alone', () => {
		const [group, ...others] = names('red yellow');
		expect(others).toEqual([]);
		expect(group?.results.map(({ anchor, name }) => [anchor, read(name)])).toEqual([
			['red', '[red], [yellow], blue']
		]);
		// The commas that the list writes between them are never found.
		expect(opened(names(','))).not.toContain('commands#red');
		// One of them holds both: it is found alone.
		expect(opened(names('left clear'))).toEqual(['commands#left_is_clear']);
	});

	it('write the words of code of their place in their font', () => {
		expect(names('misspelled')[0]?.place).toEqual([
			[{ text: '9. Errors', code: false }],
			[{ text: 'NameError', code: true }]
		]);
	});
});

describe('the texts found', () => {
	it('are those that no name found, each under its place, its sentence cut around the letters found', () => {
		expect(opened(names('remainder'))).toEqual([]);
		const [group, ...others] = texts('remainder');
		expect(others).toEqual([]);
		expect(placeOf(group?.place ?? [])).toBe('6. Variables');
		expect(group?.results.map(({ name, excerpt }) => [read(name), read(excerpt ?? [])])).toEqual([
			['Computing', '%, which gives the [remainder] of that division: 7 % 2 is 1.']
		]);
	});

	it('never give again what a name gave', () => {
		const { names, texts } = search(index, 'repeat');
		expect(opened(names)).toContain('loops#repeat');
		expect(opened(texts)).not.toContain('loops#repeat');
	});

	it('hold each word typed that the name lacks, those of the name marked in it', () => {
		const results = texts('turn_left quarter').flatMap((group) => group.results);
		const entry = results.find(({ anchor }) => anchor === 'turn_left');
		expect(read(entry?.name ?? [])).toBe('[turn]_[left]()');
		expect(read(entry?.excerpt ?? [])).toBe(
			'Turns the robot a [quarter] turn to its left, on its cell.'
		);
	});

	it('name an entry of several names by all of them, and open it once', () => {
		const results = texts('quotes').flatMap((group) => group.results);
		expect(results.map(({ anchor, name }) => [anchor, read(name)])).toContainEqual([
			'red',
			'red, yellow, blue'
		]);
	});

	it('leave a word of one or two letters aside, but a sign of the code', () => {
		expect(texts('if')).toEqual([]);
		expect(opened(texts('remainder of'))).toEqual(['variables#computing']);
		expect(opened(texts('%'))).toContain('variables#computing');
		// A sign of the sentences alone is none of the code.
		expect(opened(texts(';'))).toEqual([]);
		// The name alone, once a word too short follows it.
		expect(opened(texts('loops on'))).toContain('loops');
	});

	it('are neither those of the examples nor those of the tables', () => {
		// A variable of an example, which no sentence names.
		expect(search(index, 'terrain')).toEqual({ names: [], texts: [] });
	});
});

describe('the search', () => {
	it('finds nothing for letters that are only spaces, nor for a word the manual lacks', () => {
		expect(search(index, '   ')).toEqual({ names: [], texts: [] });
		expect(search(index, 'pizza')).toEqual({ names: [], texts: [] });
	});

	it('opens everything it may find at an anchor of its section', () => {
		for (const { names, section: name, anchor } of index) {
			const section = manual.find((one) => one.name === name);
			for (const { anchor: own } of [{ anchor }, ...names]) {
				if (own !== undefined) expect(section && anchorsOf(section.text)).toContain(own);
			}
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
			expect(search(found, word).names, word).not.toEqual([]);
		}
	});
});

// The words that a learner has in mind, which no name of the manual holds in French, since the words of
// the language are in English: each leads to the place that says it.
describe('the words of a learner in French', () => {
	let french: Findable[] = [];
	beforeAll(async () => {
		await loadLanguage('fr');
		french = searchIndex(await websiteManual('fr'), sectionTitle);
	});
	afterAll(async () => {
		await loadLanguage('en');
	});

	it.each([
		['avancer', 'commands#forward'],
		['tourner', 'commands#turn_left'],
		['tourner à gauche', 'commands#turn_left'],
		['peindre', 'commands#start_painting'],
		['effacer', 'commands#start_erasing'],
		['ramasser', 'commands#pick_up'],
		['déposer', 'commands#drop'],
		['afficher', 'commands#print'],
		['répéter', 'loops#repeat'],
		['renvoyer', 'functions#return'],
		['retourner une valeur', 'functions#return'],
		['additionner', 'variables#computing'],
		['créer une variable', 'variables#let'],
		['créer une fonction', 'functions#function'],
		['prendre un objet', 'commands#pick_up'],
		['poser', 'commands#drop'],
		['lever le pinceau', 'commands#stop_painting'],
		['arrêter de peindre', 'commands#stop_painting'],
		['arrêter d’effacer', 'commands#stop_erasing'],
		['reculer', 'functions#define-before-calling'],
		['répéter tant que', 'loops#while'],
		['tourner à gauche ?', 'commands#turn_left']
	])('%s leads to %s', (word, place) => {
		const { names, texts } = search(french, word);
		expect([...opened(names), ...opened(texts)]).toContain(place);
	});
});
