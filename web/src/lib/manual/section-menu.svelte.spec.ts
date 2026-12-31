import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REST, SectionMenu } from './section-menu.svelte.ts';

describe('SectionMenu', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('slides in on the first picture, then swaps at once from a picture to the next', () => {
		const menu = new SectionMenu();
		menu.point('loops', 30);
		expect(menu.shown).toBe('loops');
		expect(menu.swaps).toBe(false);
		menu.point('variables', 30);
		expect(menu.shown).toBe('variables');
		expect(menu.swaps).toBe(true);
	});

	it('stays while the pointer goes to it, across the pictures under its own', () => {
		const menu = new SectionMenu();
		menu.point('loops', 20);
		menu.point('variables', 35);
		menu.point('functions', 50);
		expect(menu.shown).toBe('loops');
		// Over the menu, that of its own section.
		menu.point('loops', 65);
		vi.advanceTimersByTime(REST);
		expect(menu.shown).toBe('loops');
	});

	it('gives way to the picture on which the pointer rests on its way', () => {
		const menu = new SectionMenu();
		menu.point('loops', 20);
		menu.point('variables', 35);
		vi.advanceTimersByTime(REST - 1);
		expect(menu.shown).toBe('loops');
		vi.advanceTimersByTime(1);
		expect(menu.shown).toBe('variables');
	});

	it('goes as the pointer leaves, and slides in again as it comes back', () => {
		const menu = new SectionMenu();
		menu.point('loops', 20);
		menu.point('variables', 35);
		menu.leave();
		vi.advanceTimersByTime(REST);
		expect(menu.shown).toBeUndefined();
		menu.point('errors', 40);
		expect(menu.shown).toBe('errors');
		expect(menu.swaps).toBe(false);
	});

	it('stays closed on the section chosen, and slides in at once on another one', () => {
		const menu = new SectionMenu();
		// Chosen in the whole list, where no menu shows.
		menu.choose('loops');
		// The keyboard goes from the list to the text.
		menu.close();
		menu.point('loops', 20);
		expect(menu.shown).toBeUndefined();
		menu.point('variables', 25);
		expect(menu.shown).toBe('variables');
		expect(menu.swaps).toBe(false);
		menu.point('loops', 25);
		expect(menu.shown).toBe('loops');
	});

	it('shows the menu of the section chosen again once the pointer has left', () => {
		const menu = new SectionMenu();
		menu.point('loops', 20);
		menu.choose('loops');
		menu.point('loops', 21);
		expect(menu.shown).toBeUndefined();
		menu.leave();
		menu.point('loops', 21);
		expect(menu.shown).toBe('loops');
	});
});
