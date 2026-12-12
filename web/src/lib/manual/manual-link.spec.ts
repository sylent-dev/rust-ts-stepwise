import { describe, expect, it } from 'vitest';
import { manualPath, placeOf } from './manual-link.ts';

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
});
