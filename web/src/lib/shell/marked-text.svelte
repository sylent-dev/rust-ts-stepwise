<!-- A text of the interface in Manrope with its marks (text-marks.ts; see Code in a message in
     docs/design-system.md): its code on a chip, and a name of the screen in bold. It lies in the
     line of its text: what holds it, a paragraph, sets its size. -->
<script lang="ts">
	import { textMarks } from './text-marks.ts';

	interface Props {
		text: string;
	}

	let { text }: Props = $props();

	/** The marks of the text. */
	const pieces = $derived(textMarks(text));
</script>

<!-- Without a space between two pieces: each holds its own. -->
{#each pieces as piece, index (index)}{#if piece.kind === 'code'}<code class="code-chip"
			>{piece.text}</code
		>{:else if piece.kind === 'name'}<strong>{piece.text}</strong>{:else}{piece.text}{/if}{/each}

<style>
	/* Code on its chip (`code-chip`), in the color of the text whatever the color of its sentence. */
	code {
		color: var(--text);
		font: var(--weight-code) var(--size-code-in-text) var(--font-code);
		font-variant-ligatures: none;
	}

	strong {
		font-weight: var(--weight-strong);
	}
</style>
