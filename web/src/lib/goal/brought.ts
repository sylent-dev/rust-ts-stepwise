// What a level brings, as the column **New** of its goal shows it (see Goal in specs.md): the
// words of the language, as the core writes them (`forward()`), then the commands of the screen,
// each with its text and its keys, which the screen gives (see level-screen/new-commands.ts).

import type { Notion } from '#lib/core/core.ts';
import type { Shortcut } from '#lib/shell/commands.ts';

/** A command of the screen as the column shows it: its text, then its keys, if it has some. */
export interface BroughtCommand {
	/** Its name in a level file, which tells it apart from the others. */
	readonly name: string;
	readonly label: string;
	readonly keys?: Shortcut | undefined;
}

/** What a level brings, as the column shows it. */
export interface Brought {
	readonly words: readonly Notion[];
	readonly commands: readonly BroughtCommand[];
}
