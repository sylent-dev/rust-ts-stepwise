// The program of a level screen (see Running a program in specs.md): the code of the editor,
// checked, then played on the map shown, with its sounds (see Sounds in specs.md). The commands
// **Run**, **Step** and **Reset** ask it (level-commands.ts), and the screen reads on it what its
// map draws, whether its code can be changed, and what its console shows.

import { ConsoleLog, type LogView } from '#lib/console/console-log.svelte.ts';
import { check, type Outcome, type ProgramError } from '#lib/core/core.ts';
import type { CodeChange } from '#lib/editor/edits.ts';
import type { Scene } from '#lib/map/scene.ts';
import {
	NOTHING_DONE,
	Playback,
	type PlaybackOptions,
	type PlaybackStatus,
	type RunTally
} from '#lib/run/playback.svelte.ts';
import {
	actionSound,
	REFUSED_SOUND,
	stopSound,
	type Cue,
	type RunSounds
} from '#lib/sounds/run-sounds.ts';
import type { Playground } from './playground.ts';

/**
 * What the command **Run** does now, by where the program stands, and the name it takes for it:
 * one command, one button and one shortcut.
 */
export type RunAction = 'run' | 'pause' | 'resume';

/**
 * What a screen reads of its program as it is played: what the map draws, the line of the next
 * step, the steps run, whether a breakpoint paused it, and what the variables panel shows. It
 * only reads: what starts and stops the program asks the `Program`, which checks the code first.
 */
export type PlayedProgram = Scene &
	Readonly<Pick<Playback, 'line' | 'steps' | 'atBreakpoint' | 'calls'>>;

/** The program of a screen, as its commands ask it. */
export interface ProgramControls {
	/** What **Run** does now. It follows the program. */
	readonly action: RunAction;
	/** Whether **Step** has something to do: not while the program runs. It follows the program. */
	readonly canStep: boolean;
	/** **Run**, **Pause** or **Resume**, as `action` says. */
	runOrPause(): void;
	/** **Step**. */
	step(): void;
	/** **Reset**. */
	reset(): void;
}

/** What starts a program from its beginning. */
export type Starter = 'run' | 'step';

/**
 * How a program ended: as its run stopped; refused by the checks, with their errors, nothing
 * having run; stopped by the learner before its end; or broken by an error of the application
 * (`onBroken`), never one of the program.
 */
export type Ending =
	| Outcome
	| { type: 'refused'; errors: readonly ProgramError[] }
	| { type: 'stopped' }
	| { type: 'broken' };

/** A program that has ended, whatever ended it: what started it, when, how it ended, what it did. */
export interface EndedProgram extends RunTally {
	readonly by: Starter;
	readonly startedAt: Date;
	readonly ending: Ending;
}

/** How a screen makes its program: as a `Playback`, and the sounds it plays. */
export interface ProgramOptions extends Omit<
	PlaybackOptions,
	'onPrinted' | 'onStopped' | 'onInterrupted' | 'onAction'
> {
	/** Where its sounds play; none by default. */
	sounds?: RunSounds;
	/**
	 * Told once the checks have taken the code, as **Run** or **Step** starts the program on it,
	 * before its first step: the screen puts its breakpoints on lines where a step starts, and
	 * shows the console.
	 */
	onStart?: () => void;
	/**
	 * Told when the console lists the errors of the code: a **Run** or a **Step** that the checks
	 * refuse, or the number of errors of the status bar clicked. The screen shows the console.
	 */
	onListed?: () => void;
	/**
	 * Told once the program has stopped and its last action has ended, with how it stopped and
	 * the code it ran: the screen of a level keeps a map passed, and says in the console how the
	 * goals went.
	 */
	onStopped?: (outcome: Outcome, code: string) => void;
	/**
	 * Told as **Run** starts the program from its beginning, before the checks, whatever comes of
	 * it: a try of the learner (see Goal in specs.md). **Step** starts none, and **Resume** goes on
	 * with the same.
	 */
	onTry?: () => void;
	/**
	 * Told at the end of a try, with whether it passed its map: once the checks have refused its
	 * code, or once its program has stopped, after `onStopped`. A try that **Reset** puts back
	 * before its end has none.
	 */
	onTryEnded?: (passed: boolean) => void;
	/**
	 * Told each program that **Run** or **Step** started, once, as it ends, before `onStopped` and
	 * `onTryEnded`: refused by the checks, stopped, or put back before its end by **Reset**, by
	 * another map or by the screen that leaves. An error that has stopped it is how it ended, even
	 * put back while the robot still shows it: the learner has seen it. An error of the application
	 * tells it before `onBroken`. It may be told in the cleanup of an effect (`free`): what hears
	 * it reads no signal.
	 */
	onEnded?: (program: EndedProgram) => void;
	/**
	 * Where its console log is written. The screen gives the one of its level, which the programs
	 * of its maps share, so that showing another map keeps what the console says; a log of its own
	 * by default.
	 */
	log?: ConsoleLog;
}

export class Program implements ProgramControls {
	/** The program as it is played, for the screen to read. It follows the program. */
	readonly played: PlayedProgram;
	/**
	 * What its console shows: the log of its last **Run**, which the program writes as it runs,
	 * and the errors that kept it from starting. It follows the program.
	 */
	readonly log: LogView;
	readonly #log: ConsoleLog;
	readonly #playback: Playback;
	readonly #text: () => string | undefined;
	readonly #sounds: RunSounds | undefined;
	readonly #onStart: (() => void) | undefined;
	readonly #onListed: (() => void) | undefined;
	/** The code as it was last checked, which a run starts on. */
	#checked = '';
	readonly #onStopped: ((outcome: Outcome, code: string) => void) | undefined;
	readonly #onTry: (() => void) | undefined;
	readonly #onTryEnded: ((passed: boolean) => void) | undefined;
	readonly #onEnded: ((program: EndedProgram) => void) | undefined;
	/**
	 * What started the program under way, and when, until its end is told; nothing otherwise. One
	 * that **Run** started is a try. A plain field, never a signal: `free` reads it.
	 */
	#underWay: Pick<EndedProgram, 'by' | 'startedAt'> | undefined;

	/**
	 * The program of the map of `playground`, at rest. `text` gives the code of the editor as it
	 * is now, read when the program starts; nothing while the screen has no editor. What it
	 * prints and the error that stops it go to its log.
	 */
	constructor(
		playground: Playground,
		text: () => string | undefined,
		{
			sounds,
			onStart,
			onListed,
			onStopped,
			onTry,
			onTryEnded,
			onEnded,
			onBroken,
			log,
			...options
		}: ProgramOptions = {}
	) {
		this.#text = text;
		this.#sounds = sounds;
		this.#onStart = onStart;
		this.#onListed = onListed;
		this.#onStopped = onStopped;
		this.#onTry = onTry;
		this.#onTryEnded = onTryEnded;
		this.#onEnded = onEnded;
		this.#log = log ?? new ConsoleLog();
		this.log = this.#log;
		this.#playback = new Playback(
			{ world: playground.world, start: () => playground.start(this.#checked) },
			{
				...options,
				onPrinted: (line) => {
					this.#log.print(line);
				},
				onStopped: (outcome, done) => {
					const trying = this.#underWay?.by === 'run';
					if (outcome.type === 'failed') this.#log.fail(outcome.error);
					this.#play(stopSound(outcome));
					this.#end(outcome, done);
					this.#onStopped?.(outcome, this.#checked);
					if (trying) this.#onTryEnded?.(outcome.type === 'passed');
				},
				onInterrupted: (done, outcome) => {
					this.#end(outcome?.type === 'failed' ? outcome : { type: 'stopped' }, done);
				},
				onBroken: (error, done) => {
					this.#end({ type: 'broken' }, done);
					onBroken?.(error, done);
				},
				onAction: (action, time, rate) => {
					this.#play(actionSound(action, time, rate));
				}
			}
		);
		this.played = this.#playback;
	}

	/** Where the program stands. */
	get status(): PlaybackStatus {
		return this.#playback.status;
	}

	/**
	 * Whether the code can't be changed: its program runs or is paused, on the text that
	 * started. Once the program has stopped, at its end or on an error, the code is free again.
	 */
	get locked(): boolean {
		return this.status === 'running' || this.status === 'paused';
	}

	get action(): RunAction {
		switch (this.status) {
			case 'running':
				return 'pause';
			case 'paused':
				return 'resume';
			case 'ready':
			case 'ended':
			case 'failed':
				return 'run';
		}
	}

	get canStep(): boolean {
		return this.status !== 'running';
	}

	runOrPause(): void {
		switch (this.action) {
			case 'pause':
				this.#playback.pause();
				break;
			case 'resume':
				this.#sounds?.wake();
				this.#playback.play();
				break;
			case 'run':
				if (this.#check('run')) {
					this.#log.start();
					this.#playback.play();
				}
				break;
		}
	}

	step(): void {
		// A program that waits runs its next step; one that hasn't started, or has stopped, is
		// checked as for **Run**, then only starts.
		if (this.status === 'paused') {
			this.#sounds?.wake();
			this.#playback.step();
		} else if (this.canStep && this.#check('step')) {
			this.#log.start();
			this.#playback.step();
		}
	}

	/**
	 * **Reset**: the map goes back to its start, and the console keeps the log of the last run.
	 * What the run played stops.
	 */
	reset(): void {
		this.#playback.reset();
		this.#sounds?.stop();
	}

	/**
	 * Lists in the console the errors of the code as it is now, as **Run** would, without running:
	 * the number of errors of the status bar asks it. Nothing changes when the code has none, nor
	 * while the program runs or is paused, on a code that had none.
	 */
	listErrors(): void {
		const text = this.#text();
		if (text === undefined || this.locked) return;
		const errors = check(text);
		if (errors.length > 0) this.#list(errors);
	}

	/** Follows a change of the code: the errors that the console lists stay at their places. */
	follow(change: CodeChange): void {
		this.#log.follow(change);
	}

	/**
	 * Puts the program back as its level starts, once **Restore starting code…** has replaced the
	 * code: it ends as by **Reset**, and the console forgets what it said of the code that is gone.
	 */
	restore(): void {
		this.reset();
		this.#log.clear();
	}

	/** Pauses the program, if it runs, as **Pause** does. */
	pause(): void {
		this.#playback.pause();
	}

	/**
	 * Shows in the variables panel the call of index `index` among the calls in progress, which
	 * the learner chose, while it is in progress.
	 */
	showCall(index: number): void {
		this.#playback.showCall(index);
	}

	/**
	 * Frees the program, once the screen is done with it: nothing may be called afterwards. It
	 * reads no signal, since the cleanup of an effect calls it (see `kept` in
	 * core/core-ready.svelte.ts).
	 */
	free(): void {
		this.#playback.free();
		this.#sounds?.stop();
	}

	/**
	 * Checks the code as it is now, before the program starts on it. With an error nothing
	 * starts, and the map goes back to its start all the same: what it showed was the end of
	 * another program. The editor underlines the errors, the console lists them, and the soft
	 * slide says it, so that each press that asks for a run has an answer. What the run before
	 * played stops. A code taken is told to the screen (`onStart`). `by` says what asks for them:
	 * **Run** starts a try, which a code refused ends at once; **Step** starts none.
	 */
	#check(by: Starter): boolean {
		const text = this.#text();
		if (text === undefined) return false;
		const trying = by === 'run';
		this.#underWay = { by, startedAt: new Date() };
		if (trying) this.#onTry?.();
		this.#sounds?.stop();
		this.#sounds?.wake();
		const errors = check(text);
		if (errors.length > 0) {
			this.#playback.reset();
			this.#list(errors);
			this.#play(REFUSED_SOUND);
			this.#end({ type: 'refused', errors }, NOTHING_DONE);
			if (trying) this.#onTryEnded?.(false);
			return false;
		}
		this.#checked = text;
		this.#onStart?.();
		return true;
	}

	/**
	 * Tells that the program under way has ended, once. It is forgotten only then: Firefox may cut
	 * the code short here as its tab closes, and the next **Reset** then tells it again (see
	 * `leavePage` in level-screen.svelte).
	 */
	#end(ending: Ending, { steps, cells }: RunTally): void {
		if (!this.#underWay) return;
		this.#onEnded?.({ ...this.#underWay, ending, steps, cells });
		this.#underWay = undefined;
	}

	/** Lists the errors of the code in the console, and tells the screen. */
	#list(errors: readonly ProgramError[]): void {
		this.#log.list(errors);
		this.#onListed?.();
	}

	/** Plays a sound of the program, if it has one. */
	#play(cue: Cue | undefined): void {
		if (cue) this.#sounds?.play(cue);
	}
}
