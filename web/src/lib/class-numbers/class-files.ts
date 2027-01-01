// The files of a class, given to the page of its numbers (see Numbers of the class in specs.md): the
// journals that they hold, and why a file is left out. Nothing here names a file, and nothing is
// kept once the page is closed.

import type { Journal } from '#lib/journal/journal.ts';
import { type LeftOut, readJournalFile } from '#lib/journal/journal-file.ts';

/**
 * The fewest journals that a number is shown for, of the whole class or of a level: under it, a
 * number would speak of someone.
 */
export const FEWEST_JOURNALS = 3;

/**
 * The largest file that is read, in bytes: ten times a journal that is full. A film dropped by
 * mistake would fill the memory of the browser.
 */
const LARGEST_FILE = 10_000_000;

/** What the page needs of a file of the browser; a test gives its own. */
export type GivenFile = Pick<File, 'size' | 'text'>;

/** The files of a class, as they have been read. */
export interface ClassFiles {
	/** One journal for each session, in the order they were given. */
	readonly journals: readonly Journal[];
	/** Why each file left out was, of those given last. */
	readonly leftOut: readonly LeftOut[];
}

/** No file yet. */
export const NO_FILES: ClassFiles = { journals: [], leftOut: [] };

/**
 * The journal of a file, or why it is left out. Whatever it holds, it never stops the others: a
 * folder can't be read, nor a file made to fail, by lists one in the other without end.
 */
async function readFile(file: GivenFile): Promise<Journal | LeftOut> {
	if (file.size > LARGEST_FILE) return 'no-journal';
	try {
		return await readJournalFile(await file.text());
	} catch {
		return 'no-journal';
	}
}

/** Reads the files given together. */
export function readFiles(files: Iterable<GivenFile>): Promise<(Journal | LeftOut)[]> {
	return Promise.all(Array.from(files, readFile));
}

/** What tells an event from the others of its session: its identifier, when it has one. */
function identityOf(event: unknown): unknown {
	return typeof event === 'object' && event !== null && 'id' in event ? event.id : event;
}

/** The same session exported twice: every event of the two files, once. */
function together(one: Journal, other: Journal): Journal {
	const events = new Map(
		[...one.events, ...other.events].map((event) => [identityOf(event), event])
	);
	return { ...one, events: [...events.values()] };
}

/** The files of a class with those that have just been read. */
export function withFiles(
	{ journals }: ClassFiles,
	read: readonly (Journal | LeftOut)[]
): ClassFiles {
	const sessions = new Map(journals.map((journal) => [journal.session, journal]));
	const leftOut: LeftOut[] = [];
	for (const file of read) {
		if (typeof file === 'string') {
			leftOut.push(file);
			continue;
		}
		const known = sessions.get(file.session);
		sessions.set(file.session, known ? together(known, file) : file);
	}
	return { journals: [...sessions.values()], leftOut };
}
