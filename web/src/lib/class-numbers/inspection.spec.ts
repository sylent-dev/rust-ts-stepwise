import { describe, expect, it } from 'vitest';
import {
	FILES_STEP,
	FIRST_POINT,
	inspectedAt,
	type InspectionStep,
	stepAfter
} from './inspection.ts';

describe('the inspection', () => {
	it('shows each point twice, its number then its answer, then the report and the files again', () => {
		const seen: InspectionStep[] = [FILES_STEP];
		for (let click = 0; click < 6; click += 1) seen.push(stepAfter(seen.at(-1) ?? FILES_STEP, 2));
		expect(seen).toEqual([
			{ kind: 'files' },
			FIRST_POINT,
			{ kind: 'point', place: 0, inspected: true },
			{ kind: 'point', place: 1, inspected: false },
			{ kind: 'point', place: 1, inspected: true },
			{ kind: 'report' },
			{ kind: 'files' }
		]);
		expect(seen.map((step) => inspectedAt(step, 2))).toEqual([0, 0, 1, 1, 2, 2, 0]);
	});
});
