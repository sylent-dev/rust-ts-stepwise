import { describe, expect, it } from 'vitest';
import { storeWith } from '#lib/storage/test-support.ts';
import { CODE_KEY } from '#lib/code/saved-code.ts';
import {
	clearedBy,
	clearProgress,
	loadProgress,
	PROGRESS_KEY,
	saveLevelProgress
} from './saved-progress.ts';
import { level } from './test-support.ts';

/** What the storage holds under the key of the progress, read back as an object. */
function heldProgress(held: Record<string, string>): unknown {
	return JSON.parse(held[PROGRESS_KEY] ?? 'null');
}

describe('the progress saved', () => {
	it('is under the key of the progress', () => {
		expect(PROGRESS_KEY).toBe('stepwise.progress');
	});

	it('is nothing at a first visit', () => {
		expect(loadProgress(storeWith(PROGRESS_KEY).store)).toEqual(new Map());
	});

	it('comes back as it was saved, each level under its stable name', () => {
		const { store, held } = storeWith(PROGRESS_KEY);
		saveLevelProgress(store, 'paint-a-square', level({ 1: 'forward()\n', 2: 'forward()\n' }, true));
		const tried = level({ 2: 'turn_left()\n' }, false, true, {
			tries: 4,
			hintOffered: true,
			legendSeen: true,
			openedByCode: true
		});
		saveLevelProgress(store, 'two-squares', tried);

		expect(loadProgress(store)).toEqual(
			new Map([
				['paint-a-square', level({ 1: 'forward()\n', 2: 'forward()\n' }, true)],
				['two-squares', tried]
			])
		);
		expect(heldProgress(held)).toEqual({
			levels: {
				'paint-a-square': {
					done: true,
					passed: { 1: 'forward()\n', 2: 'forward()\n' },
					goalSeen: false,
					tries: 0,
					hintOffered: false,
					hintShown: false,
					legendSeen: false,
					openedByCode: false
				},
				'two-squares': {
					done: false,
					passed: { 2: 'turn_left()\n' },
					goalSeen: true,
					tries: 4,
					hintOffered: true,
					hintShown: false,
					legendSeen: true,
					openedByCode: true
				}
			},
			version: 1
		});
	});

	it('replaces the progress of the same level', () => {
		const { store } = storeWith(PROGRESS_KEY);
		saveLevelProgress(store, 'paint-a-square', level({ 1: 'forward()\n' }));
		saveLevelProgress(store, 'paint-a-square', level({ 1: 'turn_left()\n' }));

		expect(loadProgress(store).get('paint-a-square')).toEqual(level({ 1: 'turn_left()\n' }));
	});

	it.each([
		['damaged', '{"levels":{"paint-a-squ'],
		['of another version', '{"levels":{"paint-a-square":{"done":true,"passed":{}}},"version":2}'],
		['levels that are not an object', '{"levels":["paint-a-square"],"version":1}']
	])('is nothing when it can’t be read: %s', (_, value) => {
		expect(loadProgress(storeWith(PROGRESS_KEY, value).store)).toEqual(new Map());
	});

	it('leaves out a level that is not an object, and keeps the others', () => {
		const { store } = storeWith(
			PROGRESS_KEY,
			'{"levels":{"paint-a-square":true,"two-squares":{"done":true,"passed":{}}},"version":1}'
		);
		expect(loadProgress(store)).toEqual(new Map([['two-squares', level({}, true)]]));
	});

	it.each([
		[
			'a level done that is not a boolean',
			'{"done":"yes","passed":{"1":"forward()"}}',
			level({ 1: 'forward()' })
		],
		['maps passed that are not an object', '{"done":true,"passed":["forward()"]}', level({}, true)],
		['a field missing', '{"passed":{"1":"forward()"}}', level({ 1: 'forward()' })],
		[
			'a goal seen that is not a boolean, the field of step 21e2',
			'{"done":true,"passed":{},"goalSeen":"yes"}',
			level({}, true)
		],
		[
			'tries that are a string, a field of step 21e3a',
			'{"done":false,"passed":{},"tries":"3"}',
			level({})
		],
		[
			'tries that are below zero, a field of step 21e3a',
			'{"done":false,"passed":{},"tries":-2}',
			level({})
		],
		[
			'tries that are not whole, a field of step 21e3a',
			'{"done":false,"passed":{},"tries":2.5}',
			level({})
		],
		[
			'tries that are too large to count, a field of step 21e3a',
			'{"done":false,"passed":{},"tries":1e300}',
			level({})
		],
		[
			'a hint offered and shown that are not booleans, the fields of step 21e3a',
			'{"done":false,"passed":{},"tries":3,"hintOffered":1,"hintShown":"yes"}',
			level({}, false, false, { tries: 3 })
		],
		[
			'a legend seen that is not a boolean, the field of step 21g2',
			'{"done":false,"passed":{},"legendSeen":"yes"}',
			level({})
		],
		[
			'a level opened by its code that is not a boolean, the field of step 21i2',
			'{"done":false,"passed":{},"openedByCode":1}',
			level({})
		],
		[
			'maps whose number or code can’t be read',
			'{"done":false,"passed":{"0":"a","01":"b","-1":"c","1.5":"d","x":"e","2":3,"3":"forward()"}}',
			level({ 3: 'forward()' })
		]
	])('reads a level with %s', (_, saved, expected) => {
		const { store } = storeWith(PROGRESS_KEY, `{"levels":{"paint-a-square":${saved}},"version":1}`);
		expect(loadProgress(store).get('paint-a-square')).toEqual(expected);
	});

	it('keeps the other levels as they were saved, with the fields that it doesn’t know', () => {
		const { store, held } = storeWith(
			PROGRESS_KEY,
			'{"levels":{"two-squares":{"done":true,"passed":{},"medal":true}},"version":1}'
		);
		saveLevelProgress(store, 'paint-a-square', level({ 1: 'forward()' }));

		expect(heldProgress(held)).toEqual({
			levels: {
				'two-squares': { done: true, passed: {}, medal: true },
				'paint-a-square': {
					done: false,
					passed: { 1: 'forward()' },
					goalSeen: false,
					tries: 0,
					hintOffered: false,
					hintShown: false,
					legendSeen: false,
					openedByCode: false
				}
			},
			version: 1
		});
	});

	it('keeps beside the level saved the fields that it doesn’t know', () => {
		const { store, held } = storeWith(
			PROGRESS_KEY,
			'{"levels":{"paint-a-square":{"done":false,"passed":{},"medal":true}},"version":1}'
		);
		saveLevelProgress(store, 'paint-a-square', level({ 1: 'forward()' }));

		expect(heldProgress(held)).toEqual({
			levels: {
				'paint-a-square': {
					done: false,
					passed: { 1: 'forward()' },
					medal: true,
					goalSeen: false,
					tries: 0,
					hintOffered: false,
					hintShown: false,
					legendSeen: false,
					openedByCode: false
				}
			},
			version: 1
		});
	});

	it('takes the place of what can’t be read at the next save', () => {
		const { store } = storeWith(PROGRESS_KEY, '{"levels":{"paint-a-squ');
		saveLevelProgress(store, 'paint-a-square', level({ 1: 'forward()' }));

		expect(loadProgress(store)).toEqual(new Map([['paint-a-square', level({ 1: 'forward()' })]]));
	});

	it('is cleared whole, whatever its version, as at a first visit', () => {
		const { store, held } = storeWith(
			PROGRESS_KEY,
			'{"levels":{"paint-a-square":{"done":true}},"version":2}'
		);
		clearProgress(store);

		expect(held).toEqual({});
		saveLevelProgress(store, 'paint-a-square', level({ 1: 'forward()' }));
		expect(loadProgress(store)).toEqual(new Map([['paint-a-square', level({ 1: 'forward()' })]]));
	});
});

describe('a change that another tab makes to the storage', () => {
	it.each([
		['removes the progress', PROGRESS_KEY, null],
		['removes the code', CODE_KEY, null],
		['clears everything that the browser saved', null, null]
	])('clears the progress when it %s', (_, key, newValue) => {
		expect(clearedBy(key, newValue)).toBe(true);
	});

	it.each([
		['saves the progress', PROGRESS_KEY, '{"levels":{},"version":1}'],
		[
			'saves the code, the one of the sandbox written back too',
			CODE_KEY,
			'{"levels":{},"version":1}'
		],
		['removes the settings', 'stepwise.settings', null],
		['removes the key that a tab opening writes to try the storage', 'stepwise.probe', null]
	])('leaves the progress when it %s', (_, key, newValue) => {
		expect(clearedBy(key, newValue)).toBe(false);
	});
});
