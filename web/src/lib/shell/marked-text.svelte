<!-- A text of the interface in Manrope with its marks (text-marks.ts; see Code in a message in
     docs/design-system.md): its code on a chip, a name of the screen in bold, and a shortcut, each
     key on its cap, as this computer names it. It lies in the line of its text: what holds it, a
     paragraph, sets its size. A shortcut that the screen doesn't give stays its name, so that a
     mistake shows: the tests of the levels hold that each one names a row of the panel. -->
<script lang="ts">
	import type { Shortcut } from './commands.ts';
	import ShortcutKeys from './shortcut-keys.svelte';
	import { textMarks } from './text-marks.ts';

	interface Props {
		text: string;
		/** The keys of the shortcuts that the text may name, by the name of their row. */
		shortcuts?: ReadonlyMap<string, Shortcut>;
	}

	let { text, shortcuts }: Props = $props();

	/** The marks of the text, a shortcut with its keys when the screen gives them. */
	const pieces = $derived(
		textMarks(text).map((mark) =>
			mark.kind === 'shortcut' ? { ...mark, keys: shortcuts?.get(mark.id) } : mark
		)
	);
</script>

<!-- Without a space between two pieces: each holds its own. -->
{#each pieces as piece, index (index)}{#if piece.kind === 'code'}<code>{piece.text}</code
		>{:else if piece.kind === 'name'}<strong>{piece.text}</strong
		>{:else if piece.kind === 'text'}{piece.text}{:else if piece.keys}<ShortcutKeys
			shortcut={piece.keys}
			spoken
			caps
		/>{:else}{piece.id}{/if}{/each}

<style>
	/* Code on its chip: a veil of the color of the text, which reads on every panel, a pixel above
	   and under its code, as the mock-up draws it, never cut at the end of a line. */
	code {
		padding: 1px var(--space-4);
		border-radius: var(--radius);
		background: var(--code-chip);
		color: var(--text);
		font: var(--weight-code) 0.92em var(--font-code);
		font-variant-ligatures: none;
		white-space: nowrap;
	}

	strong {
		font-weight: var(--weight-strong);
	}
</style>
