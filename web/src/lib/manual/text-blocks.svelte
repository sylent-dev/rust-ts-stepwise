<!-- What a section, a part or an entry of the manual says, in its order: its paragraphs, its lists,
     its truth tables, its tables to look things up in and its examples. -->
<script lang="ts">
	import InlineText from './inline-text.svelte';
	import ManualExample from './manual-example.svelte';
	import { truthValue, type Block } from './manual-section.ts';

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
									{@const value = truthValue(cell)}
									<td
										class={{
											result: table.columns[place]?.result,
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
	{:else if block.kind === 'lookup'}
		<table class="lookup">
			<thead>
				<tr>
					{#each block.table.columns as title, place (place)}
						<th scope="col"><InlineText inlines={title} /></th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each block.table.rows as [heading = [], ...cells], line (line)}
					<tr>
						<!-- What the row is about, which heads it. -->
						<th scope="row"><InlineText inlines={heading} /></th>
						{#each cells as cell, place (place)}
							<td><InlineText inlines={cell} /></td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	{:else}
		<ManualExample example={block.example} />
	{/if}
{/each}

<style>
	p,
	ul,
	ol,
	.tables,
	.lookup {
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
	.tables:last-child,
	.lookup:last-child {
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
	   its word of code without a chip. One line alone draws it, the thin line between two rows, its
	   frame and under its headings too (the owner, 2026-12-09: the gray of the headings stood out). */
	table {
		border: 1px solid var(--hover);
		border-collapse: collapse;
	}

	th,
	td {
		padding: var(--space-6) var(--space-12);
		border-bottom: 1px solid var(--hover);
		text-align: center;
	}

	thead th {
		padding-block: var(--space-4);
		color: var(--weak);
		font-weight: var(--weight-strong);
	}

	/* What the columns before give: the same line before the first of them, their cells on the gray
	   of a band. */
	:not(.result) + .result {
		border-left: 1px solid var(--hover);
	}

	td.result {
		background: var(--raised, var(--band));
	}

	/* A table to look things up in (chosen by the owner on 2026-12-10, on the mock-up; see Tables to
	   look things up in the manual in docs/design-system.md): across the width of the text, its cells
	   on the left and at the top, where a cell of several lines starts, the first one of each row
	   heading it on the gray of a band. */
	table.lookup {
		width: 100%;
	}

	.lookup th,
	.lookup td {
		text-align: left;
		vertical-align: top;
	}

	.lookup tbody th {
		background: var(--raised, var(--band));
		font-weight: var(--weight-text);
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
