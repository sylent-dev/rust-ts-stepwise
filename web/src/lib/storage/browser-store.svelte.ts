// The store of this browser, opened once when the application starts, and what the page knows
// of it.

import { openStore, type Backend } from './store.ts';

const state = $state({ refused: false });

/**
 * Whether the browser refuses to save: found when the store opens, or at the first save or
 * removal that fails. A banner says so (shell/storage-banner.svelte; see Error handling in specs.md). It
 * changes here alone, when the store reports a refusal.
 */
export const saving: Readonly<{ refused: boolean }> = state;

/** What Stepwise keeps in this browser. */
export const store = openStore(
	() => window.localStorage,
	() => {
		state.refused = true;
	}
);

/**
 * The storage of this tab alone (`sessionStorage`), which keeps a value for the time of a reload;
 * nothing where the browser refuses to hand it.
 */
export function tabStorage(): Backend | undefined {
	try {
		return window.sessionStorage;
	} catch {
		return undefined;
	}
}
