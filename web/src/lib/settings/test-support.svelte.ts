// What the tests of the settings share: what follows the state of the settings, as a component
// does. Used by the tests alone. A module of Svelte, so that its effect follows the state with the
// runtime of Svelte that the module of the settings uses: a test that loads that module again
// (`vi.resetModules`) loads this one again after it.

import { flushSync } from 'svelte';

/** What `read` gives, at first then each time it changes, until `leave`. */
export function follow<T>(read: () => T): { seen: T[]; leave: () => void } {
	const seen: T[] = [];
	const leave = $effect.root(() => {
		$effect(() => {
			seen.push(read());
		});
	});
	flushSync();
	return {
		seen,
		leave: () => {
			flushSync();
			leave();
		}
	};
}
