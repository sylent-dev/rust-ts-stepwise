<!-- What a section, a part or an entry of the manual says, in its order: its paragraphs, its lists
     and its examples. -->
<script lang="ts">
	import InlineText from './inline-text.svelte';
	import ManualExample from './manual-example.svelte';
	import type { Block } from './manual-section.ts';

	interface Props {
		blocks: readonly Block[];
	}

	let { blocks }: Props = $props();
</script>

{#each blocks as block, index (index)}
	{#if block.kind === 'paragraph'}
		<p><InlineText inlines={block.inlines} sentence /></p>
	{:else if block.kind === 'list'}
		<svelte:element this={block.ordered ? 'ol' : 'ul'}>
			{#each block.items as item, at (at)}
				<li><InlineText inlines={item} sentence /></li>
			{/each}
		</svelte:element>
	{:else}
		<ManualExample example={block.example} />
	{/if}
{/each}

<style>
	p,
	ul,
	ol {
		margin: 0 0 var(--space-12);
	}

	ul,
	ol {
		padding-left: var(--space-24);
	}

	/* The last block of an entry ends it: the line of the next entry gives the room. */
	p:last-child,
	ul:last-child,
	ol:last-child {
		margin-bottom: 0;
	}
</style>
