import { describe, expect, it } from 'vitest';
import { check } from '#lib/core/core.ts';
import { loadTestCore } from '#lib/core/test-support.ts';
import { exampleLines, wavePlace } from './example-lines.ts';

loadTestCore();

/** The place of the wave under the one error that the checks find in `code`. */
function waveOf(code: string) {
	const [error] = check(code);
	if (!error) throw new Error(`no error in ${code}`);
	return wavePlace(code, error.span);
}

describe('the place of the wave', () => {
	it('is the stretch of the error in its line', () => {
		expect(waveOf('forward()\nfoward()')).toStrictEqual({ line: 2, from: 0, to: 6 });
		expect(waveOf('repeat 2:\n    forwrd()')).toStrictEqual({ line: 2, from: 4, to: 10 });
	});

	it('is empty where something is missing', () => {
		const { line, from, to } = waveOf('repeat 3\n    forward()');
		expect(line).toBe(1);
		expect(to).toBe(from);
	});

	it('stays on the line where it starts', () => {
		const code = 'turn_left()\nforward(\nforward()';
		const span = { line: 2, from: 12, to: code.length };
		expect(wavePlace(code, span)).toStrictEqual({ line: 2, from: 0, to: 8 });
	});
});

describe('the lines of an example', () => {
	it('are the pieces of each line, colored as the editor colors them, without a wave', () => {
		const lines = exampleLines('forward()\n\nlet steps = 3');
		expect(lines).toHaveLength(3);
		expect(lines[0]?.before.map((piece) => piece.text).join('')).toBe('forward()');
		expect(lines[0]?.before[0]?.color).toBeDefined();
		expect(lines[1]).toStrictEqual({ before: [], after: [] });
		expect(lines.every((line) => line.wave === undefined)).toBe(true);
	});

	it('cut the line of the wave around its stretch, each piece keeping its color', () => {
		const code = 'let steps = 3\nprint(stpes)';
		const [, line] = exampleLines(code, { line: 2, from: 6, to: 11 });
		const [whole] = exampleLines('stpes');
		expect(line?.before.map((piece) => piece.text)).toStrictEqual(['print', '(']);
		expect(line?.wave).toStrictEqual(whole?.before);
		expect(line?.after.map((piece) => piece.text)).toStrictEqual([')']);
	});

	it('cut a piece that the stretch starts or ends in', () => {
		const [line] = exampleLines('forward()', { line: 1, from: 2, to: 4 });
		expect(line?.before.map((piece) => piece.text)).toStrictEqual(['fo']);
		expect(line?.wave?.map((piece) => piece.text)).toStrictEqual(['rw']);
		expect(line?.after.map((piece) => piece.text).join('')).toBe('ard()');
		expect(new Set([line?.before, line?.wave].map((pieces) => pieces?.[0]?.color)).size).toBe(1);
	});

	it('leave an empty stretch where something is missing', () => {
		const [line] = exampleLines('repeat 3', { line: 1, from: 8, to: 8 });
		expect(line?.before.map((piece) => piece.text).join('')).toBe('repeat 3');
		expect(line?.wave).toStrictEqual([]);
		expect(line?.after).toStrictEqual([]);
	});
});
