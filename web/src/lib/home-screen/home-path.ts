// What the home screen may ask the path of the levels (home-path.svelte), which the path gives
// through `bind:this`: written here, since ESLint doesn't read what a component exports, and
// svelte-check holds the component to it.

/** What the screen may ask the path. */
export interface PathReveal {
	/**
	 * Brings into sight the stone of the level numbered `number`, which the panel is choosing by
	 * the code of a level, before the robot goes there.
	 */
	reveal(number: number): void;
}
