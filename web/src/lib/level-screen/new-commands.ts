// The commands of the screen that a level may bring, which the column **New** of its goal lists
// after the words of the language (see Goal in specs.md): each by the name that a level file gives
// it, with its text, as its row of a menu names it, and the row of the panel **Keyboard
// shortcuts** whose keys it shows, as this computer names them. The core checks the form of these
// names alone (see Level::new_commands); the list here is the one that knows them, and a test
// holds that every level brings only names of it.

import type { BroughtCommand } from '#lib/goal/brought.ts';
import { t } from '#lib/i18n.ts';
import type { Shortcut } from '#lib/shell/commands.ts';
import { commandMessage } from './level-commands.ts';

/**
 * How the column shows a command: its text, read when the column is drawn, and the row of its
 * keys, if any.
 */
interface Shown {
	readonly label: () => string;
	readonly row?: string;
}

/**
 * The commands that a level may bring, by their names in a level file. **Pause** is **Run** while
 * the program runs, with its keys; **Speed** and the panel **Variables** have none.
 */
const NEW_COMMANDS = {
	run: { label: () => t(commandMessage('run')), row: 'run' },
	pause: { label: () => t(commandMessage('pause')), row: 'run' },
	reset: { label: () => t(commandMessage('reset')), row: 'reset' },
	step: { label: () => t(commandMessage('step')), row: 'step' },
	speed: { label: () => t('speed-name') },
	variables: { label: () => t('variables-name') },
	'toggle-breakpoint': {
		label: () => t(commandMessage('toggle-breakpoint')),
		row: 'toggle-breakpoint'
	},
	'indent-lines': { label: () => t('shortcuts-indent-lines'), row: 'indent-lines' },
	'unindent-lines': { label: () => t('shortcuts-unindent-lines'), row: 'unindent-lines' },
	'move-line-up': { label: () => t(commandMessage('move-line-up')), row: 'move-line-up' },
	'move-line-down': { label: () => t(commandMessage('move-line-down')), row: 'move-line-down' },
	commands: { label: () => t(commandMessage('commands')), row: 'commands' }
} as const satisfies Record<string, Shown>;

/** A command of the screen that a level may bring, by its name in a level file. */
export type NewCommand = keyof typeof NEW_COMMANDS;

/** Whether `name`, as a level file writes it, names a command that a level may bring. */
export function isNewCommand(name: string): name is NewCommand {
	return Object.hasOwn(NEW_COMMANDS, name);
}

/** Every command that a level may bring, by its name in a level file. */
export const NEW_COMMAND_NAMES: readonly NewCommand[] =
	Object.keys(NEW_COMMANDS).filter(isNewCommand);

/**
 * The commands `commands` as the column shows them, in their order: the keys of each by the name
 * of its row, from `keys` (see rowKeys in shell/shortcuts.ts).
 */
export function newCommandRows(
	commands: readonly NewCommand[],
	keys: ReadonlyMap<string, Shortcut>
): BroughtCommand[] {
	return commands.map((name) => {
		const shown: Shown = NEW_COMMANDS[name];
		return {
			name,
			label: shown.label(),
			keys: shown.row === undefined ? undefined : keys.get(shown.row)
		};
	});
}
