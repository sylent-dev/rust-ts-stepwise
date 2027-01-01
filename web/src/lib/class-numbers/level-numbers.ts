// The numbers of each level for a class (see Numbers of the class in specs.md): where the game
// blocks beginners. A level that fewer than three journals opened isn't detailed: the only learner
// to have gone that far would be recognized.

import type { Journal, JournalEvent, ProgramHappening } from '#lib/journal/journal.ts';
import { readEvent } from '#lib/journal/read-event.ts';
import { errorCodePlace, isErrorEntry } from '#lib/manual/error-places.ts';
import { type ManualPlace, writtenPlace } from '#lib/manual/manual-link.ts';
import { FEWEST_JOURNALS } from './class-files.ts';

/** The numbers of a level, those of the journals that opened it. */
export interface LevelNumbers {
	/** Its stable name. */
	readonly name: string;
	/** How many journals opened it: those that hold any event of it. */
	readonly opened: number;
	/** How many finished it. */
	readonly done: number;
	/** The programs run, on average, for each journal that opened it. */
	readonly programs: number;
	/** The median time to finish it, in milliseconds; none when fewer than three finished it. */
	readonly time: number | undefined;
	/** How many asked for its hint. */
	readonly hints: number;
	/** The place in the manual of its error met the most; none without an error. */
	readonly error: ManualPlace | undefined;
}

/** The levels that a class opened. */
export interface ClassLevels {
	/** Those opened by three journals at least, in the order of the path. */
	readonly levels: readonly LevelNumbers[];
	/** How many others were opened, by fewer. */
	readonly fewLevels: number;
}

/** What a journal holds of one level. */
interface LevelJournal {
	/** When the journal started. */
	readonly startedAt: Date;
	/** Its events in this level, in the order of their times. */
	readonly events: readonly JournalEvent[];
}

/** The value in the middle; between two, the mean of both. */
function median(values: readonly number[]): number {
	const sorted = values.toSorted((one, other) => one - other);
	const half = sorted.length / 2;
	const middle = sorted.slice(Math.ceil(half) - 1, Math.floor(half) + 1);
	return middle.reduce((sum, value) => sum + value, 0) / middle.length;
}

/**
 * How long a level took, from its opening to its end, in milliseconds; nothing while it isn't done.
 * A level whose first event isn't its opening was already on the screen as the journal started, and
 * counts from there: a page reloaded since opens it again.
 */
function timeOf({ startedAt, events }: LevelJournal): number | undefined {
	const [first] = events;
	const done = events.find(({ type }) => type === 'level-done')?.at;
	if (!first || !done) return undefined;
	const from = first.type === 'level-opened' ? first.at : startedAt;
	return done.getTime() - from.getTime();
}

/** An error that a level met. */
interface MetError {
	/** What makes it the same as another: its entry of the manual, or its code without one. */
	readonly cause: string;
	readonly place: ManualPlace;
}

/** The errors of a program, each cause once. */
function errorsOf(program: ProgramHappening): MetError[] {
	const met = new Map<string, MetError>();
	for (const code of program.errors) {
		const place = errorCodePlace(code);
		if (!place) continue;
		const cause = isErrorEntry(place) ? writtenPlace(place) : code;
		met.set(cause, { cause, place });
	}
	return [...met.values()];
}

/**
 * The place in the manual of the error met by the most programs. The errors that have only the part
 * of their family count one by one, or a whole family would pass before the error that blocks. The
 * first by its cause between two met as often, so that the order of the files changes nothing.
 */
function mostMetError(events: readonly JournalEvent[]): ManualPlace | undefined {
	const errors = events.flatMap((event) => (event.type === 'program' ? errorsOf(event) : []));
	const [most] = [...Map.groupBy(errors, ({ cause }) => cause)].sort(
		([one, met], [other, otherMet]) => otherMet.length - met.length || (one < other ? -1 : 1)
	);
	return most?.[1][0]?.place;
}

/** The numbers of a level, from the journals that opened it. */
function numbersOf(name: string, journals: readonly LevelJournal[]): LevelNumbers {
	const events = journals.flatMap((journal) => journal.events);
	const times = journals.map(timeOf).filter((time) => time !== undefined);
	const holding = (type: JournalEvent['type']) =>
		journals.filter((journal) => journal.events.some((event) => event.type === type)).length;
	return {
		name,
		opened: journals.length,
		done: times.length,
		programs: events.filter(({ type }) => type === 'program').length / journals.length,
		time: times.length < FEWEST_JOURNALS ? undefined : median(times),
		hints: holding('hint-shown'),
		error: mostMetError(events)
	};
}

/** The events of a journal that can be read, by their level, in the order of their times. */
function eventsByLevel({ events }: Journal): Map<string | undefined, JournalEvent[]> {
	const read = events.map(readEvent).filter((event) => event !== undefined);
	return Map.groupBy(
		read.sort((one, other) => one.at.getTime() - other.at.getTime()),
		({ level }) => level
	);
}

/** The numbers of the levels `names`, in their order, from the journals of a class. */
export function classLevels(journals: readonly Journal[], names: readonly string[]): ClassLevels {
	const read = journals.map((journal) => ({
		startedAt: journal.startedAt,
		byLevel: eventsByLevel(journal)
	}));
	const opened = names
		.map((name) => ({
			name,
			journals: read.flatMap(({ startedAt, byLevel }) => {
				const events = byLevel.get(name);
				return events ? [{ startedAt, events }] : [];
			})
		}))
		.filter((level) => level.journals.length > 0);
	const detailed = opened.filter((level) => level.journals.length >= FEWEST_JOURNALS);
	return {
		levels: detailed.map((level) => numbersOf(level.name, level.journals)),
		fewLevels: opened.length - detailed.length
	};
}

/** How many levels are marked as those that took the most programs. */
const HARDEST = 3;

/** The names of the levels that took the most programs for each journal. */
export function hardestLevels(levels: readonly LevelNumbers[]): ReadonlySet<string> {
	const sorted = levels.toSorted((one, other) => other.programs - one.programs);
	return new Set(sorted.slice(0, HARDEST).map(({ name }) => name));
}
