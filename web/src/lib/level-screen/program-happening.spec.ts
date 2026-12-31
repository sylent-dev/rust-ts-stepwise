// What the journal keeps of each end of a program, the programs run through the module the page
// loads, so that their errors are those of the core.

import { afterAll, describe, expect, it } from 'vitest';
import { Level, Sandbox } from '#lib/core/core.ts';
import { corridor, levelOf, loadTestCore, sandboxOf } from '#lib/core/test-support.ts';
import type { ProgramHappening } from '#lib/journal/journal.ts';
import { pageOf } from '#lib/run/test-support.ts';
import { levelPlayground, sandboxPlayground, type Playground } from './playground.ts';
import { programHappening } from './program-happening.ts';
import { Program } from './program.ts';

loadTestCore();

const sandbox = new Sandbox(sandboxOf(corridor('....')));
/** A corridor of four cells, whose goal is its last cell. */
const level = new Level(levelOf(corridor('....', '\n[maps.goals]\nrobot_at = [3, 0]\n')));
afterAll(() => {
	sandbox.free();
	level.free();
});

/** The map of the level. */
function corridorLevel(): Playground {
	const ground = levelPlayground('corridor', level, 0);
	if (!ground) throw new Error('the corridor has a map');
	return ground;
}

/** What the journal keeps of `code`, run on `ground` to its end, but when it started. */
function kept(code: string, ground = corridorLevel()): Omit<ProgramHappening, 'startedAt'> {
	const page = pageOf();
	const told: ProgramHappening[] = [];
	const program = new Program(ground, () => code, {
		frames: page.frames,
		onEnded: (ended) => told.push(programHappening(ground, ended))
	});
	program.runOrPause();
	for (let time = 0; page.draw(time); time += 100);
	program.free();
	const [happening, ...others] = told;
	if (!happening || others.length > 0) throw new Error('a program ends once');
	const { startedAt, ...rest } = happening;
	expect(startedAt).toBeInstanceOf(Date);
	return rest;
}

/** What every program of the level has in common. */
const ON_THE_LEVEL = { type: 'program', level: 'corridor', map: 1, by: 'run' };

describe('what the journal keeps of a program', () => {
	it('says that it passed its map, with its steps and the cells travelled', () => {
		expect(kept('forward()\nforward()\nforward()\n')).toEqual({
			...ON_THE_LEVEL,
			end: 'passed',
			errors: [],
			steps: 3,
			cells: 3
		});
	});

	it('says that its goal is not met', () => {
		expect(kept('turn_left()\nturn_right()\nforward()\n')).toEqual({
			...ON_THE_LEVEL,
			end: 'goal-not-met',
			errors: [],
			steps: 3,
			cells: 1
		});
	});

	it('gives the error that stopped it, the wall counted among the steps, not among the cells', () => {
		expect(kept('forward()\nturn_left()\nforward()\n')).toEqual({
			...ON_THE_LEVEL,
			end: 'error',
			errors: ['bump'],
			steps: 3,
			cells: 1
		});
	});

	it('gives each error of a program refused once, in its order, never a name of the learner', () => {
		const refused = kept('print(camille)\nfoward()\nprint(camile)\n');
		expect(refused).toEqual({
			...ON_THE_LEVEL,
			end: 'refused',
			errors: ['unknown-name', 'unknown-function'],
			steps: 0,
			cells: 0
		});
		expect(JSON.stringify(refused)).not.toMatch(/camil|foward/);
	});

	it('says that the application broke it, without an error of the program', () => {
		const startedAt = new Date('2027-01-21T13:05:38.905Z');
		const broken = {
			by: 'step',
			startedAt,
			ending: { type: 'broken' },
			steps: 4,
			cells: 2
		} as const;
		expect(programHappening({ name: 'corridor', mapNumber: 1 }, broken)).toEqual({
			...ON_THE_LEVEL,
			by: 'step',
			startedAt,
			end: 'broken',
			errors: [],
			steps: 4,
			cells: 2
		});
	});

	it('says that a program of the sandbox ended, without a number of map', () => {
		const ended = kept('forward()\n', sandboxPlayground(sandbox));
		expect(JSON.parse(JSON.stringify(ended))).toEqual({
			type: 'program',
			level: 'sandbox',
			by: 'run',
			end: 'ended',
			errors: [],
			steps: 1,
			cells: 1
		});
	});
});
