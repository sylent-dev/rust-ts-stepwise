import { afterEach, describe, expect, it } from 'vitest';
import { loadLanguage, t } from '#lib/i18n.ts';
import { startedText } from './started-text.ts';

describe('when the journal started', () => {
	afterEach(async () => {
		await loadLanguage('en');
	});

	it('is its time alone on the same day, with its hours from 00 to 23', () => {
		const now = new Date(2027, 0, 21, 16, 30);
		expect(startedText(new Date(2027, 0, 21, 14, 2), now)).toBe('started at 14:02');
		expect(startedText(new Date(2027, 0, 21, 0, 5), now)).toBe('started at 00:05');
	});

	it('has its day once midnight has passed, the same time a year later too', () => {
		const started = new Date(2027, 0, 21, 14, 2);
		const text = 'started on 21 January 2027 at 14:02';
		expect(startedText(started, new Date(2027, 0, 22, 0, 1))).toBe(text);
		expect(startedText(started, new Date(2028, 0, 21, 14, 2))).toBe(text);
	});

	it('is a sentence of its own in French', async () => {
		await loadLanguage('fr');
		expect(t('journal-started-day', { day: '21 janvier 2027', time: '14:02' })).toBe(
			'démarré le 21 janvier 2027 à 14:02'
		);
	});
});
