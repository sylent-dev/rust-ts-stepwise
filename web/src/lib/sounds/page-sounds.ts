// The player of the page: the audio context of the page, which the music shares, for every screen
// and the panel of the settings, asked for at the first sound. Who plays a sound checks the setting
// **Sounds** first.

import { pageAudio } from '#lib/page-audio.ts';
import { SoundPlayer } from './sound-player.ts';

export const pageSounds = new SoundPlayer(pageAudio);
