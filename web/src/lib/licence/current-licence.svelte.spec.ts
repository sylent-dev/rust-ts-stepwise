// The licence in use: earned once, kept as the learner names it, cleared, and followed from another
// tab. The module reads the storage of the browser as it loads: each test loads it again, in a
// browser made for it.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { NO_PROGRESS, type Progress } from '#lib/progress/progress.ts';
import { level } from '#lib/progress/test-support.ts';
import { memoryBackend } from '#lib/storage/test-support.ts';
import { LICENCE_KEY } from './saved-licence.ts';
import { licenceOf } from './test-support.ts';

/** The one level of the game of the tests, and the progress where it is done. */
const LEVELS = [
	{ number: 1, name: 'first-steps', chapter: 'start', file: () => Promise.resolve('') }
];
const DONE: Progress = new Map([['first-steps', level({ 1: 'forward()\n' }, true)]]);

/** What a browser holds for the licence of `licenceOf('Camille')`. */
const SAVED = '{"earned":"2027-01-21","levels":70,"chapters":11,"name":"Camille","version":1}';

/** Loads the licence in a browser that holds `saved`. */
async function openLicence(saved?: string) {
	vi.resetModules();
	const { held, ...backend } = memoryBackend(saved === undefined ? {} : { [LICENCE_KEY]: saved });
	vi.stubGlobal('window', { localStorage: backend });
	// eslint-disable-next-line no-restricted-syntax -- the module reads the browser as it loads, so each test loads it again in its own; a file of the same folder, which the layout allows.
	return { ...(await import('./current-licence.svelte.ts')), held };
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.useRealTimers();
});

describe('the licence in use', () => {
	it('is earned and saved the first time that every level is done, not before', async () => {
		vi.useFakeTimers({ now: new Date(2027, 0, 21, 12) });
		const { currentLicence, earnLicence, held } = await openLicence();
		earnLicence(LEVELS, NO_PROGRESS);
		expect(currentLicence()).toBeUndefined();
		expect(held).toEqual({});

		earnLicence(LEVELS, DONE);
		const earned = { ...licenceOf(), levels: 1, chapters: 1 };
		expect(currentLicence()).toEqual(earned);
		expect(held[LICENCE_KEY]).toContain('"earned":"2027-01-21","levels":1,"chapters":1');
	});

	it('stays as it was earned, the game with other levels or not', async () => {
		const { currentLicence, earnLicence, held } = await openLicence(SAVED);
		earnLicence(LEVELS, DONE);
		expect(currentLicence()).toEqual(licenceOf('Camille'));
		expect(held[LICENCE_KEY]).toBe(SAVED);
	});

	it('is the one that another tab has just saved, rather than a new one', async () => {
		const { currentLicence, earnLicence, held } = await openLicence();
		held[LICENCE_KEY] = SAVED;
		earnLicence(LEVELS, DONE);
		expect(currentLicence()).toEqual(licenceOf('Camille'));
		expect(held[LICENCE_KEY]).toBe(SAVED);
	});

	it('takes the name that the learner types, saved at once', async () => {
		const { currentLicence, nameLicence, held } = await openLicence(SAVED);
		nameLicence('Zoé');
		expect(currentLicence()).toEqual(licenceOf('Zoé'));
		expect(held[LICENCE_KEY]).toContain('"name":"Zoé"');
	});

	it('takes no name before it is earned', async () => {
		const { currentLicence, nameLicence, held } = await openLicence();
		nameLicence('Zoé');
		expect(currentLicence()).toBeUndefined();
		expect(held).toEqual({});
	});

	it('is cleared with its name', async () => {
		const { clearLicence, currentLicence, held } = await openLicence(SAVED);
		clearLicence();
		expect(currentLicence()).toBeUndefined();
		expect(held).toEqual({});
	});

	it('follows another tab, which names it or clears it', async () => {
		const { currentLicence, followSavedLicence, held } = await openLicence(SAVED);
		held[LICENCE_KEY] = SAVED.replace('Camille', 'Ada');
		followSavedLicence();
		expect(currentLicence()).toEqual(licenceOf('Ada'));
		held[LICENCE_KEY] = '';
		followSavedLicence();
		expect(currentLicence()).toBeUndefined();
	});
});
