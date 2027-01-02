import { describe, expect, it } from 'vitest';
import { FILM, momentAt } from './film.ts';
import { type Act, CARD_LEAVES, GaragePlay } from './play.svelte.ts';

/** The film as it plays these acts, `seconds` after the last one. */
function playOf(acts: readonly Act[], seconds = 0, still = false): GaragePlay {
	const play = new GaragePlay();
	for (const act of acts) play.show({ act }, still);
	goOn(play, seconds);
	return play;
}

/** Goes on by this time, sixty frames for a second. */
function goOn(play: GaragePlay, seconds: number): void {
	for (let frame = 0; frame < Math.round(seconds * 60); frame += 1) play.advance(1 / 60);
}

describe('the film as it plays', () => {
	it('waits on its first image', () => {
		const play = playOf(['waits'], 3);
		expect(play.moves).toBe(false);
		expect(play.moment).toEqual(momentAt({ time: 0 }));
	});

	it('leaves the card the time to go, then plays until the card of the first point', () => {
		const play = playOf(['parks'], CARD_LEAVES + FILM.card - 0.1);
		expect(play.hasParked).toBe(false);
		goOn(play, 0.2);
		expect(play.hasParked).toBe(true);
		const { moment } = play;
		play.show({ act: 'parked' }, false);
		// The camera and the hood go on while the card comes up.
		expect(play.moment).toEqual(moment);
		expect(play.hasParked).toBe(false);
	});

	it('goes to its end when it is left before, and plays again from its start', () => {
		const play = playOf(['parks'], 1);
		play.show({ act: 'parked' }, false);
		expect(play.moment).toEqual(momentAt({ time: FILM.ends }));
		play.show({ act: 'parks' }, false);
		expect(play.moment).toEqual(momentAt({ time: 0 }));
		goOn(play, 2);
		play.show({ act: 'parks' }, false);
		expect(play.moment).toEqual(momentAt({ time: 0 }));
	});

	it('resumes where it was after a long stop, as a tab left does', () => {
		const play = playOf(['parks'], 2);
		const before = play.moment.robot.z;
		play.advance(60);
		expect(play.moment.robot.z).toBeLessThan(0);
		expect(play.moment.robot.z).toBeGreaterThan(before);
	});

	it('opens the eyes wide at each answer', () => {
		const play = playOf(['parked', 'answers'], 0.5);
		expect(play.moment.robot.eyes.mood).toBe('wide');
		goOn(play, 1);
		expect(play.moment.robot.eyes.mood).toBe('open');
		play.show({ act: 'parked' }, false);
		play.show({ act: 'answers' }, false);
		expect(play.moment.robot.eyes.mood).toBe('wide');
	});

	it('keeps its eyes to the class from a word to the next, and smiles at the last one', () => {
		const play = playOf(['parked', 'talks'], 2);
		const { shot } = play.moment;
		play.show({ act: 'talks' }, false);
		expect(play.moment.shot).toEqual(shot);
		play.show({ act: 'smiles' }, false);
		expect(play.moment.shot).toEqual(shot);
		expect(play.moment.robot.eyes.mood).toBe('happy');
		goOn(play, 3);
		expect(play.moment.robot.eyes.mood).toBe('open');
	});
});

describe('the film when nothing moves', () => {
	it('shows each act as it ends, its eyes never wide, and its smile stays', () => {
		for (const act of ['parked', 'answers'] as const) {
			const play = playOf(['waits', act], 1, true);
			expect(play.moves).toBe(false);
			expect(play.moment).toEqual(momentAt({ time: FILM.ends }));
		}
		const talks = playOf(['parked', 'talks'], 0, true);
		expect(talks.moment).toEqual(momentAt({ time: FILM.ends, talks: Infinity }));
		expect(playOf(['talks', 'smiles'], 9, true).moment.robot.eyes.mood).toBe('happy');
	});

	it('parks the robot at once, so that the first point comes', () => {
		const play = playOf(['parks'], 0, true);
		expect(play.hasParked).toBe(true);
		expect(play.moment).toEqual(momentAt({ time: FILM.ends }));
	});

	it('ends an act in the middle of it, its eyes open, and the next one goes on from there', () => {
		const atEnd = momentAt({ time: FILM.ends });
		const film = playOf(['parks'], 2);
		film.rest();
		expect(film.moves).toBe(false);
		expect(film.hasParked).toBe(true);
		expect(film.moment).toEqual(atEnd);

		// 8.2 seconds after the start of the film, its eyes are closed: it blinks.
		const blinks = playOf(['parks'], CARD_LEAVES + 8.2);
		expect(blinks.moment.robot.eyes.closed).toBeGreaterThan(0);
		blinks.rest();
		expect(blinks.moment).toEqual(atEnd);

		const talks = playOf(['parked', 'talks'], 0.3);
		talks.rest();
		const facing = momentAt({ time: FILM.ends, talks: Infinity });
		expect(talks.moment).toEqual(facing);
		talks.show({ act: 'talks' }, false);
		expect(talks.moves).toBe(true);
		expect(talks.moment).toEqual(facing);

		const waits = playOf(['waits']);
		waits.rest();
		expect(waits.moment).toEqual(momentAt({ time: 0 }));
	});
});
