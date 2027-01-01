import { describe, expect, it } from 'vitest';
import type { RuntimeError, RuntimeErrorKind } from '#lib/core/core.ts';
import { ERROR_PLACES, errorCodePlace, isErrorEntry, runtimeErrorPlace } from './error-places.ts';
import { placeOf } from './manual-link.ts';

/** An error that stopped a program on its first line. */
function stopped(kind: RuntimeErrorKind): RuntimeError {
	return { span: { from: 0, to: 1, line: 1 }, kind };
}

describe('the place of an error that stopped a program', () => {
	it('is the entry of a text joined to a number for + between a text and a number, in either order', () => {
		for (const [left, right] of [
			['text', 'number'],
			['number', 'text']
		] as const) {
			expect(
				runtimeErrorPlace(stopped({ code: 'binary-operands', operator: '+', left, right }))
			).toStrictEqual({
				section: 'errors',
				anchor: 'text-plus-number'
			});
		}
	});

	it('is the part of TypeError for any other operator, or other values', () => {
		const typeError = { section: 'errors', anchor: 'typeerror' };
		expect(
			runtimeErrorPlace(
				stopped({ code: 'binary-operands', operator: '-', left: 'text', right: 'number' })
			)
		).toStrictEqual(typeError);
		expect(
			runtimeErrorPlace(
				stopped({ code: 'binary-operands', operator: '+', left: 'boolean', right: 'number' })
			)
		).toStrictEqual(typeError);
		expect(
			runtimeErrorPlace(
				stopped({ code: 'binary-operands', operator: '+', left: 'text', right: 'color' })
			)
		).toStrictEqual(typeError);
	});

	it('is nothing for a mistake of the core, which the program did not make', () => {
		expect(runtimeErrorPlace(stopped({ code: 'internal' }))).toBeUndefined();
	});
});

describe('the place of an error known by its code alone', () => {
	it('is the one of its message', () => {
		expect(errorCodePlace('expected-colon')).toEqual({
			section: 'errors',
			anchor: 'missing-colon'
		});
		expect(errorCodePlace('bump')).toEqual({ section: 'errors', anchor: 'wall-in-the-way' });
	});

	it('is the same for every word of another language', () => {
		expect(errorCodePlace('foreign-word')).toEqual({
			section: 'errors',
			anchor: 'another-language'
		});
	});

	it('is nothing for a mistake of the core', () => {
		expect(errorCodePlace('internal')).toBeUndefined();
	});
});

describe('an entry of an error', () => {
	it('is told from the part of its family', () => {
		const parts = Object.values(ERROR_PLACES)
			.filter((place) => place !== undefined)
			.map(placeOf)
			.filter((place) => !isErrorEntry(place));
		expect(new Set(parts.map(({ anchor }) => anchor))).toEqual(
			new Set([
				'indentationerror',
				'nameerror',
				'roboterror',
				'syntaxerror',
				'typeerror',
				'valueerror'
			])
		);
	});
});
