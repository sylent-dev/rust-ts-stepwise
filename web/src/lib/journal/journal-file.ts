// The file of the session journal, which its page exports and which the page of the numbers of the
// class reads (see Session journal and Numbers of the class in specs.md): JSON, its events written
// as the browser keeps them, whatever they hold.
//
// Its fingerprint tells a file changed by hand since its export, a number of errors made smaller: it
// is left out. It is no proof, since the code of Stepwise is public and says how it is computed.

import { hasFields } from '#lib/storage/store.ts';
import { hexOf, isFull, type Journal } from './journal.ts';
import { readJournal } from './read-journal.ts';

/** The version of the shape of the file: the second one added its fingerprint. */
const FORMAT = 2;

/** How many signs of the identifier of its session name the file. */
const NAMING_SIGNS = 6;

/** What the fingerprint is computed from, before the content of the file. */
const FINGERPRINT_START = 'The session journal of Stepwise';

/** The name of the file of a journal, `stepwise-a7f3c2.json`: hardly ever the one of another. */
export function journalFileName({ session }: Journal): string {
	return `stepwise-${session.slice(0, NAMING_SIGNS)}.json`;
}

/**
 * The fingerprint of the content of a file: the same for the same fields in the same order, however
 * the file is indented.
 */
async function fingerprintOf(content: object): Promise<string> {
	const text = `${FINGERPRINT_START}\n${JSON.stringify(content)}`;
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
	return hexOf(new Uint8Array(digest));
}

/** The content of the file of a journal, its times in UTC, indented so that anyone may read it. */
export async function journalFileText(journal: Journal): Promise<string> {
	const { session, startedAt, events } = journal;
	const content = { format: FORMAT, session, startedAt, full: isFull(journal), events };
	return JSON.stringify({ ...content, fingerprint: await fingerprintOf(content) }, null, 2);
}

/**
 * Why a file is left out: it is no journal, or so damaged that nothing says it is one; it is of a
 * format that this version doesn't know; or it was changed since its export.
 */
export const LEFT_OUT = ['no-journal', 'other-format', 'changed'] as const;

/** Why a file is left out. */
export type LeftOut = (typeof LEFT_OUT)[number];

/** What a text in JSON holds; nothing when it can't be read. */
function parsed(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch {
		return undefined;
	}
}

/** The journal that the text of a file holds, or why it is left out. */
export async function readJournalFile(text: string): Promise<Journal | LeftOut> {
	const file = parsed(text);
	if (!hasFields(file)) return 'no-journal';
	const { fingerprint, ...content } = file;
	const journal = readJournal(content);
	if (!journal || typeof content.format !== 'number') return 'no-journal';
	if (content.format !== FORMAT) return 'other-format';
	return fingerprint === (await fingerprintOf(content)) ? journal : 'changed';
}
