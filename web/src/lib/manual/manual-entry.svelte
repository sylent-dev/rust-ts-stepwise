<!-- An entry of the manual (see Manual in specs.md): its heading in the margin, what it says beside
     it, a thin line between two. A built-in function is named by its names, each a word of code,
     the others leading to it too; a common error of *Errors* and an element of *The map* by a few
     words, an element with its drawing above them. Its heading goes above it in a narrow text: it
     stands in a container named `manual-text`, the text of the page or of the drawer, without which
     it keeps the wide layout. -->
<script lang="ts">
	import ElementDrawing from './element-drawing.svelte';
	import InlineText from './inline-text.svelte';
	import type { Entry } from './manual-section.ts';
	import TextBlocks from './text-blocks.svelte';

	interface Props {
		entry: Entry;
	}

	let { entry }: Props = $props();
</script>

<section class="entry" id={entry.anchor}>
	{#if entry.heading.kind === 'names'}
		<h3 class="names">
			{#each entry.heading.names as name (name)}<code>{name}</code>{/each}
			{#each entry.heading.aliases as alias (alias)}<span id={alias}></span>{/each}
		</h3>
	{:else}
		<h3 class="title" class:drawn={entry.heading.drawing !== undefined}>
			{#if entry.heading.drawing}<ElementDrawing name={entry.heading.drawing} />{/if}
			<span class="words"><InlineText inlines={entry.heading.title} /></span>
		</h3>
	{/if}
	<div class="about"><TextBlocks blocks={entry.blocks} /></div>
</section>

<style>
	/* An entry: its heading in the margin, as wide as the longest name, the 23 characters of
	   `start_painting(couleur)`, what it says beside it, a thin line between two. Both are counted in
	   example-width.ts. */
	.entry {
		display: grid;
		grid-template-columns: 194px minmax(0, 1fr);
		gap: 0 var(--space-8);
		margin-top: var(--space-24);
		padding-top: var(--space-16);
		border-top: 1px solid var(--hover);
	}

	/* A text that starts at an entry, in the drawer: the entry at its top, its line still drawn. */
	.entry:first-child {
		margin-top: 0;
	}

	/* An entry reached by its anchor, or by another of its names, stands a little under the top of
	   the block, as a part does. */
	[id] {
		scroll-margin-top: var(--space-16);
	}

	.names {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin: 0;
	}

	.names code {
		font: var(--weight-code-strong) var(--size-code) / var(--line-text) var(--font-code);
		font-variant-ligatures: none;
	}

	/* An entry named by a few words, a common error of Errors or an element of The map: in the
	   font of the text, in the strong weight of the names of the commands, its words of code
	   without a chip. */
	.title {
		margin: 0;
		font: var(--weight-strong) var(--size-lead) / var(--line-text) var(--font-text);
	}

	.title :global(code) {
		font-weight: var(--weight-code-strong);
	}

	/* A text under 840 pixels, in a window under about 1090: the name goes above its entry, as in
	   the drawer, the names of a few side by side (decided on 2026-12-10, on the mock-up). The width
	   is the one of the text, `manual-text`, never the window's, so that the drawer lays an entry
	   out the same; 840, the room of a name in the margin, its example beside it, the code of the
	   longest example beside its map. */
	@container manual-text (width < 840px) {
		.entry {
			grid-template-columns: minmax(0, 1fr);
		}

		.names {
			flex-flow: row wrap;
			gap: var(--space-4) var(--space-16);
			margin-bottom: var(--space-6);
		}

		.title {
			margin-bottom: var(--space-6);
		}
	}

	/* An element of *The map*: its drawing above its name, as the mock-up draws it; its words stay
	   one block, in which a word of code flows with the others. */
	.drawn {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
	}
</style>
