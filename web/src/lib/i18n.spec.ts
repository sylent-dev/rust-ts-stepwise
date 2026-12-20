// The reading of the Fluent files and the formatting of a message. The files themselves and the
// names that the code writes are checked by messages.spec.ts.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { adviceMessage } from '#lib/shell/window-size.ts';
import {
	createBundle,
	filesOf,
	findMessage,
	formatAround,
	formatMessage,
	formatPieces,
	isLanguage,
	LANGUAGE,
	LANGUAGES,
	loadLanguage,
	t,
	tAround,
	tPieces
} from './i18n.ts';

describe('the languages', () => {
	it('start with English, the reference', () => {
		expect(LANGUAGES[0]).toBe('en');
		expect(LANGUAGES).toContain('fr');
	});

	it('are known by their tags alone', () => {
		expect(LANGUAGES.every(isLanguage)).toBe(true);
		for (const other of ['', 'EN', 'fr-FR', 'de', undefined, 1]) {
			expect(isLanguage(other)).toBe(false);
		}
	});

	it('give English to a page that names none, as in a test', () => {
		expect(LANGUAGE).toBe('en');
	});

	it('each have the files of their folder', () => {
		const files = {
			'/locales/en/interface.ftl': 'en',
			'/locales/fr/interface.ftl': 'fr',
			'/locales/fr/levels.ftl': 'fr',
			'/locales/french/interface.ftl': 'other'
		};
		expect(filesOf('fr', files)).toEqual({
			'/locales/fr/interface.ftl': 'fr',
			'/locales/fr/levels.ftl': 'fr'
		});
		expect(filesOf('en', files)).toEqual({ '/locales/en/interface.ftl': 'en' });
	});
});

describe('createBundle', () => {
	it('reads the files of a language into one bundle', () => {
		const { bundle, errors } = createBundle('en', {
			'en/interface.ftl': 'greeting = Hello!\n',
			'en/levels.ftl': 'title = Paint a square\n'
		});
		expect(errors).toEqual([]);
		expect(formatMessage([bundle], 'greeting')).toBe('Hello!');
		expect(formatMessage([bundle], 'title')).toBe('Paint a square');
	});

	it('keeps the first of two messages of the same name, and says the file of the second', () => {
		const { bundle, errors } = createBundle('en', {
			'en/interface.ftl': 'title = The interface\n',
			'en/levels.ftl': 'title = A level\n'
		});
		expect(formatMessage([bundle], 'title')).toBe('The interface');
		expect(errors.map((error) => error.message)).toEqual([
			expect.stringMatching(/^en\/levels\.ftl: .*"title"/)
		]);
	});
});

describe('formatMessage', () => {
	const { bundle } = createBundle('en', { 'en.ftl': 'greeting = Hello, { $name }!\n' });

	it('fills the values of a message', () => {
		expect(formatMessage([bundle], 'greeting', { name: 'Ada' })).toBe('Hello, Ada!');
	});

	it('shows the name of a missing message and warns', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		expect(formatMessage([bundle], 'farewell')).toBe('farewell');
		expect(warn).toHaveBeenCalledOnce();
	});

	it('shows the name of a missing value and warns', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		expect(formatMessage([bundle], 'greeting')).toBe('Hello, {$name}!');
		expect(warn).toHaveBeenCalledOnce();
	});
});

describe('the messages of a language', () => {
	const french = createBundle('fr', {
		'fr.ftl':
			'greeting = Bonjour !\nlevels = { $count ->\n    [one] { $count } niveau\n   *[other] { $count } niveaux\n}\n'
	}).bundle;
	const english = createBundle('en', {
		'en.ftl': [
			'greeting = Hello!',
			'farewell = Goodbye!',
			'levels = { $count ->\n    [one] { $count } level\n   *[other] { $count } levels\n}',
			'steps = { $count ->\n    [one] { $count } step\n   *[other] { $count } steps\n}'
		].join('\n')
	}).bundle;
	const messages = [french, english];

	it('come in that language', () => {
		expect(formatMessage(messages, 'greeting')).toBe('Bonjour !');
	});

	it('come in English when that language doesn’t translate them yet, without a warning', () => {
		const warn = vi.spyOn(console, 'warn');
		expect(formatMessage(messages, 'farewell')).toBe('Goodbye!');
		expect(warn).not.toHaveBeenCalled();
	});

	it('choose the forms of a number in the language of the message', () => {
		// French takes the singular for 0, English the plural.
		expect(formatMessage(messages, 'levels', { count: 0 })).toBe('0 niveau');
		expect(formatMessage(messages, 'steps', { count: 0 })).toBe('0 steps');
	});

	it('write a number of a piece in the language of the message', () => {
		const numbers = createBundle('fr', { 'fr.ftl': 'steps = { $count } pas\n' }).bundle;
		expect(formatPieces([numbers, english], 'steps', { count: 1234 })).toEqual([
			{ kind: 'value', name: 'count', text: new Intl.NumberFormat('fr').format(1234) },
			{ kind: 'text', text: ' pas' }
		]);
	});
});

describe('formatAround', () => {
	const { bundle } = createBundle('en', {
		'en.ftl':
			'size = At least { $least }. This one is { $size }.\nlast = Only { $size }\nplain = Nothing to draw.\n'
	});

	it('gives the text before a value and the text after it, the other values filled', () => {
		expect(formatAround([bundle], 'size', 'size', { least: '1280 × 720' })).toEqual([
			'At least 1280 × 720. This one is ',
			'.'
		]);
	});

	it('gives an empty text after a value that ends the message', () => {
		expect(formatAround([bundle], 'last', 'size')).toEqual(['Only ', '']);
	});

	it('gives the whole message before a value that it doesn’t hold', () => {
		expect(formatAround([bundle], 'plain', 'size')).toEqual(['Nothing to draw.', '']);
	});
});

describe('formatPieces', () => {
	const { bundle } = createBundle('en', {
		'en.ftl': [
			'numbers = { $lines ->\n        [one] { $lines } line\n       *[other] { $lines } lines\n    } · { $steps } steps{ $more }',
			'level = { $title } · { $passed }',
			'plain = Nothing to draw.'
		].join('\n')
	});

	it('gives the texts and the values in the order of the message, the other values filled', () => {
		expect(
			formatPieces([bundle], 'level', { title: 'Paint a square', passed: '3 maps passed' })
		).toEqual([
			{ kind: 'value', name: 'title', text: 'Paint a square' },
			{ kind: 'text', text: ' · ' },
			{ kind: 'value', name: 'passed', text: '3 maps passed' }
		]);
		expect(formatPieces([bundle], 'numbers', { steps: 58, lines: 13 }, { more: '!' })).toEqual([
			{ kind: 'value', name: 'lines', text: '13' },
			{ kind: 'text', text: ' lines · ' },
			{ kind: 'value', name: 'steps', text: '58' },
			{ kind: 'text', text: ' steps!' }
		]);
	});

	it('lets a number choose the forms of the message, and writes it with the commas of the thousands', () => {
		expect(formatPieces([bundle], 'numbers', { lines: 1, steps: 1234 }, { more: '' })).toEqual([
			{ kind: 'value', name: 'lines', text: '1' },
			{ kind: 'text', text: ' line · ' },
			{ kind: 'value', name: 'steps', text: '1,234' },
			{ kind: 'text', text: ' steps' }
		]);
	});

	it('gives the whole message as a text when it holds none of the values', () => {
		expect(formatPieces([bundle], 'plain', { title: 'Paint a square' })).toEqual([
			{ kind: 'text', text: 'Nothing to draw.' }
		]);
	});
});

describe('t', () => {
	it('formats the messages of the interface in English', () => {
		expect(t('tab-title', { page: 'Sandbox' })).toBe('Sandbox · Stepwise');
	});

	it('formats a message of the interface around one of its values', () => {
		expect(tAround('window-small-size', 'size', { least: '1280 × 720' })).toEqual([
			'At least 1280 × 720 pixels. This one is ',
			'.'
		]);
	});

	it('formats a message of the interface around several of its values', () => {
		expect(tPieces('success-numbers', { lines: 1, steps: 58 })).toEqual([
			{ kind: 'value', name: 'lines', text: '1' },
			{ kind: 'text', text: ' line · ' },
			{ kind: 'value', name: 'steps', text: '58' },
			{ kind: 'text', text: ' steps' }
		]);
	});

	it.each(['grow', 'zoom'] as const)('names the key that zooms on each computer, %s', (advice) => {
		expect(t(adviceMessage(advice), { platform: 'mac' })).toContain('Cmd+−');
		expect(t(adviceMessage(advice), { platform: 'other' })).toContain('Ctrl+−');
		expect(t(adviceMessage(advice), { platform: 'chromeos' })).toContain('Ctrl+−');
	});

	it('writes a size without a separator of thousands', () => {
		expect(t('window-size', { width: '1280', height: '720' })).toBe('1280 × 720');
	});
});

describe('loadLanguage', () => {
	afterEach(async () => {
		await loadLanguage('en');
	});

	/** Files of every language but English, which load when they are asked for. */
	const loaders = {
		'/locales/fr/interface.ftl': () => Promise.resolve('settings-title = Paramètres\n'),
		'/locales/xx/interface.ftl': () => Promise.reject(new Error('Not this language.'))
	};

	it('keeps the messages in English for English', async () => {
		await loadLanguage('en', loaders);
		expect(t('settings-title')).toBe('Settings');
	});

	it('gives the messages of a language, English standing in for the others', async () => {
		await loadLanguage('fr', loaders);
		expect(t('settings-title')).toBe('Paramètres');
		expect(t('settings-theme')).toBe('Theme');
	});

	it('goes back to English', async () => {
		await loadLanguage('fr', loaders);
		await loadLanguage('en');
		expect(t('settings-title')).toBe('Settings');
	});

	it('keeps English for a language whose files don’t load, and says so', async () => {
		const failing = {
			'/locales/fr/interface.ftl': () => Promise.reject(new Error('The network is down.'))
		};
		await expect(loadLanguage('fr', failing)).rejects.toThrow('The network is down.');
		expect(t('settings-title')).toBe('Settings');
	});

	it('keeps English for a language without files, without a warning', async () => {
		const warn = vi.spyOn(console, 'warn');
		await loadLanguage('fr', {});
		expect(t('settings-title')).toBe('Settings');
		expect(warn).not.toHaveBeenCalled();
	});
});

describe('findMessage', () => {
	it('gives the text of a message of the interface', () => {
		expect(findMessage('app-name')).toBe('Stepwise');
	});

	it('gives nothing for a name without message, and doesn’t warn', () => {
		const warn = vi.spyOn(console, 'warn');
		expect(findMessage('no-such-message')).toBeUndefined();
		expect(warn).not.toHaveBeenCalled();
	});
});
