import { describe, expect, it } from 'vitest';
import {
	cueOf,
	FILES_STEP,
	FIRST_POINT,
	inspectedAt,
	type InspectionStep,
	stepAfter
} from './inspection.ts';

/** The steps of an inspection of two points, from the files to its end. */
function stepsOf(still: boolean): InspectionStep[] {
	const seen: InspectionStep[] = [];
	for (let step: InspectionStep | undefined = FILES_STEP; step; step = stepAfter(step, 2, still)) {
		seen.push(step);
	}
	return seen;
}

/** The steps that come after the film. */
const AFTER_FILM: readonly InspectionStep[] = [
	FIRST_POINT,
	{ kind: 'point', place: 0, inspected: true },
	{ kind: 'point', place: 1, inspected: false },
	{ kind: 'point', place: 1, inspected: true },
	{ kind: 'report' },
	{ kind: 'words', word: 'thanks' },
	{ kind: 'words', word: 'care' },
	{ kind: 'words', word: 'goodbye' }
];

describe('the inspection', () => {
	it('goes from the files to the film, each point twice, the report and the last words', () => {
		expect(stepsOf(false)).toEqual([FILES_STEP, { kind: 'film' }, ...AFTER_FILM]);
	});

	it('leaves the film out when nothing moves', () => {
		expect(stepsOf(true)).toEqual([FILES_STEP, ...AFTER_FILM]);
	});

	it('has one more point inspected at each answer', () => {
		const inspected = stepsOf(false).map((step) => inspectedAt(step, 2));
		expect(inspected).toEqual([0, 0, 0, 1, 1, 2, 2, 2, 2, 2]);
	});

	it('shows in the garage what its card is about', () => {
		const acts = stepsOf(false).map((step) => cueOf(step).act);
		expect(acts).toEqual([
			'waits',
			'parks',
			'parked',
			'answers',
			'parked',
			'answers',
			'parked',
			'talks',
			'talks',
			'smiles'
		]);
	});
});
