// The panel of the keyboard shortcuts of the level screen and of the sandbox (see Level screen
// in specs.md): the shortcuts of its commands, grouped under **Run**, **Manual** and **Edit**, with
// the keys of the code that are no command. A row arrives with the step that makes its keys work,
// as a row of a menu does: **Commands** at step 20, the group **Manual** at step 22f1, with F1,
// its row **Look up with the mouse** at step 22f2.

import { t } from '#lib/i18n.ts';
import type { Platform } from '#lib/platform.ts';
import { keyMessage, type Shortcut } from '#lib/shell/commands.ts';
import { commandRow, rowKeys, type ShortcutColumns } from '#lib/shell/shortcuts.ts';
import { type CommandTarget, levelCommands, type LevelCommands } from './level-commands.ts';

/**
 * The groups of the panel, **Run** then **Manual** on the left, **Edit** on the right, as in the
 * mock-up. Each row of a command says its text, as its row of a menu does; **Run**, whose text
 * follows the program, says the three. Ctrl+click on a word of the code follows it, Cmd+click on
 * a computer of Apple (`editor/code-links.ts`); Tab and Shift+Tab indent and unindent the lines
 * (`editor/typing.ts`), and Escape, then Tab, leaves the code, as CodeMirror lets it while no key
 * of the editor takes Escape: keys of the editor, which the screen doesn't hear. The keys pressed
 * with a click or one after the other are written as a sentence, in the names of the keys of this
 * computer (`platform`).
 */
export function levelShortcuts(commands: LevelCommands, platform: Platform): ShortcutColumns {
	return [
		[
			{
				id: 'run',
				title: t('shortcuts-group-run'),
				rows: [
					...commandRow(commands.run, t('shortcuts-run')),
					...commandRow(commands.step),
					...commandRow(commands.reset),
					...commandRow(commands['toggle-breakpoint'])
				]
			},
			{
				id: 'manual',
				title: t('shortcuts-group-manual'),
				rows: [
					...commandRow(commands['look-up']),
					{
						id: 'look-up-with-the-mouse',
						label: t('shortcuts-look-up-with-the-mouse'),
						keys: t('shortcuts-look-up-with-the-mouse-keys', {
							held: t(keyMessage(platform === 'mac' ? 'cmd' : 'ctrl'))
						})
					}
				]
			}
		],
		[
			{
				id: 'edit',
				title: t('shortcuts-group-edit'),
				rows: [
					...commandRow(commands.undo),
					...commandRow(commands.redo),
					{ id: 'indent-lines', label: t('shortcuts-indent-lines'), keys: { key: 'Tab' } },
					{
						id: 'unindent-lines',
						label: t('shortcuts-unindent-lines'),
						keys: { key: 'Tab', shift: true }
					},
					...commandRow(commands['comment-lines']),
					...commandRow(commands['move-line-up']),
					...commandRow(commands['move-line-down']),
					...commandRow(commands.commands),
					{
						id: 'leave-editor',
						label: t('shortcuts-leave-editor'),
						keys: t('shortcuts-leave-editor-keys')
					}
				]
			}
		]
	];
}

/** A screen that the commands act on, which has nothing: only their keys are read. */
const NO_SCREEN: CommandTarget = {
	hasGoal: () => false,
	showGoal: () => undefined,
	canGoTo: () => false,
	goTo: () => undefined,
	editing: () => undefined,
	canRestore: () => false,
	confirmRestore: () => undefined,
	program: () => undefined,
	hasLegend: () => false,
	lookUp: () => undefined,
	showLegend: () => undefined,
	showShortcuts: () => undefined,
	canOpenCommands: () => false,
	toggleCommands: () => undefined
};

/**
 * The keys of the rows of the panel by the name of their row, as this computer names them, for a
 * goal shown away from the level screen: the panel of the home screen draws the shortcuts that it
 * names as the bubble of the goal does (`[[move-line-up]]`).
 */
export function levelShortcutKeys(platform: Platform): ReadonlyMap<string, Shortcut> {
	return rowKeys(levelShortcuts(levelCommands(NO_SCREEN, platform), platform));
}
