// An event of a journal, read from a file (see Session journal in specs.md): each field is checked
// before the event has its type. One that can't be read is left out, never its journal: another
// version of Stepwise may have written it.

import { CHECK_ERROR_FAMILIES } from '#lib/errors/error-text.ts';
import { RUNTIME_ERROR_FAMILIES } from '#lib/errors/runtime-error-text.ts';
import { type Fields, hasFields } from '#lib/storage/store.ts';
import type {
	ErrorCode,
	Happening,
	JournalEvent,
	ProgramEnd,
	ProgramHappening
} from './journal.ts';
import { readTime } from './read-journal.ts';

/** How a program may end. */
const PROGRAM_ENDS: Record<ProgramEnd, true> = {
	passed: true,
	'goal-not-met': true,
	ended: true,
	error: true,
	refused: true,
	stopped: true,
	broken: true
};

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
function readProgram(level: string, fields: Fields): ProgramHappening | undefined {
	const { map, by, end, errors, steps, cells } = fields;
	const startedAt = readTime(fields.startedAt);
	if (!startedAt || !isProgramEnd(end) || !Array.isArray(errors)) return undefined;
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

/** What an event says happened. */
function readHappening(fields: Fields): Happening | undefined {
	const { type, level, place } = fields;
	if (type === 'manual-opened') {
		if (fields.in !== 'drawer' && fields.in !== 'tab') return undefined;
		return {
			type,
			...(typeof level === 'string' ? { level } : {}),
			in: fields.in,
			place: typeof place === 'string' ? place : undefined
		};
	}
	if (typeof level !== 'string') return undefined;
	switch (type) {
		case 'level-opened':
		case 'level-done':
		case 'hint-shown':
			return { type, level };
		case 'program':
			return readProgram(level, fields);
		default:
			return undefined;
	}
}

/** The event that a value holds; nothing when it can't be read. */
export function readEvent(value: unknown): JournalEvent | undefined {
	if (!hasFields(value) || typeof value.id !== 'string') return undefined;
	const at = readTime(value.at);
	const happening = readHappening(value);
	return at && happening ? { id: value.id, at, ...happening } : undefined;
}
