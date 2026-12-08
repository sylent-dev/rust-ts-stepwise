import { describe, expect, it } from 'vitest';
import { wayBack } from './way-back.ts';

describe('the way back from the manual', () => {
	it('leads to the home screen, in the same tab, when no page of Stepwise opened it', () => {
		expect(wayBack(undefined)).toStrictEqual({ to: 'home', closes: false });
		expect(wayBack(null)).toStrictEqual({ to: 'home', closes: false });
	});

	it('closes the manual on the level or the sandbox of the tab that opened it', () => {
		expect(wayBack({ id: '/levels/[number]', params: { number: '18' } })).toStrictEqual({
			to: 'level',
			number: '18'
		});
		expect(wayBack({ id: '/sandbox', params: {} })).toStrictEqual({ to: 'sandbox' });
	});

	it('closes the manual on another page of Stepwise, never leaving two tabs of it', () => {
		expect(wayBack({ id: '/levels', params: {} })).toStrictEqual({ to: 'home', closes: true });
		expect(wayBack({ id: '/', params: {} })).toStrictEqual({ to: 'home', closes: true });
	});
});
