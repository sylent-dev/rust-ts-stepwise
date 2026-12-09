// What an example of the manual prints, read before it plays (see Manual in specs.md): its program
// played to its end by a run that nothing shows, so that its console has the room of its lines
// from the start. A file of its own, out of the Svelte modules, whose compiler reads no `using`.

import type { Sandbox } from '#lib/core/core.ts';

/**
 * The most steps of the run that reads what an example prints: an example ends long before, as its
 * tests hold; past them, nothing is read, so that a loop that never ends never holds the page.
 */
const MOST_STEPS = 10_000;

/**
 * The lines that `code` prints on the map of `sandbox`, played to its end by a run that nothing
 * shows; none for a program that runs past `MOST_STEPS`.
 */
export function linesPrinted(sandbox: Sandbox, code: string): readonly string[] {
	using run = sandbox.start(code);
	const lines: string[] = [];
	while (run.line !== undefined) {
		if (run.steps >= MOST_STEPS) return [];
		if (run.step() === 'printed') lines.push(run.printed() ?? '');
	}
	return lines;
}
