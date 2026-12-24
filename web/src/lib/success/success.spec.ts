import { beforeAll, describe, expect, it } from 'vitest';
import { loadTestCore } from '#lib/core/test-support.ts';
import { codeLines, leadsToLicence, successOf, wordColor } from './success.ts';

beforeAll(loadTestCore);

describe('codeLines', () => {
	it('counts each line that holds code, a block that opens and a line ending with a comment', () => {
		expect(codeLines('repeat 4:\n    forward()\n    turn_right() # a corner\n')).toBe(3);
		expect(codeLines('if front_is_clear():\n    forward()\nelse:\n    turn_left()')).toBe(4);
	});

	it('leaves out the blank lines and the lines of a comment alone, however indented', () => {
		const code = '# Paint the carpet\n\nstart_painting(red)\n    \n    # then go\nforward()\n\n';
		expect(codeLines(code)).toBe(2);
	});

	it('counts a text that holds the sign of a comment as code', () => {
		expect(codeLines('print("# not a comment")\n')).toBe(1);
	});

	it('gives nothing for a code without a line of code', () => {
		expect(codeLines('')).toBe(0);
		expect(codeLines('\n# only a comment\n\n')).toBe(0);
	});

	it('reads a line break of Windows as one', () => {
		expect(codeLines('forward()\r\n# a comment\r\n\r\nforward()\r\n')).toBe(2);
	});
});

describe('successOf', () => {
	it('says the level, the lines, the steps and the words of the code, in their order', () => {
		const next = '10. Sunny square';
		const level = { number: 9, title: 'Red carpet', maps: 1, next, licence: false };
		const code = '# Paint it\nstart_painting(red)\nrepeat 4:\n    forward()\nstop_painting()\n';
		expect(successOf(level, code, 14)).toEqual({
			...level,
			lines: 4,
			steps: 14,
			used: ['start_painting()', 'red', 'repeat', 'forward()', 'stop_painting()']
		});
	});
});

describe('leadsToLicence', () => {
	const levels = (done: number) => ({ done, total: 70 });

	it('is on the level that completes the game, whatever its number', () => {
		expect(leadsToLicence(levels(69), levels(70), 70)).toBe(true);
		expect(leadsToLicence(levels(69), levels(70), 12)).toBe(true);
	});

	it('is on the last level alone, once every level was done already', () => {
		expect(leadsToLicence(levels(70), levels(70), 70)).toBe(true);
		expect(leadsToLicence(levels(70), levels(70), 12)).toBe(false);
	});

	it('is nowhere while a level is left', () => {
		expect(leadsToLicence(levels(68), levels(69), 70)).toBe(false);
		expect(leadsToLicence(levels(69), levels(69), 70)).toBe(false);
	});
});

describe('wordColor', () => {
	it('colors a word as the editor colors its start, a function with its parentheses', () => {
		expect(wordColor('forward()')).toBe('code-function');
		expect(wordColor('while')).toBe('code-keyword');
		expect(wordColor('else if')).toBe('code-keyword');
		expect(wordColor('true')).toBe('code-number');
		expect(wordColor('red')).toBe('code-number');
	});

	it('leaves a sign and the parameters in the color of the text', () => {
		for (const word of ['==', '%', '=', 'parameters']) {
			expect(wordColor(word), word).toBeUndefined();
		}
	});
});
