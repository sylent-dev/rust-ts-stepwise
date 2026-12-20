import { describe, expect, it } from 'vitest';
import type { Backend } from '#lib/storage/store.ts';
import { memoryBackend } from '#lib/storage/test-support.ts';
import {
	LANGUAGE_CHANGE_KEY,
	LANGUAGE_PARAMETER,
	markLanguageChange,
	reloadAddress,
	takeLanguageChange
} from './language-change.ts';

/** A storage of a tab that refuses every use, as a browser that blocks it. */
const refusing: Backend = {
	getItem: () => {
		throw new DOMException('The operation is insecure.', 'SecurityError');
	},
	setItem: () => {
		throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
	},
	removeItem: () => {
		throw new DOMException('The operation is insecure.', 'SecurityError');
	}
};

describe('the address of a reload for a new language', () => {
	it('is the address of the page when the browser saved the language', () => {
		const address = 'https://stepwise.example/levels/3?map=2#top';
		expect(reloadAddress(address, undefined)).toBe(address);
	});

	it('holds the language that the browser refused to save, beside what the address holds', () => {
		expect(reloadAddress('https://stepwise.example/levels/3?map=2#top', 'fr')).toBe(
			`https://stepwise.example/levels/3?map=2&${LANGUAGE_PARAMETER}=fr#top`
		);
	});

	it('changes the language that the address held, or takes it away once the browser saves it', () => {
		const address = `https://stepwise.example/levels?${LANGUAGE_PARAMETER}=fr`;
		expect(reloadAddress(address, 'en')).toBe(
			`https://stepwise.example/levels?${LANGUAGE_PARAMETER}=en`
		);
		expect(reloadAddress(address, undefined)).toBe('https://stepwise.example/levels');
	});
});

describe('a change of language', () => {
	it.each(['screen', 'settings'] as const)(
		'is found once after the reload, the settings %s',
		(change) => {
			const storage = memoryBackend();
			markLanguageChange(storage, change);
			expect(takeLanguageChange(storage)).toBe(change);
			expect(takeLanguageChange(storage)).toBeUndefined();
			expect(storage.held).toEqual({});
		}
	);

	it('is nothing when the page didn’t reload for a new language', () => {
		expect(takeLanguageChange(memoryBackend())).toBeUndefined();
	});

	it('is nothing when the tab holds something it doesn’t know, which goes', () => {
		const storage = memoryBackend({ [LANGUAGE_CHANGE_KEY]: 'drawer' });
		expect(takeLanguageChange(storage)).toBeUndefined();
		expect(storage.held).toEqual({});
	});

	it('is forgotten without an error by a tab that refuses its storage, or has none', () => {
		expect(() => {
			markLanguageChange(refusing, 'settings');
			markLanguageChange(undefined, 'settings');
		}).not.toThrow();
		expect(takeLanguageChange(refusing)).toBeUndefined();
		expect(takeLanguageChange(undefined)).toBeUndefined();
	});
});
