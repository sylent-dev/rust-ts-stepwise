import { describe, expect, it } from 'vitest';
import type { LevelEntry } from '#lib/levels/levels.ts';
import { closesTab, wayBack, wayBackPath } from './way-back.ts';

/** A level of the website, by its number. */
function level(number: number): LevelEntry {
	return {
		number,
		name: `level-${String(number)}`,
		chapter: 'basics',
		file: () => Promise.resolve('')
	};
}

const levels = [level(1), level(2), level(18)];

describe('the way back from the manual', () => {
	it('leads to the home screen, in the same tab, when no page of Stepwise opened it', () => {
		for (const opener of [undefined, null]) {
			const way = wayBack(opener, levels);
			expect(way).toStrictEqual({ to: 'home', closes: false });
			expect(closesTab(way)).toBe(false);
			expect(wayBackPath(way)).toBe('levels');
		}
	});

	it('closes the manual on the level or the sandbox of the tab that opened it', () => {
		const toLevel = wayBack({ id: '/levels/[number]', params: { number: '18' } }, levels);
		expect(toLevel).toStrictEqual({ to: 'level', level: levels[2] });
		expect(closesTab(toLevel)).toBe(true);
		expect(wayBackPath(toLevel)).toBe('levels/18');

		const toSandbox = wayBack({ id: '/sandbox', params: {} }, levels);
		expect(toSandbox).toStrictEqual({ to: 'sandbox' });
		expect(closesTab(toSandbox)).toBe(true);
		expect(wayBackPath(toSandbox)).toBe('sandbox');
	});

	it('closes the manual on another page of Stepwise, never leaving two tabs of it', () => {
		for (const id of ['/levels', '/'] as const) {
			const way = wayBack({ id, params: {} }, levels);
			expect(way).toStrictEqual({ to: 'home', closes: true });
			expect(closesTab(way)).toBe(true);
			expect(wayBackPath(way)).toBe('levels');
		}
	});

	it('closes the manual on the home screen from a level that the website does not have', () => {
		for (const number of ['3', '01', 'one']) {
			expect(wayBack({ id: '/levels/[number]', params: { number } }, levels)).toStrictEqual({
				to: 'home',
				closes: true
			});
		}
	});
});
