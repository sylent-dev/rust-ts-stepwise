<!-- The drawing of an element of the map in its legend: a cell alone, as the map stacks it, the
     drawings of the sheet of the world elements used as they are (see Look of the world in
     specs.md). The paint is red, whatever the colors of the map, and the robot faces east, its
     eyes on the side where it goes, as the mock-up draws them. A screen reader reads its name
     beside it. -->
<script lang="ts">
	import type { Direction, MapElement } from '#lib/core/core.ts';
	import Element from '#lib/map/element.svelte';
	import { CELL, MIDDLE } from '#lib/map/geometry.ts';
	import GoalStroke from '#lib/map/goal-stroke.svelte';
	import PaintStroke from '#lib/map/paint-stroke.svelte';
	import { layersOf } from './legend.ts';

	interface Props {
		element: MapElement;
	}

	let { element }: Props = $props();

	/** The paint crosses the cell, as along a path. */
	const ACROSS: readonly Direction[] = ['east', 'west'];
</script>

<svg viewBox="0 0 {CELL} {CELL}" aria-hidden="true">
	{#each layersOf(element) as layer (layer)}
		{#if layer === 'paint'}
			<PaintStroke x={0} y={0} color="red" passages={ACROSS} />
		{:else if layer === 'goal-paint'}
			<GoalStroke x={0} y={0} color="red" passages={ACROSS} />
		{:else if layer === 'robot'}
			<g transform="rotate(90 {MIDDLE} {MIDDLE})">
				<Element name="robot" />
			</g>
		{:else}
			<Element name={layer} />
		{/if}
	{/each}
</svg>

<style>
	/* 36 pixels, as the mock-up draws it: the height of the two lines beside it. */
	svg {
		display: block;
		flex: none;
		width: 36px;
		height: 36px;
	}
</style>
