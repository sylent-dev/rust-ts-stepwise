// What the panel of the licence says of the photo when something goes wrong, in the language of the
// page.

import { t } from '#lib/i18n.ts';
import type { CameraProblem } from './camera.svelte.ts';
import type { FileProblem } from './photo-file.ts';

/** Why the last way to give a photo gave none. */
export type PhotoProblem = FileProblem | CameraProblem;

/** What the learner reads of a problem, and what they can do. */
export function problemText(problem: PhotoProblem): string {
	switch (problem) {
		case 'unreadable':
			return t('licence-panel-photo-unreadable');
		case 'too-large':
			return t('licence-panel-photo-too-large');
		case 'missing':
			return t('licence-panel-camera-missing');
		case 'refused':
			return t('licence-panel-camera-refused');
		case 'unresponsive':
			return t('licence-panel-camera-unresponsive');
	}
}
