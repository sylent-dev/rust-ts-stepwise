// An example of the manual as it plays, with the real core, through frames that the test draws:
// ▶ and ■, the line lit, the map that stays on its last step, the console, the error it stops on,
// the sounds, and one example at a time.

import { describe, expect, it } from 'vitest';
import { corridor, loadTestCore } from '#lib/core/test-support.ts';
import { NORMAL_SPEED } from '#lib/run/pace.ts';
import { pageOf, type TestPage } from '#lib/run/test-support.ts';
import type { Cue, RunSounds } from '#lib/sounds/run-sounds.ts';
import { ExampleRun, type ExampleRunOptions } from './example-run.svelte.ts';
import type { PlayedExample } from './manual-section.ts';

loadTestCore();

/** Two moves along a corridor of four cells, the robot on the first one, facing east. */
const TWO_MOVES: PlayedExample = {
	end: 'ends',
	code: 'forward()\nforward()',
	map: corridor('....')
};

/** Two moves on a corridor of two cells: the second bumps into its end. */
const BUMPS: PlayedExample = { end: 'fails', code: 'forward()\nforward()', map: corridor('..') };

/** A count, then what it prints, on the same corridor. */
const PRINTS: PlayedExample = {
	end: 'ends',
	code: 'let steps = 0\nrepeat 2:\n    forward()\n    steps = steps + 1\nprint("Steps:", steps)\nprint()',
	map: corridor('....')
};

/** The time of a frame, about 60 a second. */
const FRAME = 16;

/**
 * An example, the page whose frames it asks for, and the time of the next frame; freed at the end
 * of its block (`using`).
 */
interface Played extends Disposable {
	readonly run: ExampleRun;
	readonly page: TestPage;
	time: number;
}

function exampleOf(example: PlayedExample, options: ExampleRunOptions = {}): Played {
	const page = pageOf();
	const run = new ExampleRun(example, { frames: page.frames, ...options });
	return {
		run,
		page,
		time: 0,
		[Symbol.dispose]: () => {
			run.free();
		}
	};
}

/** Draws the frames of `played` for `time` milliseconds, or until it asks for none. */
function drawFor(played: Played, time: number): void {
	const end = played.time + time;
	while (played.time < end && played.page.draw(played.time)) played.time += FRAME;
}

/** Draws the frames of `played` until it asks for none: its run has ended. */
function drawToEnd(played: Played): void {
	drawFor(played, 60_000);
	expect(played.page.asked()).toBe(false);
}

/** Sounds that keep what they are asked, in order. */
function soundsOf(): RunSounds & { readonly heard: string[] } {
	const heard: string[] = [];
	return {
		heard,
		wake: () => heard.push('wake'),
		play: (cue: Cue) => heard.push(cue.sound),
		stop: () => heard.push('stop')
	};
}

describe('an example at rest', () => {
	it('shows its map at its start, no line lit, until ▶', () => {
		using played = exampleOf(TWO_MOVES);
		const { run, page } = played;
		expect(run.state).toBe('ready');
		expect(run.played.line).toBeUndefined();
		expect(run.played.world.robot.position).toEqual({ x: 0, y: 0 });
		expect(page.asked()).toBe(false);
	});

	it('has a console when its code calls print(), and none otherwise', () => {
		using prints = exampleOf(PRINTS);
		using moves = exampleOf(TWO_MOVES);
		expect(prints.run.prints).toBe(true);
		expect(moves.run.prints).toBe(false);
		expect(prints.run.printed).toEqual([]);
	});

	it('knows what it prints before it plays, so that its console keeps its size', () => {
		using prints = exampleOf(PRINTS);
		using moves = exampleOf(TWO_MOVES);
		expect(prints.run.toPrint).toEqual(['Steps: 2', '']);
		expect(moves.run.toPrint).toEqual([]);
		expect(prints.run.played.world.robot.position).toEqual({ x: 0, y: 0 });
	});

	it('reads nothing of a loop that never ends, rather than hold the page', () => {
		using played = exampleOf({
			end: 'endless',
			code: 'while true:\n    print("again")',
			map: corridor('..')
		});
		expect(played.run.toPrint).toEqual([]);
	});

	it('takes a comment that names print() for no call', () => {
		using played = exampleOf({
			end: 'ends',
			code: '# print() writes a line\nforward()',
			map: corridor('..')
		});
		expect(played.run.prints).toBe(false);
	});
});

describe('▶', () => {
	it('plays the example from its first line, lit before it runs', () => {
		using played = exampleOf(TWO_MOVES);
		played.run.play();
		expect(played.run.state).toBe('playing');
		expect(played.run.played.line).toBe(1);
	});

	it('plays at the normal speed, its first line lit a whole step, as the others', () => {
		using played = exampleOf(TWO_MOVES);
		played.run.play();
		drawFor(played, 1000 / NORMAL_SPEED - FRAME);
		expect(played.run.played.line).toBe(1);
		expect(played.run.played.motion).toBeUndefined();
		drawFor(played, 2 * FRAME);
		expect(played.run.played.motion?.after.robot.position).toEqual({ x: 1, y: 0 });
		// The second step a step later.
		drawFor(played, 1000 / NORMAL_SPEED - 2 * FRAME);
		expect(played.run.played.line).toBe(2);
		drawFor(played, 2 * FRAME);
		expect(played.run.played.motion?.after.robot.position).toEqual({ x: 2, y: 0 });
	});

	it('leaves the map on its last step at the end, no line lit, ▶ back', () => {
		using played = exampleOf(TWO_MOVES);
		played.run.play();
		drawToEnd(played);
		expect(played.run.state).toBe('ended');
		expect(played.run.played.line).toBeUndefined();
		expect(played.run.played.world.robot.position).toEqual({ x: 2, y: 0 });
	});

	it('plays it again from its start once it has ended', () => {
		using played = exampleOf(TWO_MOVES);
		played.run.play();
		drawToEnd(played);
		played.run.play();
		expect(played.run.state).toBe('playing');
		expect(played.run.played.world.robot.position).toEqual({ x: 0, y: 0 });
		expect(played.run.played.line).toBe(1);
	});

	it('ends an example that fails too, its map as the error left it', () => {
		using played = exampleOf(BUMPS);
		played.run.play();
		drawToEnd(played);
		expect(played.run.state).toBe('ended');
		expect(played.run.played.world.robot.position).toEqual({ x: 1, y: 0 });
	});
});

describe('■', () => {
	it('stops the example and puts its map back at its start', () => {
		using played = exampleOf(TWO_MOVES);
		played.run.play();
		drawFor(played, 600);
		played.run.stop();
		expect(played.run.state).toBe('ready');
		expect(played.run.played.line).toBeUndefined();
		expect(played.run.played.world.robot.position).toEqual({ x: 0, y: 0 });
		expect(played.run.played.motion).toBeUndefined();
		expect(played.page.asked()).toBe(false);
	});
});

describe('the console', () => {
	it('lists what the example prints, in order, an empty line included', () => {
		using played = exampleOf(PRINTS);
		played.run.play();
		drawToEnd(played);
		expect(played.run.printed).toEqual(['Steps: 2', '']);
	});

	it('is emptied by ■, and by ▶ that plays it again', () => {
		using played = exampleOf(PRINTS);
		played.run.play();
		drawToEnd(played);
		played.run.play();
		expect(played.run.printed).toEqual([]);
		drawToEnd(played);
		played.run.stop();
		expect(played.run.printed).toEqual([]);
	});
});

describe('the error it stops on', () => {
	it('is known before it plays, for the room of its console, and none for an example that ends', () => {
		using bumps = exampleOf(BUMPS);
		using moves = exampleOf(TWO_MOVES);
		expect(bumps.run.toFail?.kind.code).toBe('bump');
		expect(bumps.run.toFail?.span.line).toBe(2);
		expect(bumps.run.toPrint).toEqual([]);
		expect(moves.run.toFail).toBeUndefined();
	});

	it('is told once it has stopped on it, and forgotten by ▶ and by ■', () => {
		using played = exampleOf(BUMPS);
		played.run.play();
		expect(played.run.failure).toBeUndefined();
		drawToEnd(played);
		expect(played.run.failure?.kind.code).toBe('bump');
		expect(played.run.failure?.span.line).toBe(2);
		played.run.play();
		expect(played.run.failure).toBeUndefined();
		drawToEnd(played);
		played.run.stop();
		expect(played.run.failure).toBeUndefined();
	});
});

describe('the sounds', () => {
	it('wake at ▶, and play the blip of each move, as on a level', () => {
		const sounds = soundsOf();
		using played = exampleOf(TWO_MOVES, { sounds });
		played.run.play();
		drawToEnd(played);
		expect(sounds.heard).toEqual(['stop', 'wake', 'move', 'move']);
	});

	it('stop at ■', () => {
		const sounds = soundsOf();
		using played = exampleOf(TWO_MOVES, { sounds });
		played.run.play();
		drawFor(played, FRAME);
		played.run.stop();
		expect(sounds.heard.at(-1)).toBe('stop');
	});

	it('play the bump of an example that fails', () => {
		const sounds = soundsOf();
		using played = exampleOf(BUMPS, { sounds });
		played.run.play();
		drawToEnd(played);
		expect(sounds.heard).toEqual(['stop', 'wake', 'move', 'bump']);
	});
});

describe('one example at a time', () => {
	it('puts the one that plays back at its start when another plays', () => {
		using first = exampleOf(TWO_MOVES);
		using second = exampleOf(TWO_MOVES);
		first.run.play();
		drawFor(first, 900);
		expect(first.run.played.world.robot.position).toEqual({ x: 1, y: 0 });
		second.run.play();
		expect(first.run.state).toBe('ready');
		expect(first.run.played.world.robot.position).toEqual({ x: 0, y: 0 });
		expect(first.page.asked()).toBe(false);
		expect(second.run.state).toBe('playing');
	});

	it('leaves one that has ended on its last step', () => {
		using first = exampleOf(TWO_MOVES);
		using second = exampleOf(TWO_MOVES);
		first.run.play();
		drawToEnd(first);
		second.run.play();
		expect(first.run.state).toBe('ended');
		expect(first.run.played.world.robot.position).toEqual({ x: 2, y: 0 });
	});

	it('never stops the sounds of the one that plays when another is freed', () => {
		const sounds = soundsOf();
		using playing = exampleOf(TWO_MOVES, { sounds });
		const idle = exampleOf(TWO_MOVES, { sounds });
		playing.run.play();
		idle.run.free();
		expect(sounds.heard).toEqual(['stop', 'wake']);
	});

	it('stops the sounds of the one that plays as it is freed', () => {
		const sounds = soundsOf();
		const playing = exampleOf(TWO_MOVES, { sounds });
		playing.run.play();
		playing.run.free();
		expect(sounds.heard).toEqual(['stop', 'wake', 'stop']);
	});
});
