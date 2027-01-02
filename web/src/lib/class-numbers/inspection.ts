// The technical inspection, step by step (see Numbers of the class in specs.md): the card of the
// files, the film of the robot that parks, then two steps for each point, its number alone, then
// what it counts, then the report, and the last words of the robot. The button of the card goes
// from each to the next, but for the film, which goes on by itself.

import type { Cue } from '#lib/garage/play.svelte.ts';

/** What the robot says at the end, in this order, and the class answers. */
export const ANSWERED_WORDS = ['thanks', 'care'] as const;

/** Its last word, which ends the inspection. */
export const LAST_WORD = 'goodbye';

export const WORDS = [...ANSWERED_WORDS, LAST_WORD] as const;

/** Something that the robot says at the end. */
export type Word = (typeof WORDS)[number];

/** Where the inspection stands. */
export type InspectionStep =
	| { readonly kind: 'files' }
	/** The robot comes in and parks; no card shows. */
	| { readonly kind: 'film' }
	/** A point, by its place from 0, before or after its button has said what its number counts. */
	| { readonly kind: 'point'; readonly place: number; readonly inspected: boolean }
	| { readonly kind: 'report' }
	/** The robot speaks for itself. */
	| { readonly kind: 'words'; readonly word: Word };

/** Before the inspection: the card of the files. */
export const FILES_STEP: InspectionStep = { kind: 'files' };

/** The first point, its number alone. */
export const FIRST_POINT: InspectionStep = { kind: 'point', place: 0, inspected: false };

/** How the inspection starts: with its film, left out when nothing moves (`still`). */
export function firstStep(still: boolean): InspectionStep {
	return still ? FIRST_POINT : { kind: 'film' };
}

/** How many points are inspected at a step, for an inspection of this many points. */
export function inspectedAt(step: InspectionStep, points: number): number {
	switch (step.kind) {
		case 'files':
		case 'film':
			return 0;
		case 'point':
			return step.inspected ? step.place + 1 : step.place;
		case 'report':
		case 'words':
			return points;
	}
}

/**
 * The step that comes after another, for an inspection of this many points, whose film is left out
 * when nothing moves (`still`); none after the last word of the robot.
 */
export function stepAfter(
	step: InspectionStep,
	points: number,
	still: boolean
): InspectionStep | undefined {
	switch (step.kind) {
		case 'files':
			return firstStep(still);
		case 'film':
			return FIRST_POINT;
		case 'point':
			if (!step.inspected) return { ...step, inspected: true };
			return step.place + 1 < points
				? { kind: 'point', place: step.place + 1, inspected: false }
				: { kind: 'report' };
		case 'report':
			return { kind: 'words', word: WORDS[0] };
		case 'words': {
			const word = WORDS[WORDS.indexOf(step.word) + 1];
			return word && { kind: 'words', word };
		}
	}
}

/** What the garage shows behind the card of a step. */
export function cueOf(step: InspectionStep): Cue {
	switch (step.kind) {
		case 'files':
			return { act: 'waits' };
		case 'film':
			return { act: 'parks' };
		case 'point':
			return { act: step.inspected ? 'answers' : 'parked' };
		case 'report':
			return { act: 'parked' };
		case 'words':
			return { act: step.word === LAST_WORD ? 'smiles' : 'talks' };
	}
}
