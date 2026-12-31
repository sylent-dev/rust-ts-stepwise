import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { eventOf, isFull, type Journal, MOST_EVENTS, newJournal, withEvents } from './journal.ts';

/** A journal of `count` events, each its place in the list. */
function journalOf(count: number): Journal {
	return {
		session: 'a7f3c29e51b04d68',
		startedAt: new Date('2027-01-21T13:02:00.000Z'),
		events: Array.from({ length: count }, (_, place) => place)
	};
}

describe('an event of the journal', () => {
	beforeEach(() => {
		vi.useFakeTimers({ now: new Date('2027-01-21T13:04:10.120Z') });
	});
	afterEach(() => {
		vi.useRealTimers();
	});

	it('is what happens, with an identifier and its time in UTC, as the file writes them', () => {
		const event = eventOf({ type: 'level-opened', level: 'first-steps' });
		expect(event.id).toMatch(/^[0-9a-f]{8}$/);
		expect(JSON.parse(JSON.stringify(event))).toEqual({
			id: event.id,
			at: '2027-01-21T13:04:10.120Z',
			type: 'level-opened',
			level: 'first-steps'
		});
	});

	it('has an identifier of its own, two events of the same instant too', () => {
		const ids = Array.from({ length: 50 }, () => eventOf({ type: 'manual-opened', in: 'tab' }).id);
		expect(new Set(ids).size).toBe(ids.length);
	});
});

describe('the journal', () => {
	it('starts empty, under an identifier of its own', () => {
		const [one, other] = [newJournal(), newJournal()];
		expect(one.session).toMatch(/^[0-9a-f]{16}$/);
		expect(one.session).not.toBe(other.session);
		expect(one.events).toEqual([]);
	});

	it('adds events after its own', () => {
		expect(withEvents(journalOf(2), ['new', 'newer']).events).toEqual([0, 1, 'new', 'newer']);
	});

	it('is full at the most events that it holds, and keeps the first ones', () => {
		const almost = journalOf(MOST_EVENTS - 1);
		expect(isFull(almost)).toBe(false);
		const full = withEvents(almost, ['last', 'too late']);
		expect(isFull(full)).toBe(true);
		expect(full.events).toHaveLength(MOST_EVENTS);
		expect(full.events.at(-1)).toBe('last');
	});
});
