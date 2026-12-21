import { sandboxFile } from '#lib/levels/levels.ts';
import { loadStartingCodes } from '#lib/levels/starting-codes.ts';
import type { PageLoad } from './$types';

/**
 * The text of the file of the sandbox, and its starting code in the language of the page, if it is
 * translated. As for a level, a file that can't load gets the message of the page itself.
 */
export const load: PageLoad = async () => {
	const [text, codes] = await Promise.all([sandboxFile(), loadStartingCodes()]);
	return { text, translation: codes?.sandbox };
};
