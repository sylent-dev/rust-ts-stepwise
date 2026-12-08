import { describe, expect, it } from 'vitest';
import { codeLetters, levelOfCode } from './level-codes.ts';

const LEVELS = [
	{ number: 1, levelCode: 'HAPPY-PANDA' },
	{ number: 2, levelCode: 'GREEN-OWL' }
];

describe('the letters of a code', () => {
	it('are its letters in capitals, without what stands between its words', () => {
		expect(codeLetters('GREEN-OWL')).toBe('GREENOWL');
		expect(codeLetters('  green owl ')).toBe('GREENOWL');
		expect(codeLetters('Green_Owl.')).toBe('GREENOWL');
	});

	it('leave out a letter that no code writes', () => {
		expect(codeLetters('grèen-owl1')).toBe('GRENOWL');
	});
});

describe('the level of a code', () => {
	it('is the level whose code has the same letters, whatever their case', () => {
		for (const typed of ['GREEN-OWL', 'green-owl', 'Green Owl', 'greenowl', ' GREEN - OWL ']) {
			expect(levelOfCode(LEVELS, typed)?.number).toBe(2);
		}
	});

	it('is nothing for a code that no level has', () => {
		expect(levelOfCode(LEVELS, 'BLUE-OWL')).toBeUndefined();
		expect(levelOfCode(LEVELS, 'GREEN-OW')).toBeUndefined();
		expect(levelOfCode(LEVELS, 'OWL-GREEN')).toBeUndefined();
	});

	it('is nothing for a field without a letter', () => {
		expect(levelOfCode(LEVELS, '')).toBeUndefined();
		expect(levelOfCode(LEVELS, ' - ')).toBeUndefined();
		expect(levelOfCode([{ levelCode: '' }], '')).toBeUndefined();
	});
});
