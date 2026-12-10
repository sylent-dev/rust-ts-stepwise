<!-- The pieces of a sentence of the manual (manual-section.ts): its words of code in the font of
     the code, on their chip in a sentence, its stresses, its links to another place of the manual,
     and the end of a line in a cell of a table. Written without a space between two tags, which
     the sentence would show. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Inline, ManualPlace } from './manual-section.ts';

	interface Props {
		inlines: readonly Inline[];
		/**
		 * Whether the pieces make a sentence, whose words of code lie on their chip; a title, which
		 * names a part, has none.
		 */
		sentence?: boolean;
	}

	let { inlines, sentence = false }: Props = $props();

	/** The address of a place of the manual, as what follows the root of the website. */
	function pathOf({ section, anchor }: ManualPlace): `manual/${string}` {
		return anchor === undefined ? `manual/${section}` : `manual/${section}#${anchor}`;
	}
</script>

{#snippet pieces(all: readonly Inline[])}
	{#each all as inline, index (index)}{#if inline.kind === 'text'}{inline.text}{:else if inline.kind === 'code'}<code
				class={sentence ? 'code-chip' : undefined}>{inline.text}</code
			>{:else if inline.kind === 'strong'}<strong>{@render pieces(inline.children)}</strong
			>{:else if inline.kind === 'emphasis'}<em>{@render pieces(inline.children)}</em
			>{:else if inline.kind === 'break'}<br />{:else}<a href={resolve(pathOf(inline.to))}
				>{@render pieces(inline.children)}</a
			>{/if}{/each}
{/snippet}

{@render pieces(inlines)}

<style>
	/* A word of code: the font of the code, a little smaller than the text around it, whose
	   letters are wider; in the color of its sentence, the amber of a link included. */
	code {
		font: var(--weight-code) var(--size-code-in-text) var(--font-code);
		font-variant-ligatures: none;
	}

	strong {
		font-weight: var(--weight-strong);
	}

	/* A link to another place of the manual: the amber of a text, in the strong weight, which tells
	   it from its sentence beside its color, without a line under it, another tone under the
	   pointer, as the links of the offer of a hint (decided by the owner on 2026-12-09). A link
	   made of a word of code, already in that weight, is told from the code beside it by its color
	   alone, and is plain code under the pointer: chosen by the owner on the same day, on the
	   mock-up, over a line under it, dotted or not, and an amber chip (see `--accent-text` in
	   docs/design-system.md). */
	a {
		color: var(--accent-text);
		font-weight: var(--weight-strong);
		text-decoration: none;
	}

	a:hover {
		color: var(--text);
	}
</style>
