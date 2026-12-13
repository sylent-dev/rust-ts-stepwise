import { beforeAll, describe, expect, it } from 'vitest';
import { loadManual, type Section } from './manual.ts';
import { plainText } from './manual-section.ts';
import { shownFrom, type ShownText, wholeSection } from './shown-text.ts';

let commands: Section;

beforeAll(async () => {
	const manual = await loadManual();
	const found = manual.find((section) => section.name === 'commands');
	if (!found) throw new Error('no section commands');
	commands = found;
});

/** What a text shows, as words: where it starts, then the anchors of the parts after it. */
function read({ start, after }: ShownText): { start: string; after: string[] } {
	const parts = after.map((part) => part.anchor);
	switch (start.kind) {
		case 'section':
			return { start: 'section', after: parts };
		case 'part':
			return { start: `part ${plainText(start.part.title)}`, after: parts };
		case 'entry':
			return {
				start: `${start.part.anchor}: ${start.entries.map((entry) => entry.anchor).join(' ')}`,
				after: parts
			};
	}
}

describe('wholeSection', () => {
	it('starts at the title of the section, every part after it', () => {
		expect(read(wholeSection(commands.text))).toEqual({
			start: 'section',
			after: ['move', 'paint', 'carry', 'sense', 'write', 'colors']
		});
	});
});

describe('shownFrom', () => {
	it('starts at an entry, those after it in its part, then the parts after that one', () => {
		expect(read(shownFrom(commands.text, 'stop_painting'))).toEqual({
			start: 'paint: stop_painting start_erasing stop_erasing',
			after: ['carry', 'sense', 'write', 'colors']
		});
	});

	it('starts at the first entry of a part, without its heading', () => {
		expect(read(shownFrom(commands.text, 'forward'))).toEqual({
			start: 'move: forward turn_left turn_right',
			after: ['paint', 'carry', 'sense', 'write', 'colors']
		});
	});

	it('starts at an entry by another of its names', () => {
		expect(read(shownFrom(commands.text, 'left_is_clear')).start).toBe(
			'sense: front_is_clear here_is front_is item_here is_carrying is_painting'
		);
	});

	it('starts at the last entry of the section, nothing after it', () => {
		expect(read(shownFrom(commands.text, 'red'))).toEqual({ start: 'colors: red', after: [] });
	});

	it('starts at a part, with its heading, then the parts after it', () => {
		expect(read(shownFrom(commands.text, 'sense'))).toEqual({
			start: 'part Sense',
			after: ['write', 'colors']
		});
	});

	it('shows the whole section without an anchor, or for one that it doesn’t hold', () => {
		expect(read(shownFrom(commands.text, undefined)).start).toBe('section');
		expect(read(shownFrom(commands.text, 'repeat')).start).toBe('section');
	});
});
