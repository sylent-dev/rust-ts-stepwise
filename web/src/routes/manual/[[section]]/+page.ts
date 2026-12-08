import { error } from '@sveltejs/kit';
import { loadLevels } from '#lib/levels/levels.ts';
import { isSectionName, loadManual, SECTION_NAMES } from '#lib/manual/manual.ts';
import type { EntryGenerator, PageLoad } from './$types';

// One page per section, written when the website is built: `/manual/commands`… and `/manual`,
// which shows the first one.
export const entries: EntryGenerator = () => [{}, ...SECTION_NAMES.map((section) => ({ section }))];

/**
 * The sections of the manual, the one of the address, and the levels, which name the level that the
 * way back leads to; an address without section is a page that doesn't exist. Reading the levels
 * loads the core, so that the examples draw their maps as the page opens, at their size, before
 * the page scrolls to the anchor of its address. A file that can't load gets the message of the
 * page itself.
 */
export const load: PageLoad = async ({ params }) => {
	const name = params.section ?? SECTION_NAMES[0];
	if (!isSectionName(name)) error(404, 'Not Found');
	const [manual, levels] = await Promise.all([loadManual(), loadLevels()]);
	const section = manual.find((one) => one.name === name);
	if (!section) error(404, 'Not Found');
	return { manual, section, levels };
};
