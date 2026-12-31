// The search of the manual as it is typed (see Manual in specs.md): the letters, what they find
// (search.ts), and the result chosen, which the arrows move. Its field (search-field.svelte) and
// its results (search-list.svelte) share it, each at its own place: in the column of the sections
// on the page, and on the band of the drawer, over its text.

import { type Section, sectionTitle } from './manual.ts';
import { type Group, search } from './search.ts';
import { searchIndex } from './search-index.ts';

/** How many results `groups` hold. */
function countOf(groups: readonly Group[]): number {
	return groups.reduce((count, { results }) => count + results.length, 0);
}

export class ManualSearch {
	/** The letters typed. */
	query = $state('');

	/** The place of the result chosen among them all: the first one, until the arrows move it. */
	chosen = $state(0);

	/** The identifier of the list of the results, which the field names. */
	readonly listId: string;

	readonly #manual: () => readonly Section[];
	readonly #index = $derived.by(() => searchIndex(this.#manual(), sectionTitle));

	/** What the letters typed find: the names, then the texts. */
	readonly found = $derived.by(() => search(this.#index, this.query));

	/** Whether letters are typed: the results show in place of what stands there otherwise. */
	readonly searching = $derived(this.query.trim() !== '');

	/** The number of the names found, which come first. */
	readonly namesCount = $derived(countOf(this.found.names));

	/** The number of the results, the names then the texts, as the arrows go through them. */
	readonly count = $derived(this.namesCount + countOf(this.found.texts));

	/**
	 * The search of the sections that `manual` gives, `id` being an identifier of the component
	 * that holds it, which those of its results start with.
	 */
	constructor(manual: () => readonly Section[], id: string) {
		this.#manual = manual;
		this.listId = `${id}-results`;
	}

	/** The identifier of the result at `place` among them all. */
	resultId(place: number): string {
		return `${this.listId}-${place.toString()}`;
	}

	/** The identifier of the result chosen, if there is one. */
	get chosenId(): string | undefined {
		return this.searching && this.count > 0 ? this.resultId(this.chosen) : undefined;
	}

	/** Chooses the result `step` places further, around the list. */
	move(step: 1 | -1): void {
		if (this.count > 0) this.chosen = (this.chosen + step + this.count) % this.count;
	}

	/** Empties the search: what stood in place of its results is back. */
	clear(): void {
		this.query = '';
		this.chosen = 0;
	}
}
