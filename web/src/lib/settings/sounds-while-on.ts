// The sounds of the programs of a page (see Sounds in specs.md): the player of the page, while the
// setting **Sounds** is on, read at each sound, so that turned off in the settings, or in another
// tab, nothing more plays (and the layout stops what still plays). The level screen and the
// examples of the manual play through it.

import { pageSounds } from '#lib/sounds/page-sounds.ts';
import type { RunSounds } from '#lib/sounds/run-sounds.ts';
import { settings } from './current-settings.svelte.ts';

export const soundsWhileOn: RunSounds = {
	wake() {
		if (settings.sounds) pageSounds.wake();
	},
	play({ sound, delay }) {
		if (settings.sounds) pageSounds.play(sound, delay);
	},
	// It reads no signal, since a cleanup calls it.
	stop() {
		pageSounds.stop();
	}
};
