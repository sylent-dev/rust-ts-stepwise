// The player of the music of the page, on the audio context of the page, which the sounds share.
// The layout of the page tells it the track of the screen while the setting **Music** is on, the
// presses of the learner and whether its tab is hidden.

import { audioAllowed, pageAudio } from '#lib/page-audio.ts';
import { MusicPlayer } from './music-player.ts';

export const pageMusic = new MusicPlayer({
	context: pageAudio,
	allowed: audioAllowed,
	async load(file) {
		const response = await fetch(file);
		if (!response.ok) throw new Error(`${String(response.status)} ${response.statusText}`);
		return response.arrayBuffer();
	}
});
