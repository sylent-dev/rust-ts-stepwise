// What the tests of the numbers of the class share (class-numbers.spec.ts): the files of a class made
// up, whose numbers are known beforehand.
import type { ErrorCode, Happening, Journal } from '#lib/journal/journal.ts';
import { journalFileName, journalFileText } from '#lib/journal/journal-file.ts';

/** A file as Playwright gives it to a page. */
export interface ClassFile {
	readonly name: string;
	readonly mimeType: string;
	readonly buffer: Buffer;
}

/** A file that holds this text. */
export function fileOf(name: string, text: string): ClassFile {
	return { name, mimeType: 'application/json', buffer: Buffer.from(text) };
}

/** When the journals of the class start. */
const STARTED_AT = Date.parse('2027-01-21T13:02:00.000Z');

/** What a learner of the class does in a level. */
export interface Played {
	readonly level: string;
	/** How many programs they run, one each minute, the level opening with the first. */
	readonly programs: number;
	/** The error of each of these programs but the last. */
	readonly error?: ErrorCode;
	/** Whether the last one finishes the level. */
	readonly done: boolean;
	/** Whether they asked for its hint. */
	readonly hint?: boolean;
}

/** What happens in a level, a minute after another from `start`. */
function eventsOf({ level, programs, error, done, hint = false }: Played, start: number): object[] {
	const at = (minutes: number) => new Date(start + minutes * 60_000);
	const happenings: [Date, Happening][] = [[at(0), { type: 'level-opened', level }]];
	if (hint) happenings.push([at(0), { type: 'hint-shown', level }]);
	for (let run = 1; run <= programs; run += 1) {
		const isLast = run === programs;
		const errors = error && !isLast ? [error] : [];
		const end = errors.length > 0 ? 'error' : isLast && done ? 'passed' : 'goal-not-met';
		happenings.push([
			at(run),
			{
				type: 'program',
				level,
				map: 1,
				by: 'run',
				startedAt: at(run),
				end,
				errors,
				steps: 4,
				cells: 2
			}
		]);
	}
	if (done) happenings.push([at(programs), { type: 'level-done', level }]);
	return happenings.map(([time, happening]) => ({
		id: crypto.randomUUID(),
		at: time,
		...happening
	}));
}

/** The file of a learner of the class, the session named by its number, who plays these levels. */
export async function journalFile(number: number, levels: readonly Played[]): Promise<ClassFile> {
	let start = STARTED_AT;
	const events = levels.flatMap((played) => {
		const these = eventsOf(played, start);
		start += (played.programs + 1) * 60_000;
		return these;
	});
	const session = number.toString(16).padStart(6, '0').padEnd(16, '0');
	const journal: Journal = { session, startedAt: new Date(STARTED_AT), events };
	return fileOf(journalFileName(journal), await journalFileText(journal));
}
