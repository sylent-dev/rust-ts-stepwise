// A program played on the map (see Running a program and Animations in specs.md): its steps run
// at the pace of the speed chosen, the action of each one is animated on the map, and the line
// of the next step is highlighted once that action has ended, so that a line stays lit while the
// robot does what it says; then the robot shows how the run ended. It asks the page for its own
// animation frames, while something moves, and reads the speed at each of them.

import type { Outcome, Run, StepEvent, World } from '#lib/core/core.ts';
import {
	actionTime,
	isAnimated,
	isRunEnd,
	robotFailure,
	runEnd,
	type Action
} from '#lib/map/actions.ts';
import type { Motion } from '#lib/map/motion.ts';
import type { Scene } from '#lib/map/scene.ts';
import { isInstant, NORMAL_SPEED, paceFrame, runInstant, SPEEDS, START_CARRY } from './pace.ts';
import { ShownCalls, type CallsView } from './shown-calls.svelte.ts';

/** The time an **Instant** frame spends running steps, so that the page still draws. */
const INSTANT_BUDGET = 8;

/** The slowest speed, at which **Step** plays its action, whatever the speed chosen. */
const SLOWEST_SPEED = SPEEDS[0];

/**
 * Where the program stands. `ready`: nothing has started since the map was put back. `running`.
 * `paused`: between two steps, the first one included. Then, once its last action has ended,
 * `ended`: it ran to its end, without error, its goals met or not; or `failed`: an error stopped
 * it. The code can be changed in every state but `running` and `paused`.
 */
export type PlaybackStatus = 'ready' | 'running' | 'paused' | 'ended' | 'failed';

/** What a `Playback` plays: a map, and the program to run on it. */
export interface PlaybackSource {
	/** The world before any step: what the map shows at rest, the program valid or not. */
	readonly world: World;
	/**
	 * Starts a run of the program as it is now, paused before its first line. The screen checks
	 * the program before it asks for **Run** or **Step**: a program with errors throws.
	 */
	start(): Run;
}

/**
 * Asks the page for one animation frame, which calls `frame` with its time, in milliseconds;
 * returns what takes the request back.
 */
export type Frames = (frame: (time: number) => void) => () => void;

/** What a run has done so far. */
export interface RunTally {
	/** The steps run, the one that stopped the program on an error included. */
	readonly steps: number;
	/** The cells that the robot moved by. */
	readonly cells: number;
}

/** What a run has done before its first step, or a program that never ran. */
export const NOTHING_DONE: RunTally = { steps: 0, cells: 0 };

export interface PlaybackOptions {
	/**
	 * The speed, in steps per second, `Infinity` for **Instant**: read at each frame, so that it
	 * follows the setting while the program runs. The normal speed by default.
	 */
	rate?: () => number;
	/** The frames of the page: `requestAnimationFrame` by default. A test gives its own. */
	frames?: Frames;
	/**
	 * The lines that hold a breakpoint: the program pauses before it runs one of them, once, as
	 * the line starts, never when it is highlighted again after a call of that line has ended;
	 * at **Instant** too. Read as the program starts, then at each frame where the line of the
	 * next step is lit and nothing moves, so that a breakpoint set while the program runs, on
	 * the line lit too, is followed at once. None by default.
	 */
	breakpoints?: () => ReadonlySet<number>;
	/**
	 * Told each line that the program prints, a text that may be empty, as its step runs: in
	 * order, and at **Instant** too, where a frame runs thousands of steps.
	 */
	onPrinted?: (line: string) => void;
	/**
	 * Told once per run how the program stopped, at its end or on an error, as `outcome` takes it,
	 * with what it did: once its last action has ended, the end of the run playing afterwards.
	 */
	onStopped?: (outcome: Outcome, done: RunTally) => void;
	/**
	 * Told in place of `onStopped`, once per run too, that the program is put back or freed before
	 * its end, with what it had done; and how it had stopped, when the map still played its last
	 * action. `free` tells it in the cleanup of an effect: what hears it reads no signal.
	 */
	onInterrupted?: (done: RunTally, outcome: Outcome | undefined) => void;
	/**
	 * Told each action that the map shows, as it starts: the action of a step, the error of the
	 * robot that stopped the program, then the end of the run; with the time it takes there, 0
	 * when it shows at once, and the speed it is played at, the slowest one after a **Step**. At
	 * **Instant**, which draws no step, only the error of the robot and the end of the run are
	 * told. The sounds of a run follow it.
	 */
	onAction?: (action: Action, time: number, rate: number) => void;
	/**
	 * Told that a step threw, at a frame or at a **Step**, with what it threw and what the run had
	 * done. A step never throws: the errors of a program are its outcome, so this is an error of
	 * the bridge, or of what reads a step here, which the screen can only say. The program no
	 * longer runs by then, `onInterrupted` tells nothing of it, and the error goes on to who asked
	 * for the step, or to the browser, which writes it. What it shows may be a step behind its run,
	 * whose step ran before it threw, and nothing reads the run again, which may throw once more:
	 * the program is to leave, not to resume.
	 */
	onBroken?: (error: unknown, done: RunTally) => void;
	/**
	 * The time an action takes at a speed, in steps per second, with full motion or less of it:
	 * `actionTime` by default.
	 */
	timeAt?: (action: Action, rate: number, lessMotion: boolean) => number;
	/** The clock that an **Instant** frame reads: `performance.now` by default. */
	now?: () => number;
	/**
	 * Whether **Run** waits a whole step before the first one, so that the first line is seen lit
	 * as long as the others, the first step running at once by default: an example of the manual,
	 * which is read line by line (decided on 2026-12-09). **Resume** never waits.
	 */
	firstStepWaits?: boolean;
	/**
	 * Whether the learner asks their system for less motion, read as each step starts: the
	 * setting of the system by default (`prefers-reduced-motion`).
	 */
	lessMotion?: () => boolean;
}

/** No line holds a breakpoint. */
const NO_BREAKPOINTS: ReadonlySet<number> = new Set();

/** The frames of the page. */
const pageFrames: Frames = (frame) => {
	const asked = requestAnimationFrame(frame);
	return () => {
		cancelAnimationFrame(asked);
	};
};

/** Whether the system asks for less motion, at each call; never where there is no window. */
function systemLessMotion(): () => boolean {
	// The types of a browser say that `matchMedia` is always there: it isn't where a page is built
	// ahead nor in a test, which Node runs.
	if (!('matchMedia' in globalThis)) return () => false;
	const query = matchMedia('(prefers-reduced-motion: reduce)');
	return () => query.matches;
}

/**
 * Whether a step that gave `event` may have changed the world, which is then read again from the
 * core: every event but a line without action and a line printed. Each event is named, so that a
 * new one of the core must be placed: a `switch` without `default` (see web/eslint.config.js).
 */
function changesWorld(event: StepEvent): boolean {
	switch (event) {
		case 'nothing':
		case 'printed':
			return false;
		case 'moved':
		case 'turned-left':
		case 'turned-right':
		case 'started-painting':
		case 'stopped-painting':
		case 'started-erasing':
		case 'stopped-erasing':
		case 'picked-up':
		case 'dropped':
			return true;
	}
}

export class Playback implements Scene {
	/** The world at rest, or as the step under way found it, which the map draws. */
	world: World;
	/**
	 * The step under way, which the map animates, or the end of the run after its last step;
	 * nothing at rest.
	 */
	motion = $state.raw<Motion>();
	/** How far the step under way, or the end of the run, has gone, from 0 to 1. */
	progress = $state(0);
	/**
	 * The line highlighted, the one of the next step; nothing before the program starts, nor once
	 * it has stopped.
	 */
	line = $state<number>();
	/**
	 * How the program stopped, once its last action has ended; nothing until then, nor before **Run**
	 * or **Step**, even for a program without a step.
	 */
	outcome = $state.raw<Outcome>();
	/** The number of steps run so far. */
	steps = $state(0);
	/**
	 * Whether the program runs, rather than waits for **Run** or **Step**: until its last action
	 * has ended, the end of the run playing afterwards.
	 */
	running = $state(false);
	/**
	 * Whether a breakpoint paused the program, rather than **Pause** or **Step**: until it moves
	 * on, or goes back to its start.
	 */
	atBreakpoint = $state(false);
	/**
	 * What the variables panel shows: the calls in progress as the line lit finds them, the one
	 * shown and its variables; none at rest. They keep the state of the end once the program has
	 * stopped.
	 */
	readonly calls: CallsView;

	readonly #source: PlaybackSource;
	readonly #calls = new ShownCalls();
	readonly #rate: () => number;
	readonly #frames: Frames;
	readonly #breakpoints: () => ReadonlySet<number>;
	readonly #onPrinted: ((line: string) => void) | undefined;
	readonly #onStopped: ((outcome: Outcome, done: RunTally) => void) | undefined;
	readonly #onInterrupted: ((done: RunTally, outcome: Outcome | undefined) => void) | undefined;
	readonly #onAction: ((action: Action, time: number, rate: number) => void) | undefined;
	readonly #onBroken: ((error: unknown, done: RunTally) => void) | undefined;
	readonly #timeAt: (action: Action, rate: number, lessMotion: boolean) => number;
	readonly #now: () => number;
	readonly #lessMotion: () => boolean;
	readonly #firstStepWaits: boolean;
	/**
	 * The run, from the **Run** or the **Step** that starts the program to the **Reset** that puts
	 * the map back; nothing at rest, where the map shows the world of the source. A plain field,
	 * never a signal: `free` reads it, and runs in the cleanup of an effect, where Svelte gives a
	 * signal the value it had before the changes of the batch. A run isn't a value with a past:
	 * read there, one would be freed twice, or never (see `kept` in core/core-ready.svelte.ts).
	 */
	#run: Run | undefined;
	/**
	 * Whether a run exists: what `status` follows, to tell a program paused before its first step
	 * from one that hasn't started. Written wherever `#run` is.
	 */
	#started = $state(false);
	/**
	 * Whether the end of the run was told, by `onStopped`, `onInterrupted` or `onBroken`. Written
	 * wherever `#run` is. A plain field, as `#run`: `free` reads it.
	 */
	#endTold = false;
	/**
	 * What the run has done so far, counted here, never read from the run, which nothing reads once
	 * it threw. A plain field too, which `free` reads.
	 */
	#done = NOTHING_DONE;
	/** Takes back the frame asked to the page; nothing while none is asked. */
	#unasked: (() => void) | undefined;
	/** The time of the frame before, for the pace; nothing before the first frame of a run. */
	#last: number | undefined;
	/** The share of a step owed, carried from a frame to the next (see `paceFrame`). */
	#carry = START_CARRY;
	/** Whether a step due waits for the action under way to end. */
	#waiting = false;
	/**
	 * Whether the next step runs whatever its line holds: the line that the program was paused
	 * on, which **Resume** runs, rather than pause on its breakpoint again.
	 */
	#pastBreakpoint = false;
	/** When the step under way started: nothing until the frame that draws it first. */
	#motionStart: number | undefined;
	#motionTime = 0;

	/** Shows the map of `source` at rest: nothing runs before **Run** or **Step**. */
	constructor(
		source: PlaybackSource,
		{
			rate = () => NORMAL_SPEED,
			frames = pageFrames,
			breakpoints = () => NO_BREAKPOINTS,
			onPrinted,
			onStopped,
			onInterrupted,
			onAction,
			onBroken,
			timeAt = actionTime,
			now = () => performance.now(),
			lessMotion = systemLessMotion(),
			firstStepWaits = false
		}: PlaybackOptions = {}
	) {
		this.#source = source;
		this.#rate = rate;
		this.#frames = frames;
		this.#breakpoints = breakpoints;
		this.#onPrinted = onPrinted;
		this.#onStopped = onStopped;
		this.#onInterrupted = onInterrupted;
		this.#onAction = onAction;
		this.#onBroken = onBroken;
		this.#timeAt = timeAt;
		this.#now = now;
		this.#lessMotion = lessMotion;
		this.#firstStepWaits = firstStepWaits;
		this.world = $state.raw(source.world);
		this.calls = this.#calls;
	}

	/**
	 * Whether the program has stopped, at its end or on an error, and its last action ended:
	 * `outcome` says how.
	 */
	get stopped(): boolean {
		return this.outcome !== undefined;
	}

	/** Where the program stands, for the controls and the status bar. */
	get status(): PlaybackStatus {
		if (this.running) return 'running';
		if (this.outcome) return this.outcome.type === 'failed' ? 'failed' : 'ended';
		return this.#started ? 'paused' : 'ready';
	}

	/**
	 * Runs the program: from its start, on the map put back, when it hasn't started or has
	 * stopped; else its next step at once, or once the action under way has ended, so that a click
	 * is answered at the slowest speed too.
	 */
	play(): void {
		const starts = !this.#run || this.stopped;
		if (starts) this.#start();
		this.running = true;
		this.atBreakpoint = false;
		// The line lit runs whatever it holds when the program waits on it, nothing moving; while
		// the action of a step plays, the line of the next one isn't reached yet.
		this.#pastBreakpoint = !starts && this.motion === undefined;
		this.#last = undefined;
		// A run starts with a whole step owed, its first step at its first frame, or none when the
		// first line waits a step to be seen.
		this.#carry = starts && this.#firstStepWaits ? 0 : START_CARRY;
		if (starts) {
			this.#endWithoutStep();
			// A breakpoint on the first line pauses the program before it, as on any line that
			// starts; on **Resume**, the line paused on runs.
			this.#pauseAtBreakpoint();
		}
		this.#wake();
	}

	/** Pauses the program before its next step: the action under way still ends. */
	pause(): void {
		this.running = false;
	}

	/**
	 * Runs one step while the program waits, its action played as at the slowest speed, so that
	 * it is seen whatever the speed. An action still under way ends at once, and nothing more runs
	 * when it was the last one: the end of the run plays then. When the program hasn't started or
	 * has stopped, it only starts it, on the map put back, paused before its first step: each line
	 * is seen highlighted before it runs, the first one as the others.
	 */
	step(): void {
		if (this.running) return;
		this.atBreakpoint = false;
		if (!this.#run || this.stopped) {
			this.#start();
			this.#endWithoutStep();
		} else {
			this.#guarded(() => {
				this.#endMotion();
				this.#runStep(undefined, SLOWEST_SPEED);
			});
		}
		this.#wake();
	}

	/**
	 * Shows the variables of the call of index `index` among `calls`, which the learner chose: it
	 * stays shown while it is in progress. The call being run follows the program again.
	 */
	showCall(index: number): void {
		this.#calls.choose(index, this.#run);
	}

	/** Ends the program and puts the map back to its start: nothing runs until **Run** or **Step**. */
	reset(): void {
		this.#sleep();
		this.#tellInterrupted();
		this.#run?.free();
		this.#run = undefined;
		this.#started = false;
		this.#endTold = false;
		this.running = false;
		this.atBreakpoint = false;
		this.#pastBreakpoint = false;
		this.#rewind();
	}

	/**
	 * Frees the run, once the page is done with the program: nothing may be called afterwards.
	 * It reads no signal, since the cleanup of an effect calls it.
	 */
	free(): void {
		this.#sleep();
		this.#tellInterrupted();
		this.#run?.free();
		this.#run = undefined;
		this.#started = false;
		this.#endTold = false;
	}

	[Symbol.dispose](): void {
		this.free();
	}

	/**
	 * Moves the program on at the animation frame of `time`, in milliseconds: the action under
	 * way, then the steps due at the speed. Returns whether another frame is needed. The program
	 * asks the page for its frames itself; a test calls this in their place.
	 */
	tick(time: number): boolean {
		const rate = this.#rate();
		const instant = isInstant(rate);
		// **Instant** draws no animation: while the program runs, the action under way ends at once,
		// the last one too.
		if (this.running && instant) this.#endMotion();
		if (this.motion) {
			this.#motionStart ??= time;
			const progress = (time - this.#motionStart) / this.#motionTime;
			if (progress >= 1) {
				this.#endMotion(time);
			} else {
				this.progress = progress;
			}
		}
		// The line of the next step is lit and nothing moves: a breakpoint on it, set since too,
		// pauses the program before it.
		if (this.running && !this.motion) this.#pauseAtBreakpoint();
		if (this.running && this.#stepsLeft) {
			if (!instant) {
				const elapsed = this.#last === undefined ? 0 : time - this.#last;
				const paced = paceFrame(rate, elapsed, this.#carry);
				if (!paced.step) {
					this.#carry = paced.carry;
				} else if (this.motion) {
					// A step due before the action under way has ended, after a **Step**, a
					// **Resume** or a speed made faster, waits for it: owed whole, it runs at the
					// first frame after it.
					this.#carry = START_CARRY;
					this.#waiting = true;
				} else {
					// A step that waited starts a whole step anew: the time it waited isn't owed to
					// the next one.
					this.#carry = this.#waiting ? 0 : paced.carry;
					this.#waiting = false;
					this.#runStep(time, rate);
				}
			} else {
				this.#runInstant();
			}
			this.#last = time;
		}
		// The program runs until its last action has ended; the end of the run plays afterwards.
		if (this.running && !this.#stepsLeft && !this.#stepUnderWay) this.running = false;
		return this.running || this.motion !== undefined;
	}

	/** Whether the program has a step left to run: it has started, and hasn't stopped. */
	get #stepsLeft(): boolean {
		return this.#run?.line !== undefined;
	}

	/** Whether the action of a step is under way, rather than the end of the run or nothing. */
	get #stepUnderWay(): boolean {
		return this.motion !== undefined && !isRunEnd(this.motion.action);
	}

	/** Asks the page for a frame, unless one is asked already, and for the next ones while needed. */
	#wake(): void {
		this.#unasked ??= this.#frames((time) => {
			this.#unasked = undefined;
			this.#guarded(() => {
				if (this.tick(time)) this.#wake();
			});
		});
	}

	/**
	 * Runs what may run a step, at a frame or at a **Step**: both stop the same way if it throws.
	 * No frame follows: the program stops there, rather than show as running for ever with
	 * nothing moving; the screen is told, and the error goes on.
	 */
	#guarded(move: () => void): void {
		try {
			move();
		} catch (error) {
			this.#sleep();
			this.running = false;
			this.motion = undefined;
			this.#endTold = true;
			this.#onBroken?.(error, this.#done);
			throw error;
		}
	}

	/** Takes back the frame asked: a frame must never step a run freed since it was asked. */
	#sleep(): void {
		this.#unasked?.();
		this.#unasked = undefined;
	}

	/**
	 * Starts the program on the map put back, paused before its first step: a new run, the one
	 * before freed.
	 */
	#start(): void {
		// The new run first: the program stays as it was if it can't start.
		const run = this.#source.start();
		this.#run?.free();
		this.#run = run;
		this.#started = true;
		this.#endTold = false;
		this.#done = NOTHING_DONE;
		this.#pastBreakpoint = false;
		this.#rewind();
	}

	/**
	 * Shows the map as it starts, nothing moving: before the first step, or at rest. The call
	 * chosen in the variables panel is forgotten.
	 */
	#rewind(): void {
		this.#calls.forget();
		this.motion = undefined;
		this.progress = 0;
		this.#carry = START_CARRY;
		this.#waiting = false;
		this.world = this.#source.world;
		this.steps = 0;
		this.#showLine();
	}

	/**
	 * Once the program has just started: one without a step, empty or made of comments, has ended
	 * already. The end of the run plays, and it no longer runs, from this frame on.
	 */
	#endWithoutStep(): void {
		if (this.#stepsLeft) return;
		this.#showEnd(undefined);
		this.running = false;
	}

	/**
	 * Runs one step of the program, and gives what it showed. The one place where a step runs, at
	 * every speed: what comes out of a step beside its action is read here, so that **Instant**
	 * never loses it: the line printed, the cell that the robot moved by. The sounds follow the
	 * actions that the map shows (`onAction`), not the steps. The line paused on has run: a
	 * breakpoint on the next one pauses the program again.
	 */
	#advance(run: Run): StepEvent {
		const event = run.step();
		this.#pastBreakpoint = false;
		if (event === 'printed') this.#onPrinted?.(run.printed() ?? '');
		const { steps, cells } = this.#done;
		this.#done = { steps: steps + 1, cells: event === 'moved' ? cells + 1 : cells };
		return event;
	}

	/**
	 * Pauses the program before its next step, and tells it, when a breakpoint stands on its line
	 * and the line starts: not when it is highlighted again after a call of that line has ended,
	 * nor on the line paused on, which **Resume** runs. Called while nothing moves, the line of
	 * the next step lit, or before each step of a batch of **Instant**, which draws none.
	 */
	#pauseAtBreakpoint(breakpoints = this.#breakpoints()): boolean {
		const run = this.#run;
		if (this.#pastBreakpoint || !run || breakpoints.size === 0) return false;
		const line = run.line;
		if (line === undefined || !breakpoints.has(line) || run.afterCall) return false;
		this.running = false;
		this.atBreakpoint = true;
		return true;
	}

	/**
	 * Runs a step, and animates its action, or the error of the robot that stopped the program,
	 * when it has one and a time to show it at `rate` steps per second.
	 */
	#runStep(start: number | undefined, rate: number): void {
		const run = this.#run;
		// A run that has stopped has no step left: its last action, or the error it stopped on, was
		// shown already.
		if (run?.line === undefined) return;
		const event = this.#advance(run);
		this.steps = run.steps;
		const action = this.#actionOf(run, event);
		const lessMotion = this.#lessMotion();
		const time = action ? this.#timeAt(action, rate, lessMotion) : 0;
		if (action) this.#onAction?.(action, time, rate);
		if (action && time > 0) {
			this.#animate({ action, after: run.world(), lessMotion }, start, time);
		} else {
			this.#rest(run, changesWorld(event));
			this.#showEnd(start);
		}
	}

	/**
	 * What the map animates of the step that gave `event`: its action, or the error of the robot
	 * that stopped the program there.
	 */
	#actionOf(run: Run, event: StepEvent): Action | undefined {
		if (isAnimated(event)) return event;
		return run.line === undefined ? robotFailure(run.outcome()) : undefined;
	}

	/** Animates `motion` for `time` milliseconds from `start`, or from the frame that draws it first. */
	#animate(motion: Motion, start: number | undefined, time: number): void {
		this.motion = motion;
		this.#motionStart = start;
		this.#motionTime = time;
		this.progress = 0;
	}

	/**
	 * At **Instant**, runs the steps that a frame has the time for, with no animation, up to a
	 * breakpoint.
	 */
	#runInstant(): void {
		const run = this.#run;
		if (!run) return;
		const breakpoints = this.#breakpoints();
		const step = (): boolean => {
			if (this.#pauseAtBreakpoint(breakpoints)) return false;
			this.#advance(run);
			return run.line !== undefined;
		};
		runInstant(step, this.#now(), INSTANT_BUDGET, this.#now);
		// The error of the robot that stopped the program in this frame shows at once.
		const failure = run.line === undefined ? robotFailure(run.outcome()) : undefined;
		if (failure) this.#onAction?.(failure, 0, this.#rate());
		this.#rest(run, true);
		this.#showEnd(undefined);
	}

	/**
	 * Ends the action under way at once, the map as the step left it, then plays the end of the
	 * run from `time` when it was the last step; ends the end of the run at once too.
	 */
	#endMotion(time?: number): void {
		const motion = this.motion;
		if (!motion) return;
		this.world = motion.after;
		this.motion = undefined;
		this.progress = 0;
		this.#showLine();
		if (!isRunEnd(motion.action)) this.#showEnd(time);
	}

	/** Shows the run at rest, the world read again when the step may have changed it. */
	#rest(run: Run, changed: boolean): void {
		if (changed) this.world = run.world();
		this.#showLine();
		this.steps = run.steps;
	}

	/**
	 * Once the last action has ended, plays from `start` how the run ended: its whole time while the
	 * program runs at an animated speed, as at the slowest speed after a **Step** or a pause, and
	 * nothing at **Instant**, where the map shows the end at once. The map then reads it from
	 * `outcome`. The end is no step: **Instant** chosen while it plays doesn't cut it, the program
	 * having ended already.
	 */
	#showEnd(start: number | undefined): void {
		const end = runEnd(this.outcome);
		if (!end) return;
		const lessMotion = this.#lessMotion();
		const rate = this.running ? this.#rate() : SLOWEST_SPEED;
		const time = this.#timeAt(end, rate, lessMotion);
		this.#onAction?.(end, time, rate);
		if (time > 0) this.#animate({ action: end, after: this.world, lessMotion }, start, time);
	}

	/**
	 * Highlights the line of the next step, or tells how the program stopped, once per run to
	 * `onStopped`; neither before it starts. The variables panel reads the calls as they are at
	 * that line, once per step, or once per frame at **Instant**.
	 */
	#showLine(): void {
		const run = this.#run;
		this.line = run?.line;
		this.#calls.read(run);
		const outcome = run && run.line === undefined ? run.outcome() : undefined;
		this.outcome = outcome;
		if (outcome && !this.#endTold) {
			this.#endTold = true;
			this.#onStopped?.(outcome, this.#done);
		}
	}

	/** Tells `onInterrupted` that the run goes away, unless its end was told, before it is freed. */
	#tellInterrupted(): void {
		const run = this.#run;
		if (!run || this.#endTold) return;
		this.#onInterrupted?.(this.#done, run.line === undefined ? run.outcome() : undefined);
	}
}
