import { beforeAll, describe, expect, it } from 'vitest';
import { loadTestCore } from '#lib/core/test-support.ts';
import { editorSetup } from '#lib/editor/setup.ts';
import { stateOf, takes } from '#lib/editor/test-support.ts';
import { findMessage } from '#lib/i18n.ts';
import {
	LEVEL_FILE_NAMES,
	LEVEL_PARTS,
	levelMessage,
	OPTIONAL_LEVEL_PARTS
} from '#lib/levels/levels.ts';
import type { Platform } from '#lib/platform.ts';
import { keyParts } from '#lib/shell/commands.ts';
import { rowKeys, type ShortcutRow } from '#lib/shell/shortcuts.ts';
import { textMarks } from '#lib/shell/text-marks.ts';
import { editorNotes } from './editor-notes.ts';
import { LEVEL_COMMANDS, levelCommands } from './level-commands.ts';
import { levelShortcutKeys, levelShortcuts } from './level-shortcuts.ts';
import { NEW_COMMAND_NAMES, newCommandRows } from './new-commands.ts';
import { editorFor, programFor, screenWith } from './test-support.ts';

/** A row as the panel shows it: its text, then its keys, an arrow by the name of its icon. */
function shown({ label, keys }: ShortcutRow, platform: Platform = 'other'): string {
	const written =
		typeof keys === 'string'
			? keys
			: keyParts(keys, platform)
					.map((part) => ('icon' in part ? part.icon : part.text))
					.join('+');
	return `${label}: ${written}`;
}

/** The groups of the panel, column by column, each with its rows as the panel shows them. */
function panel(platform: Platform = 'other', screen = screenWith()) {
	return levelShortcuts(levelCommands(screen, platform), platform).map((column) =>
		column.map(({ title, rows }) => [title, ...rows.map((row) => shown(row, platform))])
	);
}

describe('levelShortcuts', () => {
	it('lists the shortcuts under Run and Manual on the left and Edit on the right, as the menus name them', () => {
		expect(panel()).toEqual([
			[
				[
					'Run',
					'Run, Pause, Resume: Ctrl+Enter',
					'Step: F10',
					'Reset: Ctrl+Shift+Enter',
					'Toggle breakpoint: F9'
				],
				['Manual', 'Look up in the manual: F1', 'Look up with the mouse: Ctrl+click']
			],
			[
				[
					'Edit',
					'Undo: Ctrl+Z',
					'Redo: Ctrl+Y',
					'Indent lines: Tab',
					'Unindent lines: Shift+Tab',
					'Comment lines: Ctrl+:',
					'Move line up: Alt+arrow-up',
					'Move line down: Alt+arrow-down',
					'Commands: Ctrl+Space',
					'Leave the editor: Esc, then Tab'
				]
			]
		]);
	});

	it('names Cmd on a computer of Apple, with a click too, and its own shortcut for Redo', () => {
		expect(panel('mac')).toEqual([
			[
				[
					'Run',
					'Run, Pause, Resume: Cmd+Enter',
					'Step: F10',
					'Reset: Cmd+Shift+Enter',
					'Toggle breakpoint: F9'
				],
				['Manual', 'Look up in the manual: F1', 'Look up with the mouse: Cmd+click']
			],
			[
				[
					'Edit',
					'Undo: Cmd+Z',
					'Redo: Cmd+Shift+Z',
					'Indent lines: Tab',
					'Unindent lines: Shift+Tab',
					'Comment lines: Cmd+:',
					'Move line up: Alt+arrow-up',
					'Move line down: Alt+arrow-down',
					'Commands: Ctrl+Space',
					'Leave the editor: Esc, then Tab'
				]
			]
		]);
	});

	it('names Run by its three texts, whatever the program does now', () => {
		const paused = screenWith(
			() => editorFor(),
			false,
			() => programFor('resume')
		);

		expect(panel('other', paused)).toEqual(panel());
	});

	it('lists every command that has a shortcut, once', () => {
		const commands = levelCommands(screenWith(), 'other');
		const listed = levelShortcuts(commands, 'other')
			.flat()
			.flatMap(({ rows }) => rows.map(({ id }) => id));

		expect(listed).toEqual([...new Set(listed)]);
		expect(LEVEL_COMMANDS.filter((name) => commands[name].shortcut)).toEqual(
			LEVEL_COMMANDS.filter((name) => listed.includes(name))
		);
	});

	describe('the keys of the code', () => {
		// The editor asks the core what its code is, and checks it, as soon as it is made.
		beforeAll(loadTestCore);

		it('are taken by the editor as the panel lists them, without a command', () => {
			const code = stateOf('forward()|\n', editorSetup('Your code', editorNotes()));

			// Tab and Shift+Tab indent and unindent the lines.
			expect([takes(code, 'Tab'), takes(code, 'Tab', true)]).toEqual([true, true]);
			// Escape, then Tab, leaves the code: CodeMirror lets Tab go to the browser for a
			// moment after an Escape that no key of the editor took.
			expect(takes(code, 'Escape')).toBe(false);
		});
	});
});

describe('rowKeys', () => {
	it('gives the keys of each row of the panel by its name, but those written as a sentence', () => {
		const keys = rowKeys(levelShortcuts(levelCommands(screenWith(), 'other'), 'other'));

		expect(keys.get('move-line-up')).toEqual({ key: 'ArrowUp', alt: true });
		expect(keys.get('unindent-lines')).toEqual({ key: 'Tab', shift: true });
		expect(keys.get('run')).toEqual({ key: 'Enter', ctrl: true });
		expect(keys.has('leave-editor')).toBe(false);
	});

	it('are the same away from the level screen, for the goal on the home screen', () => {
		for (const platform of ['other', 'mac', 'chromeos'] as const satisfies readonly Platform[]) {
			expect(levelShortcutKeys(platform)).toStrictEqual(
				rowKeys(levelShortcuts(levelCommands(screenWith(), platform), platform))
			);
		}
	});
});

describe('the shortcuts that the texts of the levels name', () => {
	const keys = rowKeys(levelShortcuts(levelCommands(screenWith(), 'other'), 'other'));
	/** Each shortcut that a text names, with the name of its message. */
	const named = LEVEL_FILE_NAMES.flatMap((name) =>
		[...LEVEL_PARTS, ...OPTIONAL_LEVEL_PARTS].flatMap((part) => {
			const id = levelMessage(name, part);
			return textMarks(findMessage(id) ?? '').flatMap((mark) =>
				mark.kind === 'shortcut' ? [{ id, row: mark.id }] : []
			);
		})
	);

	// Without them, the test below would hold none, and pass.
	it('are found in the texts', () => {
		expect(named.length).toBeGreaterThan(0);
	});

	it.each(named)('$id names $row, a row of the panel with its keys', ({ row }) => {
		expect(keys.get(row)).toBeDefined();
	});
});

describe('the commands that a level may bring', () => {
	const keys = rowKeys(levelShortcuts(levelCommands(screenWith(), 'other'), 'other'));

	// The column New shows the keys of a command under its name: each finds them in the panel,
	// but those that have none.
	it('find their keys in the panel, but Speed and the panel Variables', () => {
		const rows = newCommandRows(NEW_COMMAND_NAMES, keys);
		expect(rows.filter(({ keys }) => keys === undefined).map(({ name }) => name)).toEqual([
			'speed',
			'variables'
		]);
	});
});
