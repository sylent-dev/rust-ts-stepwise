<!-- The pieces of a sentence of the manual (manual-section.ts): its words of code in the font of
     the code, its stresses, and its links to another place of the manual. Written without a space
     between two tags, which the sentence would show. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Inline, ManualPlace } from './manual-section.ts';

	interface Props {
		inlines: readonly Inline[];
	}

	let { inlines }: Props = $props();

	/** The address of a place of the manual, as what follows the root of the website. */
	function pathOf({ section, anchor }: ManualPlace): `manual/${string}` {
		return anchor === undefined ? `manual/${section}` : `manual/${section}#${anchor}`;
	}
</script>

{#snippet pieces(all: readonly Inline[])}
	{#each all as inline, index (index)}{#if inline.kind === 'text'}{inline.text}{:else if inline.kind === 'code'}<code
				>{inline.text}</code
			>{:else if inline.kind === 'strong'}<strong>{@render pieces(inline.children)}</strong
			>{:else if inline.kind === 'emphasis'}<em>{@render pieces(inline.children)}</em>{:else}<a
				href={resolve(pathOf(inline.to))}>{@render pieces(inline.children)}</a
			>{/if}{/each}
{/snippet}

{@render pieces(inlines)}

<style>
	/* A word of code in a sentence: the font of the code, a little smaller than the text around
	   it, whose letters are wider, tuned by eye on the mock-up. */
	code {
		font-family: var(--font-code);
		font-size: 0.92em;
		font-weight: var(--weight-code);
		font-variant-ligatures: none;
	}

	strong {
		font-weight: var(--weight-strong);
	}

	/* A link to another place of the manual: the amber of a text, as the links of the offer of a
	   hint, underlined too, since a link in a paragraph is told by more than its color. */
	a {
		color: var(--accent-text);
		font-weight: var(--weight-strong);
		text-underline-offset: 0.2em;
	}

	a:hover {
		color: var(--text);
	}
</style>
