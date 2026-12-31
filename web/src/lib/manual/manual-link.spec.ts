import { describe, expect, it } from 'vitest';
import { manualPath, opensLink, placeOf, placeOfAddress, writtenPlace } from './manual-link.ts';

describe('a link to a place of the manual', () => {
	it('leads to a section, a part or an entry of it, or the start of the manual', () => {
		expect(manualPath({ section: 'loops' })).toBe('manual/loops');
		expect(manualPath({ section: 'commands', anchor: 'turn_left' })).toBe(
			'manual/commands#turn_left'
		);
		expect(manualPath()).toBe('manual');
	});

	it('reads a place as a level file writes it, the address after /manual/', () => {
		expect(placeOf('loops')).toStrictEqual({ section: 'loops' });
		expect(placeOf('loops#while')).toStrictEqual({ section: 'loops', anchor: 'while' });
		expect(placeOf('conventions#names-in-snake_case')).toStrictEqual({
			section: 'conventions',
			anchor: 'names-in-snake_case'
		});
	});

	it('is opened by the main button and by the middle one, never by the right one', () => {
		expect([0, 1, 2, 3].map(opensLink)).toEqual([true, true, false, false]);
	});

	it('writes a place as it reads it', () => {
		for (const written of ['loops', 'loops#while']) {
			expect(writtenPlace(placeOf(written))).toBe(written);
		}
	});
});

describe('placeOfAddress', () => {
	const root = 'https://example.org/stepwise/manual';

	it('reads the place that a link of the manual leads to, under the path of the website', () => {
		expect(placeOfAddress('https://example.org/stepwise/manual/loops#while', root)).toStrictEqual({
			section: 'loops',
			anchor: 'while'
		});
		expect(placeOfAddress('https://example.org/stepwise/manual/errors', root)).toStrictEqual({
			section: 'errors'
		});
	});

	it('reads no place for another page, another website, or the manual without a section', () => {
		expect(placeOfAddress('https://example.org/stepwise/levels/3', root)).toBeUndefined();
		expect(placeOfAddress('https://example.org/stepwise/manualx/loops', root)).toBeUndefined();
		expect(placeOfAddress('https://other.org/stepwise/manual/loops', root)).toBeUndefined();
		expect(placeOfAddress('https://example.org/stepwise/manual', root)).toBeUndefined();
		expect(placeOfAddress('https://example.org/stepwise/manual/', root)).toBeUndefined();
	});
});
