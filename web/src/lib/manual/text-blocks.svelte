<!-- What a section, a part or an entry of the manual says, in its order: its paragraphs, its lists,
     its tables and its examples. -->
<script lang="ts">
	import InlineText from './inline-text.svelte';
	import ManualExample from './manual-example.svelte';
	import { truthValue, type Block, type Column } from './manual-section.ts';

	interface Props {
		blocks: readonly Block[];
	}

	let { blocks }: Props = $props();

	/** Whether the column at `place` is the first of those that hold a result. */
	const firstResult = (columns: readonly Column[], place: number) =>
		columns[place]?.result === true && columns[place - 1]?.result !== true;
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
								<th scope="col" class:first={firstResult(table.columns, place)}
									><InlineText inlines={column.title} /></th
								>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each table.rows as row, line (line)}
							<tr>
								{#each row as cell, place (place)}
									{@const value = truthValue(cell)}
									<td
										class={{
											result: table.columns[place]?.result,
											first: firstResult(table.columns, place),
											'is-true': value === true,
											'is-false': value === false
										}}><InlineText inlines={cell} /></td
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

	/* A table of a textbook, in a frame (chosen by the owner on 2026-12-09, on the mock-up, among
	   fifteen styles; see Truth tables of the manual in docs/design-system.md): each cell centered,
	   its word of code without a chip, a thin line under each row, as between two entries, and under
	   the headings, in gray, a line of their color, which frames the table too. */
	table {
		border: 1px solid var(--weak);
		border-collapse: collapse;
	}

	th,
	td {
		padding: var(--space-6) var(--space-12);
		border-bottom: 1px solid var(--hover);
		text-align: center;
	}

	th {
		padding-block: var(--space-4);
		border-bottom-color: var(--weak);
		color: var(--weak);
		font-weight: var(--weight-strong);
	}

	/* What the columns before give: a stroke before them, their cells on the gray of a band. */
	.first {
		border-left: 2px solid var(--weak);
	}

	td.result {
		background: var(--band);
	}

	/* true lit in amber, false faded, so that the pattern of each operator shows at a glance. */
	.is-true {
		color: var(--accent-text);
	}

	.is-true :global(code) {
		font-weight: var(--weight-code-strong);
	}

	.is-false {
		color: var(--weak);
	}

	.is-false :global(code) {
		font-weight: var(--weight-text);
	}
</style>
