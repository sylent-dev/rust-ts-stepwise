// The commands of a screen (see Level screen in specs.md): what the learner asks of the screen
// by a row of a menu or by a shortcut, later by a button and its tip: **Undo**, **Run**. Not the
// commands of the language, which the command menu lists (step 20). A command is written once,
// with its name, its shortcut, its state and what it runs: every place that shows it or hears it
// reads it here. Nothing here touches the page: the screen hears the keys (screen-shortcuts.svelte)
// and asks which command they name.

import type { IconName } from '#lib/icon-name.ts';
import { t } from '#lib/i18n.ts';
import type { Platform } from '#lib/platform.ts';

/**
 * A key that writes no character, named as a keyboard event names it (`key`). Tab is no shortcut
 * of a command, since it belongs to the code: the panel of the shortcuts shows it (Shift+Tab).
 */
export type NamedKey = 'ArrowUp' | 'ArrowDown' | 'Enter' | 'Tab' | 'F1' | 'F9' | 'F10';

/** The keys held with the key of a shortcut. */
interface Held {
	/**
	 * The key of the shortcuts: Ctrl, and Cmd on a computer of Apple; `'control'`, the key Ctrl
	 * itself on every computer, for Ctrl+Space alone: Cmd+Space opens Spotlight on a computer of
	 * Apple, and the page never hears it.
	 */
	ctrl?: true | 'control';
	/**
	 * Never written beside a sign or a digit: the keyboard decides whether writing it takes
	 * Shift (`:` alone on an AZERTY keyboard, with Shift on a QWERTY one), and a press is
	 * compared by the character it writes. A limit, read and not tried: with Cmd held, a
	 * computer of Apple gives the character of the key without Shift, so a sign that its
	 * keyboard writes with Shift isn't heard there (see docs/backlog.md).
	 */
	shift?: true;
	alt?: true;
}

/**
 * A shortcut: a key pressed while others are held. The key is the character that it writes, a
 * letter in lowercase (`z`, `:`), or the name of a key that writes none. So that a shortcut is
 * the same on every keyboard, the character is read, never the place of its key.
 */
export type Shortcut = Held & ({ character: string } | { key: NamedKey });

/**
 * A command of a screen. What changes with the screen (`enabled`, and the text of **Run**, which
 * follows the program) is a getter, read each time: a command is given as it is, never copied,
 * since a copy (`{ ...command }`) would keep the values of the moment.
 */
export interface ScreenCommand {
	/** Its name in the code, the same in every language: `undo`. */
	id: string;
	/**
	 * Its text, in a menu as on a tip. One command may change its text with what it does now
	 * (**Run**, **Pause**, **Resume**): what shows it reads it again.
	 */
	readonly label: string;
	/** Its shortcut, the one that the interface shows. */
	shortcut?: Shortcut;
	/** The shortcuts that run it too, shown nowhere: a habit from another editor. */
	alsoHeard?: readonly Shortcut[];
	/**
	 * Whether its shortcut held down runs it again at each repeat of the keyboard, as a code
	 * editor repeats **Undo**. Without it, a press runs the command once, however long it lasts:
	 * **Run** held down would start and pause the program many times a second.
	 */
	repeats?: true;
	/**
	 * Whether it edits the code, as a code editor does (**Undo**, **Comment lines**): in another
	 * text field that holds the keyboard, the search of the manual, its keys are left to that
	 * field, where they edit what is typed there (Ctrl+Z undoes in the field, never in the code).
	 */
	editsText?: true;
	/**
	 * Whether it can run now: a row greyed otherwise, and a shortcut that does nothing. It
	 * follows the state of the screen: what shows it reads it again.
	 */
	readonly enabled: boolean;
	run(): void;
}

/** What a shortcut reads of a keyboard event. */
export interface KeyPress {
	key: string;
	ctrlKey: boolean;
	shiftKey: boolean;
	altKey: boolean;
	metaKey: boolean;
	/** Whether the keyboard repeats a key held down, rather than tells a new press. */
	repeat: boolean;
}

/** Whether a character is the same in lowercase and in capitals: a sign, a digit. */
function hasNoCase(character: string): boolean {
	return character.toLowerCase() === character.toUpperCase();
}

/**
 * Whether the key of a shortcut is Cmd on this computer: the key of the shortcuts on a computer of
 * Apple, but for a shortcut that keeps the key Ctrl itself (Ctrl+Space).
 */
function isCmd(shortcut: Shortcut, platform: Platform): boolean {
	return platform === 'mac' && shortcut.ctrl !== 'control';
}

/** Whether a press of the keyboard is this shortcut, on this computer. */
function isPressed(shortcut: Shortcut, press: KeyPress, platform: Platform): boolean {
	// The key of the shortcuts of the other kind of computer names another shortcut. With Alt
	// too: AltGr, which writes `#`, is Ctrl and Alt for Windows.
	const [main, other] = isCmd(shortcut, platform)
		? [press.metaKey, press.ctrlKey]
		: [press.ctrlKey, press.metaKey];
	if (other || main !== (shortcut.ctrl !== undefined) || press.altKey !== (shortcut.alt ?? false)) {
		return false;
	}
	const shift = press.shiftKey === (shortcut.shift ?? false);
	if ('key' in shortcut) return press.key === shortcut.key && shift;
	// A letter comes in capitals with Shift, or with the capitals locked.
	if (press.key.toLowerCase() !== shortcut.character) return false;
	return hasNoCase(shortcut.character) || shift;
}

/**
 * The command that a press of the keyboard names, by its shortcut or by one of those that it
 * also hears; `undefined` for a press that is no shortcut of the screen. A command that can't
 * run now is still given: its shortcut stays the one of the screen, and never reaches the
 * browser.
 */
export function commandFor(
	press: KeyPress,
	commands: readonly ScreenCommand[],
	platform: Platform
): ScreenCommand | undefined {
	return commands.find(({ shortcut, alsoHeard = [] }) =>
		[...(shortcut ? [shortcut] : []), ...alsoHeard].some((heard) =>
			isPressed(heard, press, platform)
		)
	);
}

/**
 * Whether a press runs the command that it names: one that can run now, and at the repeat of a
 * key held down, one made to be repeated. The shortcut stays the one of the screen all the same:
 * the listener keeps it from the browser whether the command runs or not.
 */
export function runsOn(press: KeyPress, command: ScreenCommand): boolean {
	return command.enabled && (!press.repeat || command.repeats === true);
}

/** The keys that a shortcut names by a word, which a language may write its own way. */
export const KEY_NAMES = [
	'ctrl',
	'cmd',
	'shift',
	'alt',
	'enter',
	'tab',
	'space',
	'escape'
] as const;

/** A key named by a word. */
export type KeyName = (typeof KEY_NAMES)[number];

/** The name of the message that holds the name of a key: `key-ctrl`. */
export function keyMessage(key: KeyName): string {
	return `key-${key}`;
}

/**
 * A key of a shortcut as the interface shows it: its name or its character, or a drawing, with
 * the character that a screen reader reads in its place (`↑`, which it says as an arrow).
 */
export type KeyPart = { text: string } | { icon: IconName; spoken: string };

/**
 * How a key without a character is shown. An arrow is drawn, as the one printed on the key: the
 * character `↑` reads as a circumflex accent in a small text, but a screen reader says it as an
 * arrow. Enter and Tab have their names in each language, and a function key is written as it
 * is printed.
 */
function namedKey(key: NamedKey): KeyPart {
	switch (key) {
		case 'ArrowUp':
			return { icon: 'arrow-up', spoken: '↑' };
		case 'ArrowDown':
			return { icon: 'arrow-down', spoken: '↓' };
		case 'Enter':
			return { text: t(keyMessage('enter')) };
		case 'Tab':
			return { text: t(keyMessage('tab')) };
		case 'F1':
		case 'F9':
		case 'F10':
			return { text: key };
	}
}

/** How a key that writes a character is shown: the space by its name, any other in capitals. */
function characterKey(character: string): KeyPart {
	return { text: character === ' ' ? t(keyMessage('space')) : character.toUpperCase() };
}

/** A key held with the key of a shortcut, by its name. */
type HeldKey = Extract<KeyName, 'ctrl' | 'cmd' | 'shift' | 'alt'>;

/** The keys held for a shortcut on this computer, in the order they are said: Ctrl, Shift, Alt. */
function heldKeys(shortcut: Shortcut, platform: Platform): HeldKey[] {
	const held: HeldKey[] = [];
	if (shortcut.ctrl) held.push(isCmd(shortcut, platform) ? 'cmd' : 'ctrl');
	if (shortcut.shift) held.push('shift');
	if (shortcut.alt) held.push('alt');
	return held;
}

/**
 * A shortcut as the interface shows it, key by key, the held ones first: Ctrl, Shift, Z. The
 * interface writes a `+` between two keys.
 */
export function keyParts(shortcut: Shortcut, platform: Platform): KeyPart[] {
	return [
		...heldKeys(shortcut, platform).map((key) => ({ text: t(keyMessage(key)) })),
		'key' in shortcut ? namedKey(shortcut.key) : characterKey(shortcut.character)
	];
}

/** How a screen reader is told each held key (`aria-keyshortcuts`). */
const SPOKEN_KEYS = {
	ctrl: 'Control',
	cmd: 'Meta',
	shift: 'Shift',
	alt: 'Alt'
} satisfies Record<HeldKey, string>;

/** A key that writes a character, as `aria-keyshortcuts` names it: `Space`, `Z`. */
function spokenCharacter(character: string): string {
	return character === ' ' ? 'Space' : character.toUpperCase();
}

/**
 * A shortcut as a screen reader is told it (`aria-keyshortcuts`): the names of the keys as a
 * keyboard event gives them, in English whatever the language, `Control+Z`.
 */
export function spokenShortcut(shortcut: Shortcut, platform: Platform): string {
	return [
		...heldKeys(shortcut, platform).map((key) => SPOKEN_KEYS[key]),
		'key' in shortcut ? shortcut.key : spokenCharacter(shortcut.character)
	].join('+');
}
