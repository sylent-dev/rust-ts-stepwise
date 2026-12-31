// The journal in use: started, written by the screens, cleared, and followed from another tab. The
// module reads the storage of the browser as it loads: the storage of the tests is there before it,
// and the module is loaded once, so that its signals are those that the effects of the tests follow.

import { flushSync } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	clearJournal,
	currentJournal,
	followSavedJournal,
	noteInJournal,
	startJournal
} from './current-journal.svelte.ts';
import { JOURNAL_KEY } from './saved-journal.ts';
import { savedJournal } from './test-support.ts';

/** What the browser holds, by its keys. */
const held = vi.hoisted(() => {
	const texts = new Map<string, string>();
	vi.stubGlobal('window', {
		localStorage: {
			getItem: (key: string) => texts.get(key) ?? null,
			setItem: (key: string, value: string) => texts.set(key, value),
			removeItem: (key: string) => texts.delete(key)
		}
	});
	return texts;
});

beforeEach(() => {
	clearJournal();
});

/** Runs an effect as a component does, until what this gives stops it. */
function follow(effect: Parameters<typeof $effect>[0]): () => void {
	const stop = $effect.root(() => {
		$effect(effect);
	});
	flushSync();
	return stop;
}

describe('the journal in use', () => {
	it('tells the screens that it starts, that it writes and that it is cleared', () => {
		/** How many events the screen shows, each time that it is drawn; none while it is off. */
		const drawn: (number | undefined)[] = [];
		const stop = follow(() => {
			drawn.push(currentJournal()?.events.length);
		});
		flushSync(startJournal);
		flushSync(() => {
			noteInJournal({ type: 'level-opened', level: 'first-steps' });
		});
		flushSync(clearJournal);
		stop();
		expect(drawn).toEqual([undefined, 0, 1, undefined]);
	});

	it('writes from an effect and from its cleanup without making them follow it', () => {
		startJournal();
		let runs = 0;
		const stop = follow(() => {
			runs += 1;
			noteInJournal({ type: 'level-opened', level: 'first-steps' });
			return () => {
				noteInJournal({ type: 'level-done', level: 'first-steps' });
			};
		});
		flushSync(() => {
			noteInJournal({ type: 'hint-shown', level: 'first-steps' });
		});
		expect(runs).toBe(1);
		stop();
		expect(currentJournal()?.events).toHaveLength(3);
	});

	it('follows a journal that another tab starts, writes in, then clears', () => {
		held.set(JOURNAL_KEY, savedJournal());
		followSavedJournal();
		expect(currentJournal()).toMatchObject({ session: 'a7f3c29e51b04d68', events: [] });
		held.set(JOURNAL_KEY, savedJournal({ events: [{}, {}] }));
		followSavedJournal();
		expect(currentJournal()?.events).toHaveLength(2);
		held.delete(JOURNAL_KEY);
		followSavedJournal();
		expect(currentJournal()).toBeUndefined();
	});
});
