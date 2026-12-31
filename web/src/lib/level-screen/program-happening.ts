// What the session journal keeps of a program that has ended (see Session journal in specs.md): how
// it ended and the codes of its errors, never their values, which may come from the code of the
// learner. Without a page, so that each end is tested.

import type { ErrorCode, ProgramEnd, ProgramHappening } from '#lib/journal/journal.ts';
import type { Playground } from './playground.ts';
import type { EndedProgram, Ending } from './program.ts';

/** How a program ended, as the journal names it, with the codes of its errors, each once. */
function endOf(ending: Ending): { end: ProgramEnd; errors: readonly ErrorCode[] } {
	switch (ending.type) {
		case 'passed':
			return { end: 'passed', errors: [] };
		case 'goals-not-met':
			return { end: 'goal-not-met', errors: [] };
		case 'ended':
			return { end: 'ended', errors: [] };
		case 'failed':
			return { end: 'error', errors: [ending.error.kind.code] };
		case 'refused':
			return {
				end: 'refused',
				errors: [...new Set(ending.errors.map(({ kind }) => kind.code))]
			};
		case 'stopped':
			return { end: 'stopped', errors: [] };
		case 'broken':
			return { end: 'broken', errors: [] };
	}
}

/** What the journal keeps of a program that has ended on the map of `ground`. */
export function programHappening(
	{ name, mapNumber }: Pick<Playground, 'name' | 'mapNumber'>,
	{ by, startedAt, ending, steps, cells }: EndedProgram
): ProgramHappening {
	return {
		type: 'program',
		level: name,
		map: mapNumber,
		by,
		startedAt,
		...endOf(ending),
		steps,
		cells
	};
}
