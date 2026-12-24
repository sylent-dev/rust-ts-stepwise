// The menus of the level screen and of the sandbox (see Level screen in specs.md). A row arrives
// with the step that codes its command, never greyed before it (see roadmap.md).

import { t } from '#lib/i18n.ts';
import { MANUAL_TAB, manualPath } from '#lib/manual/manual-link.ts';
import type { Menu, MenuRow } from '#lib/shell/menus.ts';
import type { LevelCommand, LevelCommands } from './level-commands.ts';
import { speedChoices, type SpeedSetting } from './speeds.ts';

/**
 * Which level screen it is: the one of a level, or the sandbox, the level screen without goal.
 * Not the stable name of the sandbox (`SANDBOX` in levels/sandbox.ts), which happens to read the
 * same.
 */
export type LevelScreenKind = 'level' | 'sandbox';

const SEPARATOR: MenuRow = { kind: 'separator' };

/**
 * The menus of the header of a level, or of the sandbox. A row that runs a command takes it
 * from the commands of the screen, which the shortcuts read too; **Speed** offers the speeds of
 * `speed`, the setting as the screen reads it and chooses it.
 */
export function levelMenus(
	screen: LevelScreenKind,
	commands: LevelCommands,
	speed: SpeedSetting
): Menu[] {
	const command = (name: LevelCommand): MenuRow => ({ kind: 'command', command: commands[name] });
	const sandbox: MenuRow =
		screen === 'sandbox'
			? { kind: 'here', id: 'sandbox', label: t('screen-sandbox') }
			: { kind: 'link', id: 'sandbox', label: t('screen-sandbox'), to: 'sandbox' };
	// The sandbox has no goal, nor a level beside it.
	const level: MenuRow[] =
		screen === 'sandbox'
			? []
			: [command('goal'), SEPARATOR, command('previous-level'), command('next-level'), SEPARATOR];
	return [
		{
			id: 'level',
			name: t('menu-level'),
			rows: [
				...level,
				{ kind: 'link', id: 'all-levels', label: t('screen-home'), to: 'levels' },
				sandbox,
				SEPARATOR,
				command('restore-starting-code')
			]
		},
		{
			id: 'edit',
			name: t('menu-edit'),
			rows: [
				command('undo'),
				command('redo'),
				SEPARATOR,
				command('comment-lines'),
				command('move-line-up'),
				command('move-line-down'),
				SEPARATOR,
				command('commands'),
				SEPARATOR,
				command('toggle-breakpoint'),
				command('remove-all-breakpoints')
			]
		},
		{
			id: 'run',
			name: t('menu-run'),
			rows: [
				command('run'),
				command('step'),
				command('reset'),
				SEPARATOR,
				{ kind: 'choices', id: 'speed', label: t('speed-name'), choices: speedChoices(speed) }
			]
		},
		{
			id: 'help',
			name: t('menu-help'),
			rows: [
				command('look-up'),
				{
					kind: 'link',
					id: 'manual',
					label: t('menu-manual-tab'),
					// At its start, as the menu of a program opens its help.
					to: manualPath(),
					tab: MANUAL_TAB
				},
				SEPARATOR,
				command('legend-of-the-map'),
				command('keyboard-shortcuts'),
				SEPARATOR,
				command('about')
			]
		}
	];
}
