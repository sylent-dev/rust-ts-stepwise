// The sounds of the programs of a page (see Sounds in specs.md): the player of the page, while the
// setting **Sounds** is on, read at each sound, so that turned off in the settings, or in another
// tab, nothing more plays (and the layout stops what still plays). The level screen and the
// examples of the manual play through it, each on a channel of its own: an example in the drawer
// of the manual and the program of the level may play at once, and the one that stops stops its
// own sounds alone.

import { pageSounds } from '#lib/sounds/page-sounds.ts';
import type { RunSounds } from '#lib/sounds/run-sounds.ts';
import { settings } from './current-settings.svelte.ts';

/** The sounds of a run while the setting **Sounds** is on, on a channel of their own. */
export function soundsWhileOn(): RunSounds {
	const channel = pageSounds.channel();
	return {
		wake() {
			if (settings.sounds) pageSounds.wake();
		},
		play({ sound, delay }) {
			if (settings.sounds) channel.play(sound, delay);
		},
		// It reads no signal, since a cleanup calls it.
		stop() {
			channel.stop();
		}
	};
}
