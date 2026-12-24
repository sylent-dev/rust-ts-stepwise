import { afterEach, describe, expect, it } from 'vitest';
import { dayText } from './day.ts';
import { loadLanguage, t } from './i18n.ts';

describe('dayText', () => {
	afterEach(async () => {
		await loadLanguage('en');
	});

	it('writes a day of one figure without a zero before it', () => {
		expect(dayText({ year: '2027', month: '08', day: '01' })).toBe('1 August 2027');
	});

	it('writes the first of the month in French as French does, and it alone', async () => {
		await loadLanguage('fr');
		expect(t('app-day', { day: 1, month: 'janvier', year: '2027' })).toBe('1er janvier 2027');
		expect(t('app-day', { day: 21, month: 'janvier', year: '2027' })).toBe('21 janvier 2027');
	});
});
