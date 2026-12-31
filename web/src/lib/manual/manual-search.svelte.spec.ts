import { beforeAll, describe, expect, it } from 'vitest';
import { loadManual, type Section } from './manual.ts';
import { ManualSearch } from './manual-search.svelte.ts';

let manual: readonly Section[];

beforeAll(async () => {
	manual = await loadManual();
});

/** The search of the manual, `query` typed in it. */
function typed(query: string): ManualSearch {
	const search = new ManualSearch(() => manual, 'drawer');
	search.query = query;
	return search;
}

describe('ManualSearch', () => {
	it('looks for nothing while no letter is typed, blanks alone included', () => {
		for (const query of ['', '  ']) {
			const search = typed(query);
			expect(search.searching).toBe(false);
			expect(search.count).toBe(0);
			expect(search.chosenId).toBeUndefined();
		}
	});

	it('counts the names found, then the texts', () => {
		const search = typed('paint');
		expect(search.searching).toBe(true);
		expect(search.namesCount).toBe(8);
		expect(search.count).toBeGreaterThan(search.namesCount);
	});

	it('goes around the results, the first one chosen at first', () => {
		const search = typed('paint');
		const last = search.count - 1;
		expect(search.chosenId).toBe(search.resultId(0));
		search.move(1);
		expect(search.chosen).toBe(1);
		search.move(-1);
		search.move(-1);
		expect(search.chosenId).toBe(search.resultId(last));
		search.move(1);
		expect(search.chosen).toBe(0);
	});

	it('chooses nothing when nothing is found', () => {
		const search = typed('pizza');
		expect(search.count).toBe(0);
		search.move(1);
		expect(search.chosen).toBe(0);
		expect(search.chosenId).toBeUndefined();
	});

	it('starts again from the first result once cleared', () => {
		const search = typed('paint');
		search.move(1);
		search.clear();
		expect(search.query).toBe('');
		expect(search.searching).toBe(false);
		search.query = 'loop';
		expect(search.chosen).toBe(0);
	});
});
