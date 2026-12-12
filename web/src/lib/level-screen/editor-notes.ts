// What the editor of a level says of its underlines (see Code editor and Error handling in
// specs.md): the family and the two sentences of an error of the checks, then its link to its
// place in the manual; and the link of the advice of a long line, whose sentence the editor writes.
// The editor knows neither the messages of the errors nor the manual (editor/checks.ts).

import { resolve } from '$app/paths';
import type { Explain, NoteLink } from '#lib/editor/checks.ts';
import { errorText } from '#lib/errors/error-text.ts';
import { t } from '#lib/i18n.ts';
import { checkErrorPlace, LONG_LINE_PLACE } from '#lib/manual/error-places.ts';
import { MANUAL_TAB, manualPath, placeOf, type ManualPlace } from '#lib/manual/manual-link.ts';

/** The link of a note to `place`, in the one tab of the manual, which a screen reader hears. */
function linkTo(place: ManualPlace): NoteLink {
	return {
		href: resolve(manualPath(place)),
		target: MANUAL_TAB,
		text: t('editor-read-manual'),
		said: t('screen-other-tab')
	};
}

/** What the editor says of its underlines, each with its link to the manual. */
export function editorNotes(): Explain {
	return {
		error: (error) => ({ ...errorText(error), link: linkTo(checkErrorPlace(error)) }),
		longLine: linkTo(placeOf(LONG_LINE_PLACE))
	};
}
