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
		const [found] = await readPathLevels([entry(text)], undefined);
		expect(found).toMatchObject({ name: 'paint', mapCount: 2, startingCode: '', text });
	});

	// The squares under a stone compare the code of the level with its starting code, in the
	// language that the level screen opens it in.
	it('gives a level its starting code in the language of the page', async () => {
		const text = levelOf(MAP).replace("starting_code = ''", "starting_code = '# Paint'");
		const codes = { levels: [{ name: 'paint', startingCode: '# Peins' }] };
		const [found] = await readPathLevels([entry(text)], codes);
		expect(found?.startingCode).toBe('# Peins');
		const [other] = await readPathLevels([entry(text)], { levels: [] });
		expect(other?.startingCode).toBe('# Paint');
	});

	it('fails on a file that isn’t valid', async () => {
		await expect(readPathLevels([entry('version = 1\n')], undefined)).rejects.toThrow();
	});
});
