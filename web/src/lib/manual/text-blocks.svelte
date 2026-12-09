<!-- What a section, a part or an entry of the manual says, in its order: its paragraphs, its lists,
     its tables and its examples. -->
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
	{:else if block.kind === 'tables'}
		<div class="tables">
			{#each block.tables as table, at (at)}
				<table>
					<thead>
						<tr>
							{#each table.columns as column, place (place)}
								<th scope="col" class:result={column.result}
									><InlineText inlines={column.title} /></th
								>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each table.rows as row, line (line)}
							<tr>
								{#each row as cell, place (place)}
									<td class:result={table.columns[place]?.result}
										><InlineText inlines={cell} sentence /></td
									>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			{/each}
		</div>
	{:else}
		<ManualExample example={block.example} />
	{/if}
{/each}

<style>
	p,
	ul,
	ol,
	.tables {
		margin: 0 0 var(--space-12);
	}

	ul,
	ol {
		padding-left: var(--space-24);
	}

	/* The last block of an entry ends it: the line of the next entry gives the room. */
	p:last-child,
	ul:last-child,
	ol:last-child,
	.tables:last-child {
		margin-bottom: 0;
	}

	/* The tables written one after the other, side by side, and under one another in a narrow
	   column (decided by the owner on 2026-12-09, on the mock-up). */
	.tables {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--space-16) var(--space-24);
	}

	/* Compact, in the size of the texts of the interface: each cell centered, a thin line under
	   each row, as between two entries, and under the headings, in gray, the line of their color. */
	table {
		border-collapse: collapse;
		font-size: var(--size-text);
	}

	th,
	td {
		padding: var(--space-4) var(--space-12);
		border-bottom: 1px solid var(--hover);
		text-align: center;
	}

	th {
		border-bottom-color: var(--weak);
		color: var(--weak);
		font-weight: var(--weight-strong);
	}

	/* What the columns before give, on the gray of a band, apart from them. */
	.result {
		background: var(--band);
	}
</style>
