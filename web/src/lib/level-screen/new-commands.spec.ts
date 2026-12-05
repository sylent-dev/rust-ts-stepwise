import { describe, expect, it } from 'vitest';
import type { Shortcut } from '#lib/shell/commands.ts';
import { isNewCommand, NEW_COMMAND_NAMES, newCommandRows } from './new-commands.ts';

/** The keys of a few rows of the panel of the shortcuts, by their names. */
const KEYS = new Map<string, Shortcut>([
	['run', { key: 'Enter', ctrl: true }],
	['reset', { key: 'Enter', ctrl: true, shift: true }],
	['move-line-up', { key: 'ArrowUp', alt: true }]
]);

describe('newCommandRows', () => {
	it('gives each command its text and the keys of its row, in their order', () => {
		expect(newCommandRows(['move-line-up', 'run'], KEYS)).toEqual([
			{ name: 'move-line-up', label: 'Move line up', keys: { key: 'ArrowUp', alt: true } },
			{ name: 'run', label: 'Run', keys: { key: 'Enter', ctrl: true } }
		]);
	});

	it('gives Pause the keys of Run, which it is while the program runs', () => {
		expect(newCommandRows(['pause', 'reset'], KEYS)).toEqual([
			{ name: 'pause', label: 'Pause', keys: { key: 'Enter', ctrl: true } },
			{ name: 'reset', label: 'Reset', keys: { key: 'Enter', ctrl: true, shift: true } }
		]);
	});

	it('gives Speed and the panel Variables their names alone, having no keys', () => {
		expect(newCommandRows(['speed', 'variables'], KEYS)).toEqual([
			{ name: 'speed', label: 'Speed', keys: undefined },
			{ name: 'variables', label: 'Variables', keys: undefined }
		]);
	});
});

describe('isNewCommand', () => {
	it('knows every command that a level may bring', () => {
		expect(NEW_COMMAND_NAMES.length).toBeGreaterThan(0);
		for (const name of NEW_COMMAND_NAMES) expect(isNewCommand(name)).toBe(true);
	});

	it('refuses another name, one that every object has included', () => {
		for (const name of ['', 'Run', 'resume', 'undo', 'toString', '__proto__', 'constructor']) {
			expect(isNewCommand(name)).toBe(false);
		}
	});
});
