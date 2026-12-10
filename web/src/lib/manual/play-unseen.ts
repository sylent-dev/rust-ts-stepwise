// What an example of the manual gives, read before it plays (see Manual in specs.md): its program
// played to its end by a run that nothing shows, so that its console has the room of its lines and
// of the error it stops on from the start. A file of its own, out of the Svelte modules, whose
// compiler reads no `using`.

import type { RuntimeError, Sandbox } from '#lib/core/core.ts';

/**
 * The most steps of the run that reads what an example gives: an example ends long before, as its
 * tests hold; past them, nothing is read, so that a loop that never ends never holds the page.
 */
const MOST_STEPS = 10_000;

/** What an example gives once played to its end. */
export interface PlayedUnseen {
	/** The lines it prints, in order. */
	readonly printed: readonly string[];
	/** The error it stops on, if it stops on one. */
	readonly failure?: RuntimeError;
}

/**
 * What `code` gives on the map of `sandbox`, played to its end by a run that nothing shows;
 * nothing for a program that runs past `MOST_STEPS`.
 */
export function playUnseen(sandbox: Sandbox, code: string): PlayedUnseen {
	using run = sandbox.start(code);
	const printed: string[] = [];
	while (run.line !== undefined) {
		if (run.steps >= MOST_STEPS) return { printed: [] };
		if (run.step() === 'printed') printed.push(run.printed() ?? '');
	}
	const outcome = run.outcome();
	return outcome?.type === 'failed' ? { printed, failure: outcome.error } : { printed };
}
