<!-- A shortcut beside its command (see Level screen in specs.md): its keys as this computer
     names them, a `+` between two of them, an arrow drawn as the one printed on its key. Beside a
     command, it is written for the eyes: what shows the command gives the shortcut to a screen
     reader itself (`aria-keyshortcuts`, `spokenShortcut`). In the panel of the shortcuts, where
     it is what a row says, a screen reader reads it, an arrow by its character, and keys pressed
     one after the other are a sentence (`Esc, then Tab`). Under a command in the column **New** of
     a goal, each key stands on its cap, in the colors of that dark side, and a screen reader reads
     them with the command (see Code in a message in docs/design-system.md). -->
<script lang="ts">
	import Icon from '#lib/icon.svelte';
	import { currentPlatform } from '#lib/platform.ts';
	import { type KeyPart, keyParts, type Shortcut } from './commands.ts';

	type Props = {
		/** Whether a screen reader reads it: where nothing else tells it the shortcut. */
		spoken?: boolean;
	} & (
		| {
				/** A shortcut, or keys pressed one after the other, written as a sentence. */
				shortcut: Shortcut | string;
				caps?: false;
		  }
		| {
				shortcut: Shortcut;
				/**
				 * Each key on its cap, under a command in the column **New** of a goal, on its dark side,
				 * rather than beside it: a cap holds a key.
				 */
				caps: true;
		  }
	);

	let { shortcut, spoken = false, caps = false }: Props = $props();

	const parts = $derived<KeyPart[]>(
		typeof shortcut === 'string' ? [{ text: shortcut }] : keyParts(shortcut, currentPlatform())
	);
</script>

<!-- Each key and each `+` in an element of its own: a row lays them out side by side, and no
     space of this markup is drawn between two of them. -->
<kbd class:caps aria-hidden={spoken ? undefined : 'true'}>
	{#each parts as part, index (index)}
		{#if index > 0}
			<span class="plus">+</span>
		{/if}
		{#if 'icon' in part}
			<span role="img" aria-label={part.spoken}><Icon name={part.icon} size={13} /></span>
		{:else}
			<span>{part.text}</span>
		{/if}
	{/each}
</kbd>

<style>
	/* What comes second beside its command, in the font of the interface: a shortcut isn't code. */
	kbd {
		display: flex;
		align-items: center;
		color: var(--weak);
		font: var(--weight-text) var(--size-small) var(--font-text);
		white-space: nowrap;
	}

	/* The drawing of an arrow, on the line of the letters beside it. */
	span[role='img'] {
		display: flex;
	}

	/* On the dark side of a goal, the same in both themes: the `+` in what comes second there, the
	   gray of the panels not reading there. A pixel higher than its line, and never cut at its
	   end, as the mock-up draws it. */
	.caps {
		display: inline-flex;
		gap: var(--space-2);
		color: var(--goal-side-weak);
		vertical-align: 1px;
	}

	/* A key on its cap, as seen from the front: its edge lighter than the text of the side and
	   thicker under it, 16 pixels high, as the mock-up draws it, the cap of an arrow too, a line high
	   though its drawing makes no line of text. */
	.caps > span:not(.plus) {
		display: inline-flex;
		align-items: center;
		padding: 0 var(--space-4);
		border: 1px solid var(--goal-side-key-edge);
		border-bottom-width: 2px;
		border-radius: var(--radius);
		color: var(--on-goal-side);
		font-weight: var(--weight-control);
		line-height: 16px;
		min-height: 1lh;
	}
</style>
