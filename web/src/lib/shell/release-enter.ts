// Enter that acts once let go, on the button that holds the focus as a panel opens, or as a key
// held down moves it there: the action of a confirmation, **Next level** on the success panel,
// **Play** on the home screen once the code of a level has opened it, the two buttons of the licence,
// which its camera changes.

/** What the handlers read of a key: `KeyboardEvent` has it. */
export interface KeyPress {
	readonly key: string;
	readonly repeat: boolean;
	preventDefault(): void;
}

/** The handlers of the button, to spread on it as they are. */
export interface ReleasedEnter {
	readonly onfocus: () => void;
	readonly onkeydown: (event: KeyPress) => void;
	readonly onkeyup: (event: KeyPress) => void;
}

/**
 * Handlers that make Enter run `act` once let go, and only after it went down on the button
 * itself. A key held down repeats, and its repeats follow the focus: Enter held on the row of a
 * menu, or that ran the program, would reach the button, which has the focus as soon as the
 * panel opens, and act; Enter that acts at once, then stays down, would type its repeats in the
 * code, which gets the focus back. So Enter acts once let go, as Space does, and only after it
 * went down on the button. (A shortcut held down runs its command once, but for the edits that a
 * code editor repeats, `runsOn` in commands.ts, and Enter held down presses a button made of an
 * icon once; here, what can't be undone, or leaves the screen, waits for the key to be let go.)
 * A click acts too, by the button itself: the mouse, Space, a screen reader.
 */
export function releasedEnter(act: () => void): ReleasedEnter {
	/** Whether Enter went down on the button since it got the focus. */
	let pressed = false;
	return {
		onfocus: () => {
			pressed = false;
		},
		onkeydown: (event) => {
			if (event.key === 'Enter') {
				// The browser would act at once, at this press.
				event.preventDefault();
				if (!event.repeat) pressed = true;
			} else if (event.key === ' ' && event.repeat) {
				// Space acts once let go, after a press that went down on the button.
				event.preventDefault();
			}
		},
		onkeyup: (event) => {
			if (event.key !== 'Enter' || !pressed) return;
			pressed = false;
			act();
		}
	};
}
