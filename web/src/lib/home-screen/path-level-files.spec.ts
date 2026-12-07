import { describe, expect, it } from 'vitest';
import { levelOf, loadTestCore } from '#lib/core/test-support.ts';
import type { LevelEntry } from '#lib/levels/levels.ts';
import { readPathLevels } from './path-level-files.ts';

loadTestCore();

/** A level of the tests, numbered 1, whose file holds `text`. */
function entry(text: string): LevelEntry {
	return { number: 1, name: 'paint', chapter: 'paint', file: () => Promise.resolve(text) };
}

/** A corridor of three cells, its end to reach. */
const MAP =
	"terrain = '''\n...\n'''\nrobot = { at = [0, 0], facing = \"east\" }\n\n[maps.goals]\nrobot_at = [2, 0]\n";

describe('readPathLevels', () => {
	it('gives each level its maps, its starting code and the text of its file', async () => {
		const text = levelOf(MAP, MAP);
		const [found] = await readPathLevels([entry(text)]);
		expect(found).toMatchObject({ name: 'paint', mapCount: 2, startingCode: '', text });
	});

	it('fails on a file that isn’t valid', async () => {
		await expect(readPathLevels([entry('version = 1\n')])).rejects.toThrow();
	});
});
