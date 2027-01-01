// The points of the technical inspection of the robot (see Numbers of the class in specs.md): one
// number of the whole class for each, in the order of the cards that show them, the sandbox
// included. No number speaks of one journal.

import { CHECK_ERROR_FAMILIES } from '#lib/errors/error-text.ts';
import type { ErrorFamily } from '#lib/errors/error-family.ts';
import { RUNTIME_ERROR_FAMILIES } from '#lib/errors/runtime-error-text.ts';
import type { ErrorCode, Journal, JournalEvent, ProgramHappening } from '#lib/journal/journal.ts';
import { readEvents } from '#lib/journal/read-event.ts';
import type { LevelNumbers } from './level-numbers.ts';
import { metMost } from './met-most.ts';

/** The error of a wall, which has a point of its own. */
const WALL: ErrorCode = 'bump';

/** The points that count something. */
export const COUNTED_POINTS = [
	// The programs run, those that the checks refuse included.
	'programs',
	// The steps of these programs, and the cells that the robot moved by.
	'steps',
	'cells',
	// The hints that showed.
	'hints',
	// The times that the manual opened, or went to another word.
	'manual',
	// The programs that a learner stopped before their end.
	'stops',
	// The programs that a wall stopped.
	'walls'
] as const;

/** A point that counts something. */
export type CountedPoint = (typeof COUNTED_POINTS)[number];

/** The points, in their order: the last two are about a name, which their number leads to. */
export const POINTS = [...COUNTED_POINTS, 'level', 'error'] as const;

/** A point of the inspection. */
export type PointName = (typeof POINTS)[number];

/** A point with its number for a class. */
export type ClassPoint =
	| { readonly name: CountedPoint; readonly value: number }
	/** The programs that a level took, by its stable name. */
	| { readonly name: 'level'; readonly value: number; readonly level: string }
	/** The programs that met a family of errors. */
	| { readonly name: 'error'; readonly value: number; readonly family: ErrorFamily };

/** Whether a point is about a name: that of a level or of a family of errors. */
export function isNamed({ name }: ClassPoint): boolean {
	return name === 'level' || name === 'error';
}

/** What a program adds to a point. */
function inProgram(count: (program: ProgramHappening) => number): (event: JournalEvent) => number {
	return (event) => (event.type === 'program' ? count(event) : 0);
}

/** What each event adds to each point. */
const COUNTS = {
	programs: inProgram(() => 1),
	steps: inProgram(({ steps }) => steps),
	cells: inProgram(({ cells }) => cells),
	hints: ({ type }) => Number(type === 'hint-shown'),
	manual: ({ type }) => Number(type === 'manual-opened'),
	stops: inProgram(({ end }) => Number(end === 'stopped')),
	walls: inProgram(({ errors }) => Number(errors.includes(WALL)))
} satisfies Record<CountedPoint, (event: JournalEvent) => number>;

/** The level that took the most programs, the first of the path between two; none without any. */
function levelPoint(levels: readonly LevelNumbers[]): ClassPoint[] {
	const [most] = levels.toSorted((one, other) => other.programs - one.programs);
	if (!most || most.programs === 0) return [];
	return [{ name: 'level', value: most.programs, level: most.name }];
}

/** The family of each error; none for a mistake of the application. */
const FAMILIES = { ...CHECK_ERROR_FAMILIES, ...RUNTIME_ERROR_FAMILIES } satisfies Record<
	ErrorCode,
	ErrorFamily | undefined
>;

/** The families of the errors of a program, each once, the wall aside. */
function familiesOf({ errors }: ProgramHappening): ErrorFamily[] {
	const families = errors.filter((code) => code !== WALL).map((code) => FAMILIES[code]);
	return [...new Set(families)].filter((family) => family !== undefined);
}

/** The family of errors that the most programs met; none without an error. */
function errorPoint(events: readonly JournalEvent[]): ClassPoint[] {
	const most = metMost(
		events.flatMap((event) => (event.type === 'program' ? familiesOf(event) : [])),
		(family) => family
	);
	return most ? [{ name: 'error', value: most.times, family: most.met }] : [];
}

/**
 * The points of a class, from its journals and from the numbers of its levels, those that three
 * journals opened at least. A point without a name to give is left out: a class that met no error.
 */
export function classPoints(
	journals: readonly Journal[],
	levels: readonly LevelNumbers[]
): readonly ClassPoint[] {
	const events = journals.flatMap(readEvents);
	return [
		...COUNTED_POINTS.map((name) => ({
			name,
			value: events.reduce((sum, event) => sum + COUNTS[name](event), 0)
		})),
		...levelPoint(levels),
		...errorPoint(events)
	];
}
