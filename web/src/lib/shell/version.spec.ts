import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dayText } from '#lib/day.ts';
import { BUILD_DAY, VERSION } from './version.ts';

describe('the version', () => {
	it('is the one of the workspace', () => {
		const cargo = readFileSync(new URL('../../../../Cargo.toml', import.meta.url), 'utf8');
		expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
		expect(cargo).toContain(`[workspace.package]\nversion = "${VERSION}"\n`);
	});

	it('comes with the day of the build, which a sentence can write', () => {
		expect(dayText(BUILD_DAY)).toMatch(/^\d{1,2} \p{Lu}\p{Ll}+ \d{4}$/u);
	});
});
