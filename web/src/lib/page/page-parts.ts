// What the page itself is filled with when the website is built (see page-fill.ts): the
// texts of its messages, from the translation files of every language, the head of the robot,
// and the styles that draw them. The hook of the build and the tests share it, so that the tests
// check what ships. Only the build reads it: the files of every language are read here at once.

import { logoDisappointedDrawing } from '#lib/elements.ts';
import { createBundle, filesOf, formatMessage, LANGUAGES } from '#lib/i18n.ts';
import button from '#lib/styles/button.css?raw';
import colors from '#lib/styles/colors.css?raw';
import layout from '#lib/styles/layout.css?raw';
import screenMessage from '#lib/styles/screen-message.css?raw';
import spacing from '#lib/styles/spacing.css?raw';
import typography from '#lib/styles/typography.css?raw';
import type { LanguageText, PageParts } from './page-fill.ts';

/** The Fluent files of every language, by their paths: `/locales/fr/interface.ftl`. */
const files = import.meta.glob<string>('/locales/*/*.ftl', {
	query: '?raw',
	import: 'default',
	eager: true
});

/** The messages of each language, alone, English first: none stands in for another here. */
const bundles = LANGUAGES.map((language) => ({
	language,
	bundle: createBundle(language, filesOf(language, files)).bundle
}));

/** The text of a message in every language that has it, English first; none without English. */
function texts(name: string): LanguageText[] {
	const found = bundles.filter(({ bundle }) => bundle.hasMessage(name));
	if (found[0]?.language !== 'en') return [];
	return found.map(({ language, bundle }) => ({ language, text: formatMessage([bundle], name) }));
}

export const pageParts: PageParts = {
	text: (name) => texts(name)[0]?.text,
	texts,
	drawings: { disappointed: logoDisappointedDrawing },
	// The design tokens that a message uses, then its look: a test checks that none is missing.
	styles: [colors, typography, spacing, layout, button, screenMessage]
};
