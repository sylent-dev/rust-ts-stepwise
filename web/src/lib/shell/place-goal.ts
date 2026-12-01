// The goal of a level as the place of the level in the header opens it (place.svelte).

/** The goal of a level, which the place of the level opens. */
export interface PlaceGoal {
	/** Whether its bubble shows. */
	readonly open: boolean;
	/** The id of its bubble. */
	readonly bubble: string;
	/**
	 * Opens the bubble, or closes it when it is open: `byKeys` when the keyboard pressed the title,
	 * so that the bubble takes the keyboard.
	 */
	toggle(byKeys: boolean): void;
}
