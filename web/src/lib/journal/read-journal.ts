// What is checked of a journal that comes from outside, the storage of a browser or a file, before
// it is taken for one: the identifier of its session, when it started, and that it holds a list of
// events. The events stay as they are, whatever they hold: who reads one checks it (read-event.ts).

import type { Fields } from '#lib/storage/store.ts';
import type { Journal } from './journal.ts';

/** The identifier of a session, as it is drawn: 16 signs from `0` to `f`. */
const SESSION = /^[0-9a-f]{16}$/;

/** A time as JSON writes it; nothing when it can't be read. */
export function readTime(written: unknown): Date | undefined {
	const time = typeof written === 'string' ? new Date(written) : undefined;
	return time && !Number.isNaN(time.getTime()) ? time : undefined;
}

/** The journal that these fields hold; nothing when it can't be read. */
export function readJournal(fields: Fields | undefined): Journal | undefined {
	const session = fields?.session;
	const startedAt = readTime(fields?.startedAt);
	const events: unknown = fields?.events;
	if (typeof session !== 'string' || !SESSION.test(session)) return undefined;
	if (!startedAt || !Array.isArray(events)) return undefined;
	return { session, startedAt, events };
}
