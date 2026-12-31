// The file of the session journal, which its page exports (see Session journal in specs.md): JSON,
// read later by the page of the numbers of the class. Its events are written as the browser keeps
// them, whatever they hold.

import { isFull, type Journal } from './journal.ts';

/** The version of the shape of the file. */
const FORMAT = 1;

/** How many signs of the identifier of its session name the file. */
const NAMING_SIGNS = 6;

/** The name of the file of a journal, `stepwise-a7f3c2.json`: hardly ever the one of another. */
export function journalFileName({ session }: Journal): string {
	return `stepwise-${session.slice(0, NAMING_SIGNS)}.json`;
}

/** The content of the file of a journal, its times in UTC, indented so that anyone may read it. */
export function journalFileText(journal: Journal): string {
	const { session, startedAt, events } = journal;
	return JSON.stringify(
		{ format: FORMAT, session, startedAt, full: isFull(journal), events },
		null,
		2
	);
}
