import { readPathLevels } from '#lib/home-screen/path-level-files.ts';
import { loadLevels } from '#lib/levels/levels.ts';
import type { PageLoad } from './$types';

/**
 * The levels in their order, in their chapters, which the core reads, each with its maps and its
 * starting code. A core or a level file that can't load gets the message of the page itself.
 */
export const load: PageLoad = async () => ({ levels: await readPathLevels(await loadLevels()) });
