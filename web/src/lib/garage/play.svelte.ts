// The film as it plays (film.ts): the acts that the inspection asks for, one after the other, along
// one clock, which goes on once the robot is parked, since its eyes live.

import { FILM, momentAt } from './film.ts';
import type { Moment } from './scene.ts';

/**
 * What the scene shows: the garage closed, as its first image; the film, from its start; the robot
 * parked, or as a point is answered; the robot that talks to the class, then smiles at its last
 * word.
 */
export type Act = 'waits' | 'parks' | 'parked' | 'answers' | 'talks' | 'smiles';

/** An act to play. Each new one is played from its start, the same act as before too. */
export interface Cue {
	readonly act: Act;
}

/** How long the card of the files takes to leave, in seconds: the film starts behind it. */
export const CARD_LEAVES = 0.34;

/**
 * The longest that a frame lasts for the film, in seconds: a computer that stops for longer, or a
 * tab left then shown again, resumes it where it was.
 */
const LONGEST_FRAME = 0.1;

export class GaragePlay {
	#act = $state.raw<Act>('waits');
	/** Whether the act is at its end, where nothing moves. */
	#still = $state.raw(false);
	/** The time of the film, in seconds. */
	#time = $state.raw(0);
	/** When a point was answered, the robot started to talk, and said its last word. */
	#answered = $state.raw<number | undefined>();
	#talks = $state.raw<number | undefined>();
	#smiles = $state.raw<number | undefined>();

	/** Plays an act from its start; when nothing moves (`still`), it is there at once, as it ends. */
	show({ act }: Cue, still: boolean): void {
		this.#act = act;
		this.#still = false;
		if (act === 'waits') this.#time = 0;
		else if (act === 'parks') this.#time = -CARD_LEAVES;
		// The film is left before its end.
		else if (this.#time < FILM.card) this.#time = FILM.ends;
		const isTalking = act === 'talks' || act === 'smiles';
		this.#answered = act === 'answers' ? this.#time : undefined;
		this.#talks = isTalking ? (this.#talks ?? this.#time) : undefined;
		this.#smiles = act === 'smiles' ? this.#time : undefined;
		if (still) this.rest();
	}

	/**
	 * Goes to the end of the act at once, and stays there until the next one: no eye closes any more,
	 * nor opens wide, and a smile stays.
	 */
	rest(): void {
		this.#still = true;
		if (this.#act !== 'waits') this.#time = FILM.ends;
		this.#answered = undefined;
		if (this.#talks !== undefined) this.#talks = -Infinity;
		if (this.#smiles !== undefined) this.#smiles = this.#time;
	}

	/** Goes on by this time, in seconds. */
	advance(seconds: number): void {
		if (this.moves) this.#time += Math.min(seconds, LONGEST_FRAME);
	}

	/** Whether the scene goes on by itself. */
	get moves(): boolean {
		return this.#act !== 'waits' && !this.#still;
	}

	/** Whether the film has come to the card of the first point. */
	get hasParked(): boolean {
		return this.#act === 'parks' && this.#time >= FILM.card;
	}

	/** What the scene shows now. */
	get moment(): Moment {
		const time = this.#time;
		const since = (at: number | undefined) => (at === undefined ? undefined : time - at);
		return momentAt({
			time,
			answered: since(this.#answered),
			talks: since(this.#talks),
			smiles: since(this.#smiles)
		});
	}
}
