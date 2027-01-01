// What the tests of the numbers of the class share: the journal of a learner, told in minutes. Used
// by the tests alone.

import type { ErrorCode, Happening, Journal, ProgramHappening } from '#lib/journal/journal.ts';

/** When every journal of the tests starts. */
const STARTED_AT = new Date('2027-01-21T13:00:00.000Z');

/** A time, in minutes after the start of the journal. */
function after(minutes: number): Date {
	return new Date(STARTED_AT.getTime() + minutes * 60_000);
}

/** What happens, in a journal told in minutes after its start. */
export type Told = readonly [minutes: number, happening: Happening];

/**
 * The journal of a session, named by a number, its events as a file writes them, each identified by
 * its place in the list.
 */
export function journalOf(session: number, told: readonly Told[]): Journal {
	const events = told.map(([minutes, happening], place) => {
		const event = { id: `event-${place}`, at: after(minutes), ...happening };
		const written: unknown = JSON.parse(JSON.stringify(event));
		return written;
	});
	return {
		session: session.toString(16).padStart(16, '0'),
		startedAt: STARTED_AT,
		events
	};
}

/** A level opens. */
export function opens(level: string): Happening {
	return { type: 'level-opened', level };
}

/** A level is done. */
export function finishes(level: string): Happening {
	return { type: 'level-done', level };
}

/** A program runs in a level, with the errors that end it, if any. */
export function runs(level: string, ...errors: ErrorCode[]): ProgramHappening {
	return {
		type: 'program',
		level,
		map: 1,
		by: 'run',
		startedAt: STARTED_AT,
		end: errors.length > 0 ? 'error' : 'goal-not-met',
		errors,
		steps: 4,
		cells: 2
	};
}
