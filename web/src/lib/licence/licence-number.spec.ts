import { describe, expect, it } from 'vitest';
import { licenceNumber, machineLines } from './licence-number.ts';
import { licenceOf } from './test-support.ts';

describe('the number of a licence', () => {
	it('is the count of the levels, the initials and the day', () => {
		expect(licenceNumber(licenceOf('Camille Moreau'))).toBe('70-CM-210127');
	});

	it.each([
		['an accent', 'Élodie', 'E'],
		['a letter that no accent explains', 'Øyvind Œuvrard Łucja', 'OOL'],
		['small letters and a hyphen', 'jean-luc', 'JL'],
		['more than three words', 'Zoé-Françoise Lefèvre-Nuñez', 'ZFL'],
		['spaces around it', '  Ada  ', 'A'],
		['signs and figures', '~* R2 *~', 'R']
	])('takes the initials of a name with %s', (_, name, initials) => {
		expect(licenceNumber(licenceOf(name))).toBe(`70-${initials}-210127`);
	});

	it.each([
		['without a name', ''],
		['with a name in another alphabet', 'Анна'],
		['with a name of signs alone', '★ 42']
	])('has the initials of Stepwise %s', (_, name) => {
		expect(licenceNumber(licenceOf(name))).toBe('70-SW-210127');
	});
});

describe('the lines for the machines', () => {
	it('hold the name, then the counts and the day, filled up to one length', () => {
		expect(machineLines(licenceOf('Zoé-Françoise Lefèvre'))).toEqual([
			'R<STEPWISE<<ZOE<FRANCOISE<LEFEVRE<<<<<<<<',
			'70<LEVELS<<11<CHAPTERS<<2027<01<21<<<<<<<'
		]);
	});

	it('are filled up without a name', () => {
		expect(machineLines(licenceOf())[0]).toBe(`R<STEPWISE${'<'.repeat(31)}`);
	});

	it('cut a long name', () => {
		const [line] = machineLines(licenceOf('Maximilienne-Alexandrine de la Rochefouc'));
		expect(line).toBe('R<STEPWISE<<MAXIMILIENNE<ALEXANDRINE<DE<L');
		expect(line).toHaveLength(41);
	});
});
