import { afterEach, describe, expect, it } from 'vitest';
import { loadLanguage, t } from '#lib/i18n.ts';
import { cardTexts, dayText } from './card-texts.ts';
import { licenceOf } from './test-support.ts';

describe('the texts of the card', () => {
	afterEach(async () => {
		await loadLanguage('en');
	});

	it('say the day and the count of the levels of the licence', () => {
		expect(cardTexts(licenceOf())).toMatchObject({
			title: 'Robot driving licence',
			day: '21 January 2027',
			completed: '70 levels completed'
		});
	});

	it('write a day of one figure without a zero before it', () => {
		expect(dayText({ year: '2027', month: '08', day: '01' })).toBe('1 August 2027');
	});

	it('write the first of the month in French as French does, and it alone', async () => {
		await loadLanguage('fr');
		expect(t('licence-day', { day: 1, month: 'janvier', year: '2027' })).toBe('1er janvier 2027');
		expect(t('licence-day', { day: 21, month: 'janvier', year: '2027' })).toBe('21 janvier 2027');
	});
});
