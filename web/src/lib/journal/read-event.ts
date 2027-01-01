// An event of a journal, read from a file (see Session journal in specs.md): each field is checked
// before the event has its type. One that can't be read is left out, never its journal: another
// version of Stepwise may have written it.

import { CHECK_ERROR_FAMILIES } from '#lib/errors/error-text.ts';
import { RUNTIME_ERROR_FAMILIES } from '#lib/errors/runtime-error-text.ts';
import { type Fields, hasFields } from '#lib/storage/store.ts';
import type {
	ErrorCode,
	Happening,
	Journal,
	JournalEvent,
	ProgramEnd,
	ProgramHappening
} from './journal.ts';
import { readTime } from './read-journal.ts';

/** How a program may end. */
const PROGRAM_ENDS = {
	passed: true,
	'goal-not-met': true,
	ended: true,
	error: true,
	refused: true,
	stopped: true,
	broken: true
} satisfies Record<ProgramEnd, true>;

function isProgramEnd(value: unknown): value is ProgramEnd {
	return typeof value === 'string' && Object.hasOwn(PROGRAM_ENDS, value);
}

/** Whether a value is the code of an error that this version knows. */
function isErrorCode(value: unknown): value is ErrorCode {
	return (
		typeof value === 'string' &&
		(Object.hasOwn(CHECK_ERROR_FAMILIES, value) || Object.hasOwn(RUNTIME_ERROR_FAMILIES, value))
	);
}

/** Whether a value counts something: steps, cells. */
function isCount(value: unknown): value is number {
	return Number.isInteger(value) && Number(value) >= 0;
}

/** A program that has ended; an error of its own that this version doesn't know is left out. */
function readProgram(fields: Fields): ProgramHappening | undefined {
	const { level, map, by, end, errors, steps, cells } = fields;
	const startedAt = readTime(fields.startedAt);
	if (typeof level !== 'string' || !startedAt) return undefined;
	if (!isProgramEnd(end) || !Array.isArray(errors)) return undefined;
	if (by !== 'run' && by !== 'step') return undefined;
	if (!isCount(steps) || !isCount(cells)) return undefined;
	return {
		type: 'program',
		level,
		map: isCount(map) ? map : undefined,
		by,
		startedAt,
		end,
		errors: errors.filter(isErrorCode),
		steps,
		cells
	};
}

/** An event that only says what happened in a level. */
function readInLevel(
	type: 'level-opened' | 'level-done' | 'hint-shown',
	{ level }: Fields
): Happening | undefined {
	return typeof level === 'string' ? { type, level } : undefined;
}

/** The manual opened, from a level or from the home screen. */
function readManualOpened({ level, place, in: where }: Fields): Happening | undefined {
	if (where !== 'drawer' && where !== 'tab') return undefined;
	return {
		type: 'manual-opened',
		...(typeof level === 'string' ? { level } : {}),
		in: where,
		place: typeof place === 'string' ? place : undefined
	};
}

/** How each type of event is read: one added to the journal is refused here until it has its own. */
const READERS = {
	'level-opened': (fields) => readInLevel('level-opened', fields),
	'level-done': (fields) => readInLevel('level-done', fields),
	program: readProgram,
	'hint-shown': (fields) => readInLevel('hint-shown', fields),
	'manual-opened': readManualOpened
} satisfies Record<Happening['type'], (fields: Fields) => Happening | undefined>;

function isKnownType(type: unknown): type is Happening['type'] {
	return typeof type === 'string' && Object.hasOwn(READERS, type);
}

/** The event that a value holds; nothing when it can't be read. */
export function readEvent(value: unknown): JournalEvent | undefined {
	if (!hasFields(value) || typeof value.id !== 'string') return undefined;
	const at = readTime(value.at);
	const happening = isKnownType(value.type) ? READERS[value.type](value) : undefined;
	return at && happening ? { id: value.id, at, ...happening } : undefined;
}

/** The events of a journal that can be read, in the order they were written. */
export function readEvents({ events }: Journal): JournalEvent[] {
	return events.map(readEvent).filter((event) => event !== undefined);
}
