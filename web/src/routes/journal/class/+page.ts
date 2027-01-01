import { loadLevels } from '#lib/levels/levels.ts';
import { loadManual } from '#lib/manual/manual.ts';
import type { PageLoad } from './$types';

/**
 * The levels in their order, and the manual in the language of the page, whose titles name the
 * errors.
 */
export const load: PageLoad = async () => {
	const [levels, manual] = await Promise.all([loadLevels(), loadManual()]);
	return { levels, manual };
};
