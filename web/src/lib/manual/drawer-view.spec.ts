import { describe, expect, it } from 'vitest';
import { closesDrawer, lookedUp } from './drawer-view.ts';

describe('lookedUp', () => {
	it('shows the place of the word at the cursor, its text taking the keyboard', () => {
		const place = { section: 'loops', anchor: 'while' };

		expect(lookedUp(place, undefined)).toStrictEqual({ place, keys: 'text' });
		expect(lookedUp(place, { place: { section: 'errors' }, keys: 'search' })).toStrictEqual({
			place,
			keys: 'text'
		});
	});

	it('shows the search for no word, at the place shown last, or else at the start of the manual', () => {
		const last = { place: { section: 'commands', anchor: 'forward' }, keys: 'text' } as const;

		expect(lookedUp(undefined, last)).toStrictEqual({ place: last.place, keys: 'search' });
		expect(lookedUp(undefined, undefined)).toStrictEqual({
			place: { section: 'your-first-program' },
			keys: 'search'
		});
	});
});

describe('closesDrawer', () => {
	const shown = { place: { section: 'loops', anchor: 'while' }, keys: 'code' } as const;

	it('closes it for no word: the keyboard in the drawer, or the cursor on nothing to look up', () => {
		expect(closesDrawer(undefined, shown)).toBe(true);
	});

	it('closes it for the word that it shows, not for another one, nor for a section it lies in', () => {
		expect(closesDrawer({ section: 'loops', anchor: 'while' }, shown)).toBe(true);
		expect(closesDrawer({ section: 'loops', anchor: 'repeat' }, shown)).toBe(false);
		expect(closesDrawer({ section: 'commands', anchor: 'while' }, shown)).toBe(false);
		expect(closesDrawer({ section: 'loops' }, shown)).toBe(false);
	});
});
