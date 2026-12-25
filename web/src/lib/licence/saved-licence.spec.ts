import { describe, expect, it } from 'vitest';
import { storeWith } from '#lib/storage/test-support.ts';
import { LONGEST_NAME } from './licence.ts';
import { forgetLicence, LICENCE_KEY, loadLicence, saveLicence } from './saved-licence.ts';
import { licenceOf } from './test-support.ts';

/** What a browser holds for a licence, one field replaced or added by `field`. */
function saved(field: object = {}): string {
	const fields = { earned: '2027-01-21', levels: 70, chapters: 11, name: 'Camille' };
	return JSON.stringify({ ...fields, ...field, version: 1 });
}

describe('the licence saved', () => {
	it('is under the key of the licence', () => {
		expect(LICENCE_KEY).toBe('stepwise.licence');
	});

	it('is nothing before it is earned', () => {
		expect(loadLicence(storeWith(LICENCE_KEY).store)).toBeUndefined();
	});

	it('comes back as it was saved, its day in the order of a sort', () => {
		const { store, held } = storeWith(LICENCE_KEY);
		saveLicence(store, licenceOf('Camille'));
		expect(loadLicence(store)).toEqual(licenceOf('Camille'));
		expect(held[LICENCE_KEY]).toBe(saved());
	});

	it('is cleared with its name', () => {
		const { store, held } = storeWith(LICENCE_KEY, saved());
		forgetLicence(store);
		expect(held).toEqual({});
	});

	it.each([
		['damaged', '{"earned":"2027-01-'],
		['of another version', saved().replace('"version":1', '"version":2')],
		['without its day', saved({ earned: undefined })],
		['with a day that is not one', saved({ earned: '2027-13-01' })],
		['with a day that is a number', saved({ earned: 20270121 })],
		['with a count that is not one', saved({ levels: 'all' })],
		['with a count of nothing', saved({ chapters: 0 })],
		['with a count that is not whole', saved({ levels: 69.5 })]
	])('is nothing when it can’t be read: %s', (_, value) => {
		expect(loadLicence(storeWith(LICENCE_KEY, value).store)).toBeUndefined();
	});

	it('has no name when its name can’t be read', () => {
		const { store } = storeWith(LICENCE_KEY, saved({ name: 42 }));
		expect(loadLicence(store)).toEqual(licenceOf());
	});

	it('cuts a name longer than the field takes', () => {
		const { store } = storeWith(LICENCE_KEY, saved({ name: 'a'.repeat(200) }));
		expect(loadLicence(store)?.name).toBe('a'.repeat(LONGEST_NAME));
	});
});
