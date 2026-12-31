import { describe, expect, it } from 'vitest';
import { closesDrawer, lookedUp } from './drawer-view.ts';
import { wordPlace } from './word-places.ts';

describe('lookedUp', () => {
	it('shows the place of the word at the cursor, its text taking the keyboard', () => {
		const place = { section: 'loops', anchor: 'while' };

		expect(lookedUp(place, undefined)).toStrictEqual({ place, keys: 'text' });
		expect(lookedUp(place, { place: { section: 'errors' }, keys: 'search' })).toStrictEqual({
			place,
			keys: 'text'
		});
	});

	it('shows the search for no word, over the place shown last, or else over nothing read', () => {
		const last = { place: { section: 'commands', anchor: 'forward' }, keys: 'text' } as const;

		expect(lookedUp(undefined, last)).toStrictEqual({ place: last.place, keys: 'search' });
		expect(lookedUp(undefined, undefined)).toStrictEqual({
			place: undefined,
			keys: 'search'
		});
	});
});

describe('closesDrawer', () => {
	const shown = { place: { section: 'loops', anchor: 'while' }, keys: 'code' } as const;

	it('closes it for no word: the keyboard out of the code, or the cursor on nothing to look up', () => {
		expect(closesDrawer(undefined, shown)).toBe(true);
	});

	it('closes it for the word that it shows, not for another one, nor for a section it lies in', () => {
		expect(closesDrawer({ section: 'loops', anchor: 'while' }, shown)).toBe(true);
		expect(closesDrawer({ section: 'loops', anchor: 'repeat' }, shown)).toBe(false);
		expect(closesDrawer({ section: 'commands', anchor: 'while' }, shown)).toBe(false);
		expect(closesDrawer({ section: 'loops' }, shown)).toBe(false);
	});

	it('keeps it open for a word looked up while nothing has been read', () => {
		expect(closesDrawer({ section: 'loops' }, { place: undefined, keys: 'search' })).toBe(false);
	});

	it('closes it for another word of the entry that it shows', () => {
		expect(closesDrawer(wordPlace('%'), { place: wordPlace('+'), keys: 'text' })).toBe(true);
	});
});
