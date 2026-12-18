import { afterEach, describe, expect, it, vi } from 'vitest';
import { FakeAudioContext, FakeGain, type FakeSource } from '#lib/sounds/test-support.ts';
import { FADE, HIDE_FADE, LOOP_START, MUSIC_VOLUME, MusicPlayer } from './music-player.ts';
import type { Track } from './tracks.ts';

/** Two tracks, whose files decode to as many seconds as they have bytes. */
const FIRST: Track = { file: 'first.mp3', turn: 128 };
const SECOND: Track = { file: 'second.mp3', turn: 130 };
const BYTES: Readonly<Record<string, number>> = { 'first.mp3': 129, 'second.mp3': 131 };

/** A player, the context it may make, and what it asks of the page. */
function playerOf({
	allowed = true,
	state = 'running'
}: { allowed?: boolean; state?: 'running' | 'suspended' } = {}) {
	const context = new FakeAudioContext(state);
	const page = { allowed, contexts: 0, loads: [] as string[], failing: new Set<string>() };
	const player = new MusicPlayer({
		context() {
			page.contexts += 1;
			return context.typed;
		},
		allowed: () => page.allowed,
		load(file) {
			page.loads.push(file);
			if (page.failing.has(file)) return Promise.reject(new Error('offline'));
			return Promise.resolve(new ArrayBuffer(BYTES[file] ?? 0));
		}
	});
	return { player, context, page };
}

/** Lets the files load and decode. */
async function settle(): Promise<void> {
	await vi.advanceTimersByTimeAsync(0);
}

/** The tracks that the player started, in order, as the page would hear them. */
function tracksIn(context: FakeAudioContext) {
	return context.sources.map((source) => ({
		seconds: secondsOf(source.buffer),
		loop: [source.loop, source.loopStart, source.loopEnd],
		at: source.startedAt,
		from: source.startedFrom,
		stoppedAt: source.stoppedAt
	}));
}

/** How long a buffer decoded by the fake context lasts, in seconds. */
function secondsOf(buffer: unknown): number | undefined {
	if (typeof buffer !== 'object' || buffer === null || !('duration' in buffer)) return undefined;
	return typeof buffer.duration === 'number' ? buffer.duration : undefined;
}

/** The gain that fades `source` in and out. */
function fadeOf(source: FakeSource | undefined): FakeGain {
	const fade = source?.outputs[0];
	if (!(fade instanceof FakeGain)) throw new Error('the track has no fade');
	return fade;
}

/** The level of the music, the one gain into the speakers. */
function volumeOf(context: FakeAudioContext): FakeGain {
	const volume = context.gains.find((gain) => gain.outputs.includes(context.destination));
	if (!volume) throw new Error('the music has no volume');
	return volume;
}

/** Where each change of a gain goes, and when. */
function targetsOf(gain: FakeGain) {
	return gain.gain.events.map(({ value, time }) => [value, time]);
}

describe('the player of the music', () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it('loads nothing and makes no context while no track is asked', async () => {
		vi.useFakeTimers();
		const { player, page } = playerOf();
		player.play(undefined);
		player.wake();
		player.hide(true);
		player.hide(false);
		await settle();
		expect(page).toMatchObject({ contexts: 0, loads: [] });
	});

	it('loads the file at once, but waits for the browser to let the page play', async () => {
		vi.useFakeTimers();
		const { player, context, page } = playerOf({ allowed: false });
		player.play(FIRST);
		await settle();
		expect(page).toMatchObject({ contexts: 0, loads: ['first.mp3'] });

		// A press that doesn't let the page play, as Escape, changes nothing.
		player.wake();
		await settle();
		expect(page.contexts).toBe(0);

		page.allowed = true;
		player.wake();
		await settle();
		expect(page.loads).toEqual(['first.mp3']);
		expect(tracksIn(context)).toEqual([
			{
				seconds: 129,
				loop: [true, LOOP_START, LOOP_START + 128],
				at: 0,
				from: 0,
				stoppedAt: undefined
			}
		]);
	});

	it('plays a track faded in, at the level of the music, into the speakers', async () => {
		vi.useFakeTimers();
		const { player, context } = playerOf();
		player.play(FIRST);
		await settle();
		const volume = volumeOf(context);
		expect(volume.gain.value).toBe(MUSIC_VOLUME);
		expect(MUSIC_VOLUME).toBeCloseTo(0.04);
		const fade = fadeOf(context.sources[0]);
		expect(fade.outputs).toEqual([volume]);
		expect(fade.gain.value).toBe(0);
		expect(targetsOf(fade)).toEqual([[1, 0]]);
	});

	it('goes on with a track asked again, the screen changed but not its track', async () => {
		vi.useFakeTimers();
		const { player, context, page } = playerOf();
		player.play(FIRST);
		await settle();
		player.play(FIRST);
		player.wake();
		await settle();
		expect(page.loads).toEqual(['first.mp3']);
		expect(context.sources).toHaveLength(1);
	});

	it('fades from one track to the next, and a track that comes back starts from its beginning', async () => {
		vi.useFakeTimers();
		const { player, context, page } = playerOf();
		player.play(FIRST);
		await settle();
		context.currentTime = 30;
		player.play(SECOND);
		await settle();
		const [first, second] = context.sources;
		expect(targetsOf(fadeOf(first))).toEqual([
			[1, 0],
			[0, 30]
		]);
		expect(first?.stoppedAt).toBe(30 + FADE);
		expect(targetsOf(fadeOf(second))).toEqual([[1, 30]]);

		context.currentTime = 95;
		player.play(FIRST);
		await settle();
		expect(tracksIn(context).map(({ seconds, at, from }) => [seconds, at, from])).toEqual([
			[129, 0, 0],
			[131, 30, 0],
			[129, 95, 0]
		]);
		expect(context.sources[1]?.stoppedAt).toBe(95 + FADE);
		// Each file is loaded once, and decoded each time its track starts: only the track that
		// sounds is kept decoded.
		expect(page.loads).toEqual(['first.mp3', 'second.mp3']);
		expect(context.decoded).toHaveLength(3);
	});

	it('fades out what plays when no track is asked, the music turned off', async () => {
		vi.useFakeTimers();
		const { player, context } = playerOf();
		player.play(FIRST);
		await settle();
		context.currentTime = 12;
		player.play(undefined);
		expect(targetsOf(fadeOf(context.sources[0]))).toEqual([
			[1, 0],
			[0, 12]
		]);
		expect(context.sources[0]?.stoppedAt).toBe(12 + FADE);
	});

	it('starts only the last track asked while the files load', async () => {
		vi.useFakeTimers();
		const { player, context } = playerOf();
		player.play(FIRST);
		player.play(SECOND);
		await settle();
		expect(tracksIn(context).map(({ seconds }) => seconds)).toEqual([131]);

		// Asked again while another one loads, the track that sounds goes on alone.
		player.play(FIRST);
		player.play(SECOND);
		await settle();
		expect(context.sources).toHaveLength(1);
		expect(context.sources[0]?.stoppedAt).toBeUndefined();

		// The music turned off while a track loads: none starts.
		player.play(FIRST);
		player.play(undefined);
		await settle();
		expect(context.sources).toHaveLength(1);
		expect(context.sources[0]?.stoppedAt).toBe(FADE);
	});

	it('wakes the context as a track starts, and at a press once the browser has put it to sleep', async () => {
		vi.useFakeTimers();
		// Made by the sounds, then put to sleep by the browser: the music turned on wakes it.
		const { player, context } = playerOf({ state: 'suspended' });
		player.play(FIRST);
		expect(context.resumed).toBe(1);
		await settle();
		player.wake();
		expect(context.resumed).toBe(1);

		context.state = 'interrupted';
		player.wake();
		expect(context.resumed).toBe(2);
		player.wake();
		expect(context.resumed).toBe(2);
	});

	it('fades out the track of the screen before when the next one can’t load', async () => {
		vi.useFakeTimers();
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { player, context, page } = playerOf();
		page.failing.add('second.mp3');
		player.play(FIRST);
		await settle();
		context.currentTime = 20;
		player.play(SECOND);
		await settle();
		expect(context.sources).toHaveLength(1);
		expect(context.sources[0]?.stoppedAt).toBe(20 + FADE);

		// Asked again, the track known broken leaves the screen silent at once.
		player.play(FIRST);
		await settle();
		context.currentTime = 50;
		player.play(SECOND);
		expect(context.sources).toHaveLength(2);
		expect(context.sources[1]?.stoppedAt).toBe(50 + FADE);
		expect(page.loads).toEqual(['first.mp3', 'second.mp3']);
	});

	it('keeps silent a track whose file can’t load, without loading it again', async () => {
		vi.useFakeTimers();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { player, context, page } = playerOf();
		page.failing.add('first.mp3');
		player.play(FIRST);
		await settle();
		player.wake();
		player.play(SECOND);
		player.play(FIRST);
		await settle();
		expect(page.loads).toEqual(['first.mp3', 'second.mp3']);
		expect(context.sources).toHaveLength(0);
		expect(warn).toHaveBeenCalledOnce();
	});

	it('keeps silent a track that can’t be decoded, without decoding it again', async () => {
		vi.useFakeTimers();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { player, context } = playerOf();
		context.decodingFails = true;
		player.play(FIRST);
		await settle();
		player.wake();
		await settle();
		expect(context.decoded).toHaveLength(1);
		expect(context.sources).toHaveLength(0);
		expect(warn).toHaveBeenCalledOnce();
	});

	it('keeps silent a track that can’t play, without decoding it again', async () => {
		vi.useFakeTimers();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { player, context } = playerOf();
		vi.spyOn(context, 'createBufferSource').mockImplementation(() => {
			throw new Error('no source');
		});
		player.play(FIRST);
		await settle();
		player.wake();
		await settle();
		expect(context.decoded).toHaveLength(1);
		expect(warn).toHaveBeenCalledOnce();
	});

	it('fades out as its tab is hidden, sleeps, then goes on from where it stopped', async () => {
		vi.useFakeTimers();
		const { player, context } = playerOf();
		player.play(FIRST);
		await settle();
		context.currentTime = 40;
		player.hide(true);
		expect(targetsOf(volumeOf(context))).toEqual([[0, 40]]);
		await vi.advanceTimersByTimeAsync(HIDE_FADE * 1000 - 1);
		expect(context.suspended).toBe(0);
		await vi.advanceTimersByTimeAsync(1);
		expect(context.suspended).toBe(1);

		// Asleep, the clock of the context stands still.
		player.hide(false);
		expect(context.resumed).toBe(1);
		expect(targetsOf(volumeOf(context))).toEqual([
			[0, 40],
			[MUSIC_VOLUME, 40]
		]);
		await settle();
		expect(context.sources).toHaveLength(1);
		expect(context.sources[0]?.stoppedAt).toBeUndefined();
	});

	it('shown again before it sleeps, fades back in without sleeping', async () => {
		vi.useFakeTimers();
		const { player, context } = playerOf();
		player.play(FIRST);
		await settle();
		player.hide(true);
		await vi.advanceTimersByTimeAsync(HIDE_FADE * 500);
		player.hide(false);
		await vi.advanceTimersByTimeAsync(HIDE_FADE * 1000);
		expect(context.suspended).toBe(0);
		expect(context.resumed).toBe(0);
	});

	it('starts no track while its tab is hidden, and starts it once shown', async () => {
		vi.useFakeTimers();
		const { player, context } = playerOf();
		player.hide(true);
		player.play(FIRST);
		await settle();
		expect(context.sources).toHaveLength(0);
		player.hide(false);
		await settle();
		expect(tracksIn(context).map(({ seconds, from }) => [seconds, from])).toEqual([[129, 0]]);
	});

	it('starts no track that loaded once its tab was hidden', async () => {
		vi.useFakeTimers();
		const { player, context } = playerOf();
		player.play(FIRST);
		player.hide(true);
		await settle();
		expect(context.sources).toHaveLength(0);
		player.hide(false);
		await settle();
		expect(context.sources).toHaveLength(1);
	});

	it('stops at once a track turned off while its tab sleeps, whose clock stands still', async () => {
		vi.useFakeTimers();
		const { player, context } = playerOf();
		player.play(FIRST);
		await settle();
		context.currentTime = 40;
		player.hide(true);
		await vi.advanceTimersByTimeAsync(HIDE_FADE * 1000);
		player.play(undefined);
		expect(context.sources[0]?.stoppedAt).toBe(40);
		expect(targetsOf(fadeOf(context.sources[0]))).toEqual([[1, 0]]);
		// Shown again, the context wakes all the same, for the sounds of a run that share it.
		player.hide(false);
		expect(context.resumed).toBe(1);
	});

	it('wakes the context shown again as it falls asleep', async () => {
		vi.useFakeTimers();
		const { player, context } = playerOf();
		player.play(FIRST);
		await settle();
		player.hide(true);
		await vi.advanceTimersByTimeAsync(HIDE_FADE * 1000);
		// As in Firefox and Safari, the context says it runs until it has fallen asleep.
		context.state = 'running';
		player.hide(false);
		expect(context.resumed).toBe(1);
	});

	it('leaves the context awake as its tab is hidden while no music is asked', async () => {
		vi.useFakeTimers();
		const { player, context } = playerOf();
		player.play(FIRST);
		await settle();
		player.play(undefined);
		player.hide(true);
		await vi.advanceTimersByTimeAsync(HIDE_FADE * 1000);
		expect(context.suspended).toBe(0);
	});
});
