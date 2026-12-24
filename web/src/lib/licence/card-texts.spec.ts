import { describe, expect, it } from 'vitest';
import { cardTexts } from './card-texts.ts';
import { licenceOf } from './test-support.ts';

describe('the texts of the card', () => {
	it('say the day and the count of the levels of the licence', () => {
		expect(cardTexts(licenceOf())).toMatchObject({
			title: 'Robot driving licence',
			day: '21 January 2027',
			completed: '70 levels completed'
		});
	});
});
