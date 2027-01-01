// The session journal (see Session journal in specs.md): what happens in the game during a session
// with a class, as a list of events, so that the owner sees where the game blocks beginners. It
// tests the game, never the learners: an event says what happened, in which level and when, and
// never holds the code of the learner, what it prints, a name, nor anything of the computer. The
// totals are computed afterwards, from the files, never here. Nothing here knows how it is saved
// (saved-journal.ts).

import type { ProgramErrorKind, RuntimeErrorKind } from '#lib/core/core.ts';

/**
 * The most events that a journal holds: one every four seconds during three hours and a half,
 * about 600 kB of the 5 MB that a browser keeps for the whole website, so that the journal never
 * takes the place of the progress. Once full, it keeps what it has: the start of a session tells
 * the most about beginners.
 */
export const MOST_EVENTS = 3000;

/**
 * How a program ended: every goal of its map met, or not; at its end in the sandbox, which has no
 * goal; on an error; refused by the checks, without a step; stopped by the learner before; or
 * broken by an error of the application itself.
 */
export type ProgramEnd =
	'passed' | 'goal-not-met' | 'ended' | 'error' | 'refused' | 'stopped' | 'broken';

/** The code of an error, as the core gives it, never with the values that its message shows. */
export type ErrorCode = ProgramErrorKind['code'] | RuntimeErrorKind['code'];

/** A program that has ended, whatever its number of steps. */
export interface ProgramHappening {
	readonly type: 'program';
	/** The stable name of the level, or `sandbox`. */
	readonly level: string;
	/** The number of the map, from 1; the sandbox has one map, which has no number. */
	readonly map?: number | undefined;
	/** What started it. */
	readonly by: 'run' | 'step';
	readonly startedAt: Date;
	readonly end: ProgramEnd;
	/**
	 * The error that stopped it, or every error that the checks found, each once, in the order of
	 * the program; none for any other end.
	 */
	readonly errors: readonly ErrorCode[];
	/** The steps run. */
	readonly steps: number;
	/** The cells that the robot moved by. */
	readonly cells: number;
}

/** What happens in the game that the journal writes down. A level is given by its stable name. */
export type Happening =
	/** The screen of a level, or the sandbox, opens, a reload included. */
	| { readonly type: 'level-opened'; readonly level: string }
	/** A level that wasn't done becomes done. */
	| { readonly type: 'level-done'; readonly level: string }
	| ProgramHappening
	/** The learner asks for the hint of a level, and it shows. */
	| { readonly type: 'hint-shown'; readonly level: string }
	/** The learner opens the manual, or asks for another word of their code while it is open. */
	| {
			readonly type: 'manual-opened';
			/** The level that it is opened from; none from the home screen. */
			readonly level?: string;
			/** The drawer beside the code, or the page of the manual. */
			readonly in: 'drawer' | 'tab';
			/** The place asked (`loops#while`); none when it opens on its search or at its start. */
			readonly place?: string | undefined;
	  };

/**
 * An event of the journal: something that happened, its identifier, which tells it from the others
 * when the same journal is read twice, and its time. A date is written in JSON in UTC
 * (`2027-01-21T13:04:10.120Z`).
 */
export type JournalEvent = Happening & { readonly id: string; readonly at: Date };

/** A journal that runs: there is none before it starts, nor once it is cleared. */
export interface Journal {
	/** The identifier of the session, drawn at random as the journal starts. */
	readonly session: string;
	readonly startedAt: Date;
	/**
	 * Its events, in the order they were written, as they are saved: writing one more never reads
	 * those before it, so that an event which this version doesn't know stays as it is.
	 */
	readonly events: readonly unknown[];
}

/** Whether a journal is full: it writes no more. */
export function isFull({ events }: Journal): boolean {
	return events.length >= MOST_EVENTS;
}

/** A journal with `more` events after its own, up to the most that it holds. */
export function withEvents(journal: Journal, more: readonly unknown[]): Journal {
	return { ...journal, events: [...journal.events, ...more].slice(0, MOST_EVENTS) };
}

/** The bytes of the identifier of a session: enough to tell apart the journals of every class. */
const SESSION_ID_BYTES = 8;

/** The bytes of the identifier of an event: enough to tell apart the events of one journal. */
const EVENT_ID_BYTES = 4;

/** Bytes as a text, two signs from `0` to `f` for each. */
export function hexOf(bytes: Uint8Array): string {
	return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** An identifier of `bytes` bytes drawn at random. */
function drawnId(bytes: number): string {
	return hexOf(crypto.getRandomValues(new Uint8Array(bytes)));
}

/** A journal that starts now, without an event. */
export function newJournal(): Journal {
	return { session: drawnId(SESSION_ID_BYTES), startedAt: new Date(), events: [] };
}

/** The event of something that happens now. */
export function eventOf(happening: Happening): JournalEvent {
	return { id: drawnId(EVENT_ID_BYTES), at: new Date(), ...happening };
}
