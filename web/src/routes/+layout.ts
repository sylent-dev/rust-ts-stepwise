// Every page is prerendered as an empty shell and drawn in the browser: the website is static,
// and the core only runs there, in WebAssembly (see docs/technical-choices.md).

import { LANGUAGE, loadLanguage } from '#lib/i18n.ts';
import { loadFailed } from '#lib/page/startup.svelte.ts';
import type { LayoutLoad } from './$types';

export const ssr = false;
export const prerender = true;

/**
 * The texts of the language of the page, loaded before any screen shows, once: the page reads its
 * texts as it opens (see Interface language in specs.md). A file that can't load leaves the page
 * in English, under the message of a file that didn't come, which offers to load it again.
 */
export const load: LayoutLoad = async () => {
	try {
		await loadLanguage(LANGUAGE);
	} catch (error) {
		console.warn('i18n: the texts of the page could not load', error);
		loadFailed();
	}
};
