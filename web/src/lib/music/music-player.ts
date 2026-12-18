// What plays the music in the page (see Music in specs.md): the track that the screen asks for,
// looped without a seam, which fades in, and fades out as another one fades in; silent while its
// tab is hidden, then going on from where it stopped. Nothing here knows the setting **Music** nor
// the screens: the layout of the page asks for a track, or for none.

import type { Track } from './tracks.ts';

/**
 * The level of the music, a gain: 20 on the scale where the sounds play at 60, its square, so that
 * it stays behind them (tuned by ear by the owner over the sounds of three runs, 2026-12-17).
 */
export const MUSIC_VOLUME = (20 / 100) ** 2;

/**
 * Where a turn of the loop starts in a file, in seconds. A file goes on for a second past its turn,
 * into its own start: a turn taken from any point of that second loops without a seam, whatever
 * silence the decoder of the browser leaves before an MP3 (see docs/strudel-usage.md).
 */
export const LOOP_START = 0.5;

/** How long a track takes to fade in or out, in seconds: from one screen to the next too. */
export const FADE = 2;

/** How long the music takes to fade out as its tab is hidden, and back in, in seconds. */
export const HIDE_FADE = 1;

/** What the player needs of the page. */
export interface MusicDevices {
	/** The audio context of the page, made at the first call; none where there is none. */
	context(): AudioContext | undefined;
	/** Whether the browser lets the page play yet: before a first press, it doesn't. */
	allowed(): boolean;
	/** The bytes of a file, by its address. */
	load(file: string): Promise<ArrayBuffer>;
}

/** A track that sounds: its source, which loops, and the gain that fades it in and out. */
interface Sounding {
	track: Track;
	source: AudioBufferSourceNode;
	fade: GainNode;
}

export class MusicPlayer {
	readonly #devices: MusicDevices;
	#context: AudioContext | undefined;
	/** The level of the music, into the speakers, which a hidden tab fades out. */
	#volume: GainNode | undefined;
	/** The track that the screen asks for; none while the music is off. */
	#asked: Track | undefined;
	/** The track that sounds, or that will once the context wakes. */
	#sounding: Sounding | undefined;
	/** The track being loaded and decoded, which starts once it is ready if it is still asked. */
	#preparing: Track | undefined;
	/**
	 * The files, by track, as they came: 2.6 MB each, where a track decoded weighs about 50 MB, so
	 * only the one that sounds is kept decoded, and a track that comes back is decoded again.
	 */
	readonly #files = new Map<Track, Promise<ArrayBuffer | undefined>>();
	/** The tracks that couldn't load, decode or play: silent until the page loads again. */
	readonly #broken = new Set<Track>();
	#hidden = false;
	/** Whether the player has put the context to sleep, its tab hidden. */
	#asleep = false;
	#sleeping: ReturnType<typeof setTimeout> | undefined;

	constructor(devices: MusicDevices) {
		this.#devices = devices;
	}

	/**
	 * Plays `track`, the one of the screen, or none: a track that already sounds goes on, one that
	 * comes back starts from its beginning, as it fades in while the one before fades out, and none
	 * fades out what sounds. Its file is loaded at once, even before the browser lets the page
	 * play, so that it is ready at the first press.
	 */
	play(track: Track | undefined): void {
		this.#asked = track;
		if (track === this.#sounding?.track) return;
		if (track) void this.#file(track);
		else this.#fadeOut();
		this.#start();
	}

	/**
	 * Wakes the music at a press of the learner, the first one that the browser lets the page play
	 * after, and any after the browser has put the context to sleep. It makes no context while no
	 * track is asked.
	 */
	wake(): void {
		if (!this.#asked || this.#hidden || !this.#devices.allowed()) return;
		this.#awake();
		this.#start();
	}

	/**
	 * Follows its tab: hidden, the music fades out, then the context sleeps, the track held where it
	 * stopped; shown, the context wakes and the music fades in from there. A window in sight behind
	 * another one isn't hidden.
	 */
	hide(hidden: boolean): void {
		if (hidden === this.#hidden) return;
		this.#hidden = hidden;
		clearTimeout(this.#sleeping);
		const context = this.#context;
		const volume = this.#volume;
		if (hidden) {
			if (!context || !volume || !this.#asked) return;
			volume.gain.setTargetAtTime(0, context.currentTime, HIDE_FADE / 4);
			this.#sleeping = setTimeout(() => {
				this.#asleep = true;
				context.suspend().catch((error: unknown) => {
					console.warn('music: the audio context could not sleep', error);
				});
			}, HIDE_FADE * 1000);
			return;
		}
		if (context && volume) {
			volume.gain.setTargetAtTime(MUSIC_VOLUME, context.currentTime, HIDE_FADE / 4);
		}
		// Put to sleep by the player, it wakes whatever its state says yet: Firefox and Safari still
		// say `running` until it has fallen asleep.
		if (context && this.#asleep) resume(context);
		this.#asleep = false;
		this.#start();
	}

	/**
	 * Starts the track asked for, unless it already sounds or is on its way: once its file is
	 * loaded and decoded, if it is still asked and the tab still shown. A track that can't play
	 * leaves the screen silent, rather than with the track of the screen before.
	 */
	#start(): void {
		const track = this.#asked;
		if (!track || track === this.#sounding?.track || track === this.#preparing) return;
		if (this.#broken.has(track)) {
			this.#fadeOut();
			return;
		}
		if (this.#hidden || !this.#devices.allowed()) return;
		const context = this.#awake();
		if (!context) return;
		this.#preparing = track;
		void this.#decode(context, track).then((buffer) => {
			// Another track asked since is on its way: it starts in place of this one.
			if (this.#preparing !== track) return;
			this.#preparing = undefined;
			if (this.#asked !== track) return;
			if (!buffer) this.#fadeOut();
			else if (!this.#hidden) this.#begin(context, track, buffer);
		});
	}

	/**
	 * The context, made if it isn't, and woken if it sleeps: the browser may have made it asleep,
	 * or put it to sleep since, as Safari does with a state of its own, `interrupted`, which the
	 * types of a browser don't know. Only once the browser lets the page play, with its tab shown.
	 */
	#awake(): AudioContext | undefined {
		this.#context ??= this.#devices.context();
		const context = this.#context;
		if (context && context.state !== 'running' && context.state !== 'closed') resume(context);
		return context;
	}

	/** Starts `track` from its beginning as it fades in, while what sounded fades out. */
	#begin(context: AudioContext, track: Track, buffer: AudioBuffer): void {
		this.#fadeOut();
		try {
			const now = context.currentTime;
			const fade = context.createGain();
			fade.gain.value = 0;
			fade.gain.setTargetAtTime(1, now, FADE / 4);
			const source = context.createBufferSource();
			source.buffer = buffer;
			source.loop = true;
			source.loopStart = LOOP_START;
			source.loopEnd = LOOP_START + track.turn;
			source.connect(fade).connect(this.#volumeOf(context));
			source.start(now);
			this.#sounding = { track, source, fade };
		} catch (error) {
			console.warn('music: the track could not play', error);
			this.#broken.add(track);
		}
	}

	/**
	 * Fades out the track that sounds, then stops it; at once while the context sleeps, its tab
	 * hidden: its clock stands still, and a fade would play once the tab is back, as the music
	 * fades in again.
	 */
	#fadeOut(): void {
		const sounding = this.#sounding;
		const context = this.#context;
		if (!sounding || !context) return;
		this.#sounding = undefined;
		const now = context.currentTime;
		if (this.#asleep) {
			sounding.source.stop(now);
			return;
		}
		sounding.fade.gain.setTargetAtTime(0, now, FADE / 4);
		sounding.source.stop(now + FADE);
	}

	/** The level of the music, made once, into the speakers. */
	#volumeOf(context: AudioContext): GainNode {
		if (!this.#volume) {
			this.#volume = context.createGain();
			this.#volume.gain.value = MUSIC_VOLUME;
			this.#volume.connect(context.destination);
		}
		return this.#volume;
	}

	/** The file of `track`, loaded once; none if it can't load, said once in the console. */
	#file(track: Track): Promise<ArrayBuffer | undefined> {
		let file = this.#files.get(track);
		if (!file) {
			file = this.#devices.load(track.file).catch((error: unknown) => {
				console.warn(`music: the file ${track.file} could not load`, error);
				this.#broken.add(track);
				return undefined;
			});
			this.#files.set(track, file);
		}
		return file;
	}

	/** `track` decoded, from its file; none if it can't load or decode. */
	async #decode(context: AudioContext, track: Track): Promise<AudioBuffer | undefined> {
		const file = await this.#file(track);
		if (!file) return undefined;
		try {
			// The decoding takes the bytes it reads: it gets a copy, so that the file stays for a
			// track that comes back.
			return await context.decodeAudioData(file.slice(0));
		} catch (error) {
			console.warn(`music: the file ${track.file} could not be decoded`, error);
			this.#broken.add(track);
			return undefined;
		}
	}
}

/** Wakes `context`; a context that can't wake stays silent, said in the console. */
function resume(context: AudioContext): void {
	context.resume().catch((error: unknown) => {
		console.warn('music: the audio context could not wake', error);
	});
}
