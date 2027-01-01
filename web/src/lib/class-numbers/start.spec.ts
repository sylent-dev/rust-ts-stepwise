import { describe, expect, it } from 'vitest';
import { startOf } from './start.ts';
import { journalOf } from './test-support.ts';

/** As many journals, each of its own session. */
function journals(count: number) {
	return Array.from({ length: count }, (_, session) => journalOf(session, []));
}

describe('the card of the page', () => {
	it('waits for files, then asks for more until three journals make a class', () => {
		expect(startOf({ journals: [], leftOut: [] })).toBe('waiting');
		expect(startOf({ journals: [], leftOut: ['changed'] })).toBe('none');
		expect(startOf({ journals: journals(1), leftOut: [] })).toBe('few');
		expect(startOf({ journals: journals(2), leftOut: ['no-journal'] })).toBe('few');
		expect(startOf({ journals: journals(3), leftOut: ['no-journal'] })).toBe('ready');
	});
});
