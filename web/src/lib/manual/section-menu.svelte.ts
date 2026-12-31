// Which section of the list of the drawer shows the menu of its parts, once the list is folded into
// its pictures (see Manual in specs.md): the one under the pointer, or the one that the keyboard
// is on. The component draws it (manual-index.svelte) and tells what the pointer and the keyboard do.

import type { SectionName } from './manual.ts';

/**
 * How long the pointer rests on a picture reached on its way to the right before the menu of that
 * picture takes the place of the one shown, in milliseconds: long enough to cross it, too short to
 * be waited for (tuned on the mock-up).
 */
export const REST = 120;

export class SectionMenu {
	/** The section whose menu shows, if any. */
	shown = $state<SectionName>();

	/** Whether that menu takes the place of another one, at once, rather than slide in. */
	swaps = $state(false);

	/**
	 * The section chosen last, while the pointer is still on it: its text has just come, so its menu
	 * waits until the pointer has gone to another one, or away.
	 */
	#chosen: SectionName | undefined;

	/** Where the pointer was, from the left edge of the window. */
	#x = 0;

	#resting: ReturnType<typeof setTimeout> | undefined;

	/**
	 * The pointer moves over the picture of `section`, or over its menu, at `x` from the left. One
	 * that goes to the right is on its way to the menu shown, across the pictures under its own:
	 * they wait until it rests, or their menus would take the place of the one that it goes to.
	 */
	point(section: SectionName, x: number): void {
		const toTheMenu = x > this.#x && this.shown !== undefined;
		this.#x = x;
		clearTimeout(this.#resting);
		if (section === this.#chosen || section === this.shown) return;
		this.#chosen = undefined;
		if (toTheMenu) {
			this.#resting = setTimeout(() => {
				this.show(section);
			}, REST);
		} else this.show(section);
	}

	/** The menu of `section` shows: in place of the one shown, if any. */
	show(section: SectionName): void {
		clearTimeout(this.#resting);
		if (section === this.shown) return;
		this.swaps = this.shown !== undefined;
		this.shown = section;
	}

	/** The pointer comes to the list: a section chosen before, from the keyboard, holds no menu back. */
	enter(): void {
		this.#chosen = undefined;
	}

	/** The pointer leaves the pictures and their menus: the menu goes. */
	leave(): void {
		this.#chosen = undefined;
		this.close();
	}

	/** `section`, or a part of it, is chosen: the menu goes, and doesn't come back at once. */
	choose(section: SectionName): void {
		this.#chosen = section;
		this.close();
	}

	/**
	 * The menu goes: the keyboard leaves the list, as for the text of the section chosen, or the
	 * list shows whole.
	 */
	close(): void {
		clearTimeout(this.#resting);
		this.swaps = false;
		this.shown = undefined;
	}
}
