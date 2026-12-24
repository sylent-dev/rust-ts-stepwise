// The size of the texts of the card; the drawing itself is read from the file downloaded, in a real
// browser (e2e/licence.spec.ts).

import { describe, expect, it } from 'vitest';
import { fittingSize, type Ruler } from './card-drawing.ts';

/** What measures a text whose letters are each half as wide as the size of its font. */
function ruler(): Ruler {
	return {
		font: '',
		measureText(text) {
			const size = Number(/(\d+)px/.exec(this.font)?.[1]);
			return { width: (text.length * size) / 2 };
		}
	};
}

describe('the size of a text of the card', () => {
	const place = { size: 60, weight: 600, room: 300 };

	it('is the one of its place while the text fits in it', () => {
		expect(fittingSize(ruler(), 'Fredoka', '', place)).toBe(60);
		expect(fittingSize(ruler(), 'Fredoka', 'Ada', place)).toBe(60);
		expect(fittingSize(ruler(), 'Fredoka', 'a'.repeat(10), place)).toBe(60);
	});

	it('is smaller for a longer text, which then fills the room', () => {
		expect(fittingSize(ruler(), 'Fredoka', 'a'.repeat(20), place)).toBe(30);
		expect(fittingSize(ruler(), 'Fredoka', 'a'.repeat(40), place)).toBe(15);
	});

	it('is measured in the font of the text', () => {
		const pen = ruler();
		fittingSize(pen, 'Fredoka', 'Ada', place);
		expect(pen.font).toBe('600 60px Fredoka');
	});
});
