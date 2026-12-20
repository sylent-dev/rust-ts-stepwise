// The script of `src/app.html` that gives the page its language, before anything shows (see
// Interface language in specs.md). It can't share the code of the application, which loads after
// it: these tests run it against what the application saves and writes in the address, so that
// the two stay in step.

import { describe, expect, it } from 'vitest';
import { LANGUAGES, type Language } from '#lib/i18n.ts';
import { reloadAddress } from '#lib/settings/language-change.ts';
import { saveSettings, SETTINGS_KEY } from '#lib/settings/saved-settings.ts';
import { DEFAULT_SETTINGS } from '#lib/settings/settings.ts';
import { openStore, type Backend } from '#lib/storage/store.ts';
import { memoryBackend } from '#lib/storage/test-support.ts';
import page from '../../app.html?raw';
import { pageScripts, runPageScript } from './test-support.ts';

/** The script of the page that gives it its language. */
const script = pageScripts(page).find((text) => text.includes("setAttribute('lang'")) ?? '';

/** The language that the page is written in, which it keeps without JavaScript. */
const WRITTEN = /<html lang="([^"]+)"/.exec(page)?.[1];

interface Browser {
	/** What the browser hands as its `localStorage`, or what it throws when asked for it. */
	storage?: Backend | Error;
	/**
	 * The languages of the browser, the first preferred, as `navigator.languages` gives them;
	 * `null` for a browser that doesn't give the list.
	 */
	languages?: readonly string[] | null;
	/** The one language of a browser that doesn't give the list. */
	language?: string;
	/** The address of the page. */
	address?: string;
}

/** The language of the page once its script has run, in a browser made for the test. */
function languageAfter({
	storage = memoryBackend(),
	languages = ['en-US', 'en'],
	language = 'en-US',
	address = 'https://stepwise.example/levels'
}: Browser = {}): string | undefined {
	let tag = WRITTEN;
	const browser = {
		get localStorage() {
			if (storage instanceof Error) throw storage;
			return storage;
		},
		navigator: { languages: languages ?? undefined, language },
		location: { search: new URL(address).search },
		document: {
			documentElement: {
				setAttribute(name: string, value: string) {
					if (name === 'lang') tag = value;
				}
			}
		}
	};
	runPageScript(script, browser);
	return tag;
}

/** A storage that holds the settings that the application saves with `language`. */
function savedWith(language: Language): Backend {
	const storage = memoryBackend();
	saveSettings(
		openStore(
			() => storage,
			() => {}
		),
		{ ...DEFAULT_SETTINGS, language }
	);
	return storage;
}

describe('the script that gives the page its language', () => {
	it('is written for an old browser', () => {
		expect(script).not.toBe('');
		expect(script).not.toMatch(/=>|\b(const|let|class)\b|`|\?\.|\?\?|\.\.\.|catch\s*\{/);
	});

	it('knows the languages of the application', () => {
		const written = /var languages = (\[[^\]]*\]);/.exec(script)?.[1] ?? '[]';
		expect(JSON.parse(written.replace(/'/g, '"'))).toEqual(LANGUAGES);
	});

	it('is the language that the page is written in, English, without JavaScript', () => {
		expect(WRITTEN).toBe('en');
	});

	it.each(LANGUAGES)('gives the page the language %s that the application saved', (language) => {
		const other = language === 'en' ? 'fr-FR' : 'en-US';
		expect(languageAfter({ storage: savedWith(language), languages: [other] })).toBe(language);
	});

	it.each([
		['the first language of the browser that Stepwise speaks', ['de-DE', 'fr-CA', 'en'], 'fr'],
		['a tag in capitals', ['FR'], 'fr'],
		['English, when Stepwise speaks none of them', ['de-DE', 'es'], 'en'],
		['English, when the browser gives none', [], 'en']
	])('gives a page without a language saved %s', (_, languages, expected) => {
		expect(languageAfter({ languages })).toBe(expected);
	});

	it('reads the one language of a browser that doesn’t give the list', () => {
		expect(languageAfter({ languages: null, language: 'fr-BE' })).toBe('fr');
	});

	it.each([
		['damaged data', '{"language":"f'],
		['another version', '{"language":"fr","version":2}'],
		['a language that Stepwise doesn’t speak', '{"language":"de","version":1}']
	])('takes the language of the browser with %s', (_, value) => {
		const storage = memoryBackend({ [SETTINGS_KEY]: value });
		expect(languageAfter({ storage, languages: ['fr'] })).toBe('fr');
	});

	it('takes the language of the browser when the browser blocks the storage', () => {
		const blocked = new DOMException('The operation is insecure.', 'SecurityError');
		expect(languageAfter({ storage: blocked, languages: ['fr'] })).toBe('fr');
	});

	it('takes the language that the application wrote in the address, before the settings', () => {
		const address = reloadAddress('https://stepwise.example/levels/3?map=2#top', 'fr');
		expect(languageAfter({ storage: savedWith('en'), address })).toBe('fr');
	});

	it('leaves an address without a language to the settings', () => {
		const address = reloadAddress('https://stepwise.example/levels/3?language=fr&map=2', undefined);
		expect(languageAfter({ storage: savedWith('en'), languages: ['fr'], address })).toBe('en');
	});

	it('leaves a language of the address that Stepwise doesn’t speak to the settings', () => {
		const address = 'https://stepwise.example/levels?language=de';
		expect(languageAfter({ storage: savedWith('fr'), address })).toBe('fr');
	});
});
