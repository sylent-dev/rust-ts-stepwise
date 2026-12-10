import { describe, expect, it } from 'vitest';
import { anchorInSection } from './section-link.ts';

const SITE = 'https://example.org/stepwise';
const SECTION = '/stepwise/manual/your-first-program';

/** A link that opens in the same tab. */
const to = (href: string) => ({ href, target: '' });

describe('a link to a place of the section shown', () => {
	it('gives its anchor, at the address of the section', () => {
		const shown = `${SITE}/manual/your-first-program`;
		expect(anchorInSection(to(`${shown}#comments`), shown, SECTION)).toBe('comments');
		expect(anchorInSection(to('#comments'), `${shown}#keys`, SECTION)).toBe('comments');
	});

	it('gives its anchor at the address of the manual, which shows the first section', () => {
		const shown = `${SITE}/manual`;
		const link = to(`${SITE}/manual/your-first-program#comments`);
		expect(anchorInSection(link, shown, SECTION)).toBe('comments');
		expect(anchorInSection(to(`${shown}#comments`), shown, SECTION)).toBe('comments');
	});

	it('gives an empty anchor for the section itself, its top, at either address', () => {
		const shown = `${SITE}/manual/your-first-program`;
		expect(anchorInSection(to(shown), `${shown}#comments`, SECTION)).toBe('');
		expect(
			anchorInSection(to(`${SITE}/manual/your-first-program`), `${SITE}/manual`, SECTION)
		).toBe('');
	});

	it('gives nothing for another section, another website or another tab', () => {
		const shown = `${SITE}/manual/your-first-program`;
		expect(anchorInSection(to(`${SITE}/manual/commands#forward`), shown, SECTION)).toBeUndefined();
		const away = 'https://example.com/stepwise/manual/your-first-program#comments';
		expect(anchorInSection(to(away), shown, SECTION)).toBeUndefined();
		const tab = { href: `${shown}#comments`, target: 'stepwise-manual' };
		expect(anchorInSection(tab, shown, SECTION)).toBeUndefined();
		expect(anchorInSection(to(`${SITE}/manual/commands`), shown, SECTION)).toBeUndefined();
		expect(anchorInSection(to(`${shown}?q=1#comments`), shown, SECTION)).toBeUndefined();
	});
});
