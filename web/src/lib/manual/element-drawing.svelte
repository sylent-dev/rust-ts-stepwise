<!-- The drawing of an element of the map in the section *The map* (see Manual in specs.md): its
     cells side by side, a little apart, or touching as on the map, each stacked as the map stacks
     it, the drawings of the sheet of the world elements used as they are (see Look of the world
     in specs.md), on cells of the size of the maps of the examples. A screen reader reads the
     name of the element under it. -->
<script lang="ts">
	import DrawnCell from '#lib/map/drawn-cell.svelte';
	import { drawingOf, type DrawingName } from './drawings.ts';
	import { EXAMPLE_CELL } from './example-cell.ts';

	interface Props {
		name: DrawingName;
	}

	let { name }: Props = $props();

	const drawing = $derived(drawingOf(name));
</script>

<span
	class="drawing"
	class:joined={drawing.joined}
	style:--columns={drawing.columns}
	aria-hidden="true"
>
	{#each drawing.cells as cell, index (index)}
		<DrawnCell layers={cell} side={EXAMPLE_CELL} />
	{/each}
</span>

<style>
	/* Its cells a little apart, `--columns` to a row. */
	.drawing {
		display: grid;
		grid-template-columns: repeat(var(--columns), max-content);
		gap: var(--space-4);
		width: max-content;
	}

	/* Cells that touch, as on the map, a stroke crossing their border. */
	.joined {
		gap: 0;
	}
</style>
