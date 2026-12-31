// The program of a level screen, on the sandbox of a corridor, through the module the page
// loads. The pace of its frames is tested with `Playback`: here, only what starts and what stops,
// read as the screen reads it.

import { afterAll, describe, expect, it, vi } from 'vitest';
import { ConsoleLog } from '#lib/console/console-log.svelte.ts';
import { Level, Sandbox } from '#lib/core/core.ts';
import { corridor, levelOf, loadTestCore, sandboxOf } from '#lib/core/test-support.ts';
import { pageOf, type TestPage } from '#lib/run/test-support.ts';
import { levelPlayground, sandboxPlayground, type Playground } from './playground.ts';
import { Program, type ProgramOptions } from './program.ts';

loadTestCore();

/** A corridor of four cells, the robot on the first one, facing east. */
const sandbox = new Sandbox(sandboxOf(corridor('....')));

/** The same corridor as a level, whose goal is its last cell. */
const level = new Level(levelOf(corridor('....', '\n[maps.goals]\nrobot_at = [3, 0]\n')));
afterAll(() => {
	sandbox.free();
	level.free();
});

/** The page whose frames the program of the test asks for. */
let page: TestPage;

/** The program of an editor that holds `code.text`, which a test changes as a learner would. */
function programOf(
	code: { text: string | undefined },
	options: ProgramOptions = {},
	ground: Playground = sandboxPlayground(sandbox)
): Program {
	page = pageOf();
	return new Program(ground, () => code.text, {
		frames: page.frames,
		...options
	});
}

/** Draws the frames that the program asks for until nothing moves, one every 100 ms. */
function finish(): void {
	for (let time = 0; page.draw(time); time += 100);
}

describe('the program of a screen', () => {
	it('runs the code of the editor, then pauses and resumes it, the command named for each', () => {
		const program = programOf({ text: 'forward()\nforward()\n' });
		expect({ status: program.status, action: program.action }).toEqual({
			status: 'ready',
			action: 'run'
		});
		program.runOrPause();
		page.draw(0);
		expect({
			status: program.status,
			action: program.action,
			steps: program.played.steps
		}).toEqual({ status: 'running', action: 'pause', steps: 1 });
		program.runOrPause();
		expect({ status: program.status, action: program.action }).toEqual({
			status: 'paused',
			action: 'resume'
		});
		program.runOrPause();
		expect(program.status).toBe('running');
		finish();
		expect({
			status: program.status,
			action: program.action,
			steps: program.played.steps
		}).toEqual({ status: 'ended', action: 'run', steps: 2 });
		program.free();
	});

	it('runs the code as it is when the program starts, from its start once it has stopped', () => {
		const code = { text: 'forward()\n' };
		const program = programOf(code);
		program.runOrPause();
		finish();
		expect(program.played.world.robot.position).toEqual({ x: 1, y: 0 });
		code.text = 'turn_left()\n';
		program.runOrPause();
		finish();
		expect(program.played.world.robot).toMatchObject({
			position: { x: 0, y: 0 },
			direction: 'north'
		});
		program.free();
	});

	it('starts nothing while the code has an error, and puts the map back', () => {
		const code = { text: 'forward()\n' };
		const program = programOf(code);
		program.runOrPause();
		finish();
		code.text = 'foward()\n';
		for (const command of ['runOrPause', 'step'] as const) {
			program[command]();
			expect(
				{ status: program.status, position: program.played.world.robot.position },
				command
			).toEqual({ status: 'ready', position: { x: 0, y: 0 } });
		}
		program.free();
	});

	it('tells an error that stops the program from its end', () => {
		const program = programOf({ text: 'pick_up()\n' });
		program.runOrPause();
		finish();
		expect({ status: program.status, action: program.action }).toEqual({
			status: 'failed',
			action: 'run'
		});
		program.free();
	});

	it('only starts on a Step at rest, then runs a step at each one', () => {
		const program = programOf({ text: 'forward()\nforward()\n' });
		program.step();
		expect({
			status: program.status,
			line: program.played.line,
			steps: program.played.steps
		}).toEqual({ status: 'paused', line: 1, steps: 0 });
		program.step();
		finish();
		expect({
			status: program.status,
			line: program.played.line,
			steps: program.played.steps
		}).toEqual({ status: 'paused', line: 2, steps: 1 });
		program.free();
	});

	it('tells the screen that the code is taken as Run or Step starts the program on it', () => {
		const code = { text: 'forward()\n' };
		let started = 0;
		page = pageOf();
		const program = new Program(sandboxPlayground(sandbox), () => code.text, {
			frames: page.frames,
			onStart: () => (started += 1)
		});
		program.runOrPause();
		expect(started).toBe(1);
		program.runOrPause();
		program.runOrPause();
		expect(started).toBe(1);
		program.reset();
		program.step();
		program.step();
		expect(started).toBe(2);
		program.reset();
		code.text = 'forward(\n';
		program.runOrPause();
		program.step();
		expect(started).toBe(2);
	});

	it('tells the screen that the console lists the errors of the code, and only then', () => {
		const code = { text: 'forward(\n' };
		let listed = 0;
		page = pageOf();
		const program = new Program(sandboxPlayground(sandbox), () => code.text, {
			frames: page.frames,
			onListed: () => (listed += 1)
		});
		program.runOrPause();
		program.step();
		program.listErrors();
		expect(listed).toBe(3);
		code.text = 'forward()\n';
		program.listErrors();
		program.runOrPause();
		finish();
		expect(listed).toBe(3);
		program.free();
	});

	it('can’t step while it runs', () => {
		const program = programOf({ text: 'forward()\nforward()\n' });
		expect(program.canStep).toBe(true);
		program.runOrPause();
		page.draw(0);
		expect(program.canStep).toBe(false);
		program.step();
		expect({ status: program.status, steps: program.played.steps }).toEqual({
			status: 'running',
			steps: 1
		});
		program.free();
	});

	it('locks the code while it runs or is paused, and frees it once it has stopped', () => {
		const program = programOf({ text: 'forward()\n' });
		expect(program.locked).toBe(false);
		program.step();
		expect(program.locked).toBe(true);
		program.runOrPause();
		expect(program.locked).toBe(true);
		finish();
		expect({ status: program.status, locked: program.locked }).toEqual({
			status: 'ended',
			locked: false
		});
		program.free();
	});

	it('ends the program and puts the map back on Reset', () => {
		const program = programOf({ text: 'forward()\nforward()\n' });
		program.runOrPause();
		page.draw(0);
		page.draw(300);
		program.reset();
		expect({
			status: program.status,
			locked: program.locked,
			position: program.played.world.robot.position
		}).toEqual({ status: 'ready', locked: false, position: { x: 0, y: 0 } });
		program.free();
	});

	it('pauses a program that runs, and leaves any other as it is', () => {
		const program = programOf({ text: 'forward()\nforward()\n' });
		program.pause();
		expect(program.status).toBe('ready');
		program.runOrPause();
		page.draw(0);
		program.pause();
		expect(program.status).toBe('paused');
		program.free();
	});

	it('tells the screen how it stopped, with the code that it ran, once', () => {
		const onStopped = vi.fn();
		const code = { text: 'forward()\n' };
		const program = programOf(code, { onStopped });
		program.runOrPause();
		expect(onStopped).not.toHaveBeenCalled();
		finish();
		code.text = 'turn_left()\n';
		finish();
		expect(onStopped.mock.calls).toEqual([[{ type: 'ended' }, 'forward()\n']]);
		program.free();
	});

	it('does nothing while the screen has no editor', () => {
		const program = programOf({ text: undefined });
		program.runOrPause();
		program.step();
		expect(program.status).toBe('ready');
		program.free();
	});
});

describe('the tries of the program of a level', () => {
	/** The playground of the level of the corridor, which a try passes or fails. */
	function corridorLevel(): Playground {
		const ground = levelPlayground('corridor', level, 0);
		if (!ground) throw new Error('the corridor has a map');
		return ground;
	}

	/** The program of that level, with what it tells of its tries, in their order. */
	function tried(code: { text: string }) {
		const told: string[] = [];
		const program = programOf(
			code,
			{
				onTry: () => told.push('try'),
				onStopped: (outcome) => told.push(outcome.type),
				onTryEnded: (passed) => told.push(passed ? 'passed' : 'failed')
			},
			corridorLevel()
		);
		return { program, told };
	}

	it('counts a try at each Run from the beginning, a code refused included, but not Pause, Resume nor Step', () => {
		const code = { text: 'forward()\nforward()\nforward()\n' };
		const { program, told } = tried(code);
		program.runOrPause();
		page.draw(0);
		program.runOrPause();
		program.step();
		program.runOrPause();
		finish();
		code.text = 'forward(\n';
		program.runOrPause();
		code.text = 'forward()\n';
		program.reset();
		program.step();
		program.step();
		finish();
		expect(told).toEqual(['try', 'passed', 'passed', 'try', 'failed', 'goals-not-met']);
		program.free();
	});

	it('ends a try with whether it passed its map, once the screen knows how it stopped', () => {
		const code = { text: 'forward()\n' };
		const { program, told } = tried(code);
		program.runOrPause();
		finish();
		code.text = 'turn_left()\nforward()\n';
		program.runOrPause();
		finish();
		code.text = 'forward()\nforward()\nforward()\n';
		program.runOrPause();
		finish();
		expect(told).toEqual([
			'try',
			'goals-not-met',
			'failed',
			'try',
			'failed',
			'failed',
			'try',
			'passed',
			'passed'
		]);
		program.free();
	});

	it('ends the try that Run started once Step has played it to its end', () => {
		const { program, told } = tried({ text: 'forward()\n' });
		program.runOrPause();
		program.runOrPause();
		expect(program.status).toBe('paused');
		for (let steps = 0; steps < 5 && program.status === 'paused'; steps += 1) {
			program.step();
			finish();
		}
		expect(told).toEqual(['try', 'goals-not-met', 'failed']);
		program.free();
	});

	it('ends no try for a program that Step started, even once Resume has played it to its end', () => {
		const { program, told } = tried({ text: 'forward()\n' });
		program.step();
		program.runOrPause();
		finish();
		expect(told).toEqual(['goals-not-met']);
		program.free();
	});

	it('ends no try that Reset put back before its end, and ends the next one', () => {
		const { program, told } = tried({ text: 'forward()\n' });
		program.runOrPause();
		page.draw(0);
		program.reset();
		finish();
		program.runOrPause();
		finish();
		expect(told).toEqual(['try', 'try', 'goals-not-met', 'failed']);
		program.free();
	});
});

describe('the end of a program told to the screen', () => {
	/** A program of the sandbox, and each end that it tells: what started it, how, what it did. */
	function endsOf(code: { text: string }) {
		const ends: string[] = [];
		const program = programOf(code, {
			onEnded: ({ by, ending, steps, cells }) => {
				const how = ending.type === 'failed' ? ending.error.kind.code : ending.type;
				ends.push(`${by} · ${how} · ${String(steps)} steps · ${String(cells)} cells`);
			}
		});
		return { program, ends };
	}

	it('comes once for each program, whatever started it, a code refused included', () => {
		const code = { text: 'forward()\nforward()\n' };
		const { program, ends } = endsOf(code);
		program.runOrPause();
		page.draw(0);
		// Pause and Resume end nothing.
		program.runOrPause();
		program.runOrPause();
		finish();
		program.step();
		program.runOrPause();
		finish();
		code.text = 'foward()\n';
		program.runOrPause();
		program.step();
		program.reset();
		program.free();
		expect(ends).toEqual([
			'run · ended · 2 steps · 2 cells',
			'step · ended · 2 steps · 2 cells',
			'run · refused · 0 steps · 0 cells',
			'step · refused · 0 steps · 0 cells'
		]);
	});

	it('comes as Reset stops the program, with what it had done, paused before its first step too', () => {
		const { program, ends } = endsOf({ text: 'forward()\nturn_left()\nforward()\n' });
		program.step();
		program.reset();
		program.runOrPause();
		page.draw(0);
		program.reset();
		// At rest, there is no program to end.
		program.reset();
		program.free();
		expect(ends).toEqual([
			'step · stopped · 0 steps · 0 cells',
			'run · stopped · 1 steps · 1 cells'
		]);
	});

	it('comes as the screen frees a program that runs, once', () => {
		const { program, ends } = endsOf({ text: 'forward()\nforward()\n' });
		program.runOrPause();
		page.draw(0);
		program.free();
		program.free();
		expect(ends).toEqual(['run · stopped · 1 steps · 1 cells']);
	});

	it('gives the error of a robot that Reset cuts short as it bumps, and stopped for another end', () => {
		const code = { text: 'turn_left()\nforward()\n' };
		const { program, ends } = endsOf(code);
		program.step();
		program.step();
		program.step();
		// The bump plays: the console hasn't said it yet.
		expect(program.status).toBe('paused');
		program.reset();
		expect(program.log.errors).toEqual([]);
		code.text = 'forward()\n';
		program.step();
		program.step();
		program.reset();
		program.free();
		expect(ends).toEqual(['step · bump · 2 steps · 0 cells', 'step · stopped · 1 steps · 1 cells']);
	});

	it('says that an error of the application broke the program, once, before the screen says it', () => {
		const told: string[] = [];
		const ground = sandboxPlayground(sandbox);
		// The run throws at its first step, as an error of the bridge would.
		const start = (text: string) =>
			Object.assign(ground.start(text), {
				step: () => {
					throw new Error('broken');
				}
			});
		const program = programOf(
			{ text: 'forward()\n' },
			{
				onEnded: ({ by, ending, steps }) =>
					told.push(`${by} · ${ending.type} · ${String(steps)} steps`),
				onTryEnded: () => told.push('try ended'),
				onBroken: () => told.push('said')
			},
			{ ...ground, start }
		);
		program.runOrPause();
		expect(() => page.draw(0)).toThrow('broken');
		program.reset();
		program.free();
		expect(told).toEqual(['run · broken · 0 steps', 'said']);
	});

	it('comes again on the next Reset when it was cut short, and only then', () => {
		let cut = true;
		const ends: string[] = [];
		const program = programOf(
			{ text: 'forward()\nforward()\n' },
			{
				onEnded: ({ ending }) => {
					// A browser that closes the tab may stop the code there.
					if (cut) throw new Error('cut short');
					ends.push(ending.type);
				}
			}
		);
		program.runOrPause();
		page.draw(0);
		expect(() => {
			program.reset();
		}).toThrow('cut short');
		cut = false;
		program.reset();
		program.reset();
		program.free();
		expect(ends).toEqual(['stopped']);
	});

	it('comes before what the screen makes of it, with the time of the Run that started it', () => {
		vi.useFakeTimers({ now: new Date('2027-01-21T13:05:38.905Z') });
		try {
			const told: string[] = [];
			const program = programOf(
				{ text: 'forward()\n' },
				{
					onEnded: ({ startedAt }) => told.push(startedAt.toISOString()),
					onStopped: () => told.push('stopped'),
					onTryEnded: () => told.push('try ended')
				}
			);
			program.runOrPause();
			vi.setSystemTime(new Date('2027-01-21T13:05:42.310Z'));
			finish();
			expect(told).toEqual(['2027-01-21T13:05:38.905Z', 'stopped', 'try ended']);
			program.free();
		} finally {
			vi.useRealTimers();
		}
	});
});

describe('the console of the program of a screen', () => {
	/** What the console holds, its errors by their code and their line. */
	function shown(program: Program) {
		const { kind, lines, errors } = program.log;
		return {
			kind,
			lines,
			errors: errors.map(({ error, line }) => `${error.kind.code} · ${String(line)}`)
		};
	}

	it('holds nothing before any Run', () => {
		const program = programOf({ text: 'print(1)\n' });
		expect(shown(program)).toEqual({ kind: 'empty', lines: [], errors: [] });
		program.free();
	});

	it('writes the lines that the program prints, then the error that stops it', () => {
		const program = programOf({ text: 'print("Sides:", 1)\nprint()\npick_up()\n' });
		program.runOrPause();
		finish();
		expect(shown(program)).toEqual({
			kind: 'ran',
			lines: ['Sides: 1', ''],
			errors: ['no-item-here · 3']
		});
		program.free();
	});

	it('lists the errors that kept the program from starting, in place of the last run', () => {
		const code = { text: 'print(1)\n' };
		const program = programOf(code);
		program.runOrPause();
		finish();
		code.text = 'print(sidse)\nfoward()\n';
		program.runOrPause();
		expect(shown(program)).toEqual({
			kind: 'checked',
			lines: [],
			errors: ['unknown-name · 1', 'unknown-function · 2']
		});
		program.free();
	});

	it('is cleared by Run, and by Step from stopped, which start the program', () => {
		const code = { text: 'foward()\n' };
		const program = programOf(code);
		program.runOrPause();
		code.text = 'print(1)\nprint(2)\n';
		program.step();
		expect(shown(program)).toEqual({ kind: 'ran', lines: [], errors: [] });
		program.step();
		finish();
		expect(shown(program).lines).toEqual(['1']);
		program.free();
	});

	it('writes in the log that the screen gives, which another program goes on with', () => {
		const log = new ConsoleLog();
		const first = programOf({ text: 'print(1)\n' }, { log });
		first.runOrPause();
		finish();
		first.free();
		const second = programOf({ text: 'print(2)\n' }, { log });
		expect(shown(second)).toEqual({ kind: 'ran', lines: ['1'], errors: [] });
		second.runOrPause();
		finish();
		expect(log.lines).toEqual(['2']);
		second.free();
	});

	it('keeps the log of the last run on Reset, and on Resume', () => {
		const program = programOf({ text: 'print(1)\nprint(2)\nprint(3)\n' });
		program.step();
		program.step();
		finish();
		program.runOrPause();
		finish();
		expect(shown(program).lines).toEqual(['1', '2', '3']);
		program.reset();
		expect(shown(program)).toEqual({ kind: 'ran', lines: ['1', '2', '3'], errors: [] });
		program.free();
	});

	it('lists the errors of the code as it is now when asked, without running', () => {
		const code = { text: 'print(1)\n' };
		const program = programOf(code);
		program.runOrPause();
		finish();
		code.text = 'print(1)\nfoward()\n';
		program.listErrors();
		expect(shown(program)).toEqual({
			kind: 'checked',
			lines: [],
			errors: ['unknown-function · 2']
		});
		expect(program.status).toBe('ended');
		program.free();
	});

	it('lists nothing when asked for a code without error, nor while the program runs', () => {
		const code = { text: 'print(1)\nforward()\n' };
		const program = programOf(code);
		program.listErrors();
		expect(shown(program).kind).toBe('empty');
		program.runOrPause();
		code.text = 'foward()\n';
		program.listErrors();
		expect(shown(program).kind).toBe('ran');
		program.free();
	});

	it('keeps its errors at their places as the code changes', () => {
		const code = { text: 'print(1)\nfoward()\n' };
		const program = programOf(code);
		program.runOrPause();
		program.follow({ map: (at) => at + 12, lineAt: () => 3 });
		expect(program.log.errors.map(({ at, line }) => ({ at, line }))).toEqual([{ at: 21, line: 3 }]);
		program.free();
	});

	it('forgets everything once the starting code is restored, and puts the map back', () => {
		const program = programOf({ text: 'print(1)\nforward()\npick_up()\n' });
		program.runOrPause();
		finish();
		program.restore();
		expect({
			...shown(program),
			status: program.status,
			position: program.played.world.robot.position
		}).toEqual({
			kind: 'empty',
			lines: [],
			errors: [],
			status: 'ready',
			position: { x: 0, y: 0 }
		});
		program.free();
	});
});

describe('the sounds of the program of a screen', () => {
	/** A program of an editor that holds `text`, and what it asks of its sounds, in order. */
	function soundsOf(text: string) {
		const heard: string[] = [];
		page = pageOf();
		const program = new Program(sandboxPlayground(sandbox), () => text, {
			frames: page.frames,
			sounds: {
				wake: () => heard.push('wake'),
				play: ({ sound, delay }) => heard.push(`${sound} ${String(delay)}`),
				stop: () => heard.push('stop')
			}
		});
		return { program, heard };
	}

	it('stops what played before and wakes the sounds as Run starts the program', () => {
		const { program, heard } = soundsOf('forward()\n');
		program.runOrPause();
		finish();
		expect(heard).toEqual(['stop', 'wake', 'move 0']);
		program.free();
	});

	it('plays the soft slide when the checks refuse a Run or a Step', () => {
		const { program, heard } = soundsOf('forwrd()\n');
		program.runOrPause();
		program.step();
		expect(heard).toEqual(['stop', 'wake', 'failure 0', 'stop', 'wake', 'failure 0']);
		program.free();
	});

	it('plays the spring of a bump as the robot touches its wall, and nothing more', () => {
		const { program, heard } = soundsOf('repeat 4:\n    forward()\n');
		program.runOrPause();
		finish();
		expect(heard).toEqual(['stop', 'wake', 'move 0', 'move 0', 'move 0', 'bump 135']);
		program.free();
	});

	it('plays the soft slide as the line of an error that the map doesn’t show is marked', () => {
		const { program, heard } = soundsOf('print(1 / 0)\n');
		program.runOrPause();
		finish();
		expect(heard).toEqual(['stop', 'wake', 'failure 0']);
		program.free();
	});

	it('wakes the sounds at each press that moves a paused program on: Resume, Step', () => {
		const { program, heard } = soundsOf('forward()\nforward()\n');
		// Step starts the program, Step runs its first line, Resume, Pause, Resume.
		program.step();
		program.step();
		program.runOrPause();
		program.runOrPause();
		program.runOrPause();
		expect(heard).toEqual(['stop', 'wake', 'wake', 'move 0', 'wake', 'wake']);
		program.free();
	});

	it('stops what plays on Reset, and once the screen is done with it', () => {
		const { program, heard } = soundsOf('forward()\n');
		program.runOrPause();
		page.draw(0);
		program.reset();
		program.free();
		expect(heard).toEqual(['stop', 'wake', 'move 0', 'stop', 'stop']);
	});
});
