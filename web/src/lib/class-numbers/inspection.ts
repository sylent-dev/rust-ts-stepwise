// The technical inspection, step by step (see Numbers of the class in specs.md): the card of the
// files, then two steps for each point, its number alone, then what it counts, then the report. The
// button of the card goes from each to the next.

/** Where the inspection stands. */
export type InspectionStep =
	| { readonly kind: 'files' }
	/** A point, by its place from 0, before or after its button has said what its number counts. */
	| { readonly kind: 'point'; readonly place: number; readonly inspected: boolean }
	| { readonly kind: 'report' };

/** Before the inspection: the card of the files. */
export const FILES_STEP: InspectionStep = { kind: 'files' };

/** The first point, its number alone. */
export const FIRST_POINT: InspectionStep = { kind: 'point', place: 0, inspected: false };

/** How many points are inspected at a step, for an inspection of this many points. */
export function inspectedAt(step: InspectionStep, points: number): number {
	switch (step.kind) {
		case 'files':
			return 0;
		case 'point':
			return step.inspected ? step.place + 1 : step.place;
		case 'report':
			return points;
	}
}

/** The step that comes after another, for an inspection of this many points. */
export function stepAfter(step: InspectionStep, points: number): InspectionStep {
	switch (step.kind) {
		case 'files':
			return FIRST_POINT;
		case 'point':
			if (!step.inspected) return { ...step, inspected: true };
			return step.place + 1 < points
				? { kind: 'point', place: step.place + 1, inspected: false }
				: { kind: 'report' };
		case 'report':
			return FILES_STEP;
	}
}
