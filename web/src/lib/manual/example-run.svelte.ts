// An example of the manual as it plays (see Manual in specs.md): its code run on its own small map,
// step by step, its current line lit, its first one too, at the normal speed whatever the setting
// **Speed**, since an example is read line by line, with the sounds of a run, and what it prints. It never plays by
// itself: ▶ plays it, ■ stops it and puts its map back at its start; at its end, its map stays on
// its last step. One example plays at a time on the page, so that one map moves: ▶ on another
// puts the one that plays back at its start.

import { Sandbox, usedWords } from '#lib/core/core.ts';
import type { Scene } from '#lib/map/scene.ts';
import { NORMAL_SPEED } from '#lib/run/pace.ts';
import { Playback, type Frames } from '#lib/run/playback.svelte.ts';
import { actionSound, stopSound, type Cue, type RunSounds } from '#lib/sounds/run-sounds.ts';
import type { Example } from './manual-section.ts';

/**
 * Where an example stands, for its button: at rest (`ready`), ▶; `playing`, ■; `ended`, its map
 * on its last step, ▶ back to play it again.
 */
export type ExampleState = 'ready' | 'playing' | 'ended';

export interface ExampleRunOptions {
	/** Where its sounds play; none by default. */
	sounds?: RunSounds;
	/** The frames of the page: `requestAnimationFrame` by default. A test gives its own. */
	frames?: Frames;
	/** Told that a step threw: an error of the bridge, which the page says (see `Playback`). */
	onBroken?: (error: unknown) => void;
}

/**
 * The most steps of the run that counts the lines an example prints: an example ends long before,
 * as its tests hold; past them, the lines printed so far are counted, so that a loop that never
 * ends never holds the page.
 */
const MOST_STEPS = 10_000;

/**
 * The number of lines that `code` prints on the map of `sandbox`, run to its end by a run that
 * nothing shows.
 */
function linesPrinted(sandbox: Sandbox, code: string): number {
	const run = sandbox.start(code);
	try {
		let lines = 0;
		for (let steps = 0; run.line !== undefined && steps < MOST_STEPS; steps += 1) {
			if (run.step() === 'printed') lines += 1;
		}
		return lines;
	} finally {
		run.free();
	}
}

export class ExampleRun {
	/** The example that plays on the page, or played last: one at a time. */
	static #lastPlayed: ExampleRun | undefined;

	/**
	 * What its map draws, and the line of its next step, lit while it plays; nothing at rest nor
	 * once it has ended.
	 */
	readonly played: Scene & Readonly<Pick<Playback, 'line'>>;
	/** Whether its code prints, calling `print()`: its console shows under its map, empty at rest. */
	readonly prints: boolean;
	/**
	 * The lines that it prints, counted as it is made, so that its console has their room from the
	 * start and the example keeps its size as it plays; none when it doesn't call `print()`.
	 */
	readonly linesToPrint: number;

	#printed = $state.raw<readonly string[]>([]);

	readonly #sandbox: Sandbox;
	readonly #playback: Playback;
	readonly #sounds: RunSounds | undefined;

	/**
	 * The example at rest on its map, which the core reads from it: make it once the core is
	 * ready. Its code passes the checks, as the tests of the manual hold.
	 */
	constructor(example: Example, { sounds, frames, onBroken }: ExampleRunOptions = {}) {
		this.#sounds = sounds;
		this.prints = usedWords(example.code)?.includes('print()') ?? false;
		const sandbox = Sandbox.fromMap(example.map);
		this.#sandbox = sandbox;
		this.linesToPrint = this.prints ? linesPrinted(sandbox, example.code) : 0;
		this.#playback = new Playback(
			{ world: sandbox.world(), start: () => sandbox.start(example.code) },
			{
				rate: () => NORMAL_SPEED,
				firstStepWaits: true,
				...(frames && { frames }),
				onPrinted: (line) => {
					this.#printed = [...this.#printed, line];
				},
				onStopped: (outcome) => {
					this.#play(stopSound(outcome));
				},
				onAction: (action, time, rate) => {
					this.#play(actionSound(action, time, rate));
				},
				...(onBroken && { onBroken })
			}
		);
		this.played = this.#playback;
	}

	/** The lines printed since ▶, in order; none at rest. */
	get printed(): readonly string[] {
		return this.#printed;
	}

	get state(): ExampleState {
		switch (this.#playback.status) {
			case 'ready':
				return 'ready';
			case 'running':
			case 'paused':
				return 'playing';
			case 'ended':
			case 'failed':
				return 'ended';
		}
	}

	/** ▶: plays the example from its start, and puts the one that plays back at its start. */
	play(): void {
		const last = ExampleRun.#lastPlayed;
		if (last !== this && last?.state === 'playing') last.stop();
		ExampleRun.#lastPlayed = this;
		this.#sounds?.stop();
		this.#sounds?.wake();
		this.#printed = [];
		this.#playback.reset();
		this.#playback.play();
	}

	/** ■: stops the example, and puts its map back at its start, its console empty. */
	stop(): void {
		this.#playback.reset();
		this.#sounds?.stop();
		this.#printed = [];
	}

	/**
	 * Frees the example, once its page is done with it: nothing may be called afterwards. It
	 * reads no signal, since the cleanup of an effect calls it (see `kept` in
	 * core/core-ready.svelte.ts); what it played stops.
	 */
	free(): void {
		if (ExampleRun.#lastPlayed === this) {
			ExampleRun.#lastPlayed = undefined;
			this.#sounds?.stop();
		}
		this.#playback.free();
		this.#sandbox.free();
	}

	[Symbol.dispose](): void {
		this.free();
	}

	/** Plays a sound of the run, if it has one. */
	#play(cue: Cue | undefined): void {
		if (cue) this.#sounds?.play(cue);
	}
}
