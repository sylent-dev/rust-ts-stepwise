// What the panel of the level chosen shows under its title (level-panel.svelte): the goal of a
// level open, with **Play**, or the level to finish first on a level locked, with **Locked**. One
// value, so that a goal never stands over **Locked**, nor **Play** under the level to finish.

export type PanelContent =
	| { readonly kind: 'open'; readonly goal: string }
	| { readonly kind: 'locked'; readonly toPlay: string };
