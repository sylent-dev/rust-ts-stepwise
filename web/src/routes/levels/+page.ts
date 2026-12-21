import { readPathLevels } from '#lib/home-screen/path-level-files.ts';
import { loadLevels } from '#lib/levels/levels.ts';
import { loadStartingCodes } from '#lib/levels/starting-codes.ts';
import type { PageLoad } from './$types';

/**
 * The levels in their order, in their chapters, which the core reads, each with its maps and its
 * starting code, in the language of the page. A core or a level file that can't load gets the
 * message of the page itself.
 */
export const load: PageLoad = async () => {
	const [levels, codes] = await Promise.all([loadLevels(), loadStartingCodes()]);
	return { levels: await readPathLevels(levels, codes) };
};
