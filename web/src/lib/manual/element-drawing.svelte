<!-- The drawing of an element of the map in the section *The map* (see Manual in specs.md): its
     cells side by side, a little apart, or touching as on the map, each stacked as the map stacks
     it, the drawings of the sheet of the world elements used as they are (see Look of the world
     in specs.md), on cells of the size of the maps of the examples. A screen reader reads the
     name of the element under it. -->
<script lang="ts">
	import { IN_BAY, type Carry } from '#lib/map/carry-motion.ts';
	import Element from '#lib/map/element.svelte';
	import { CELL } from '#lib/map/geometry.ts';
	import GoalStroke from '#lib/map/goal-stroke.svelte';
	import { restingPose, type Pose } from '#lib/map/motion.ts';
	import PaintStroke from '#lib/map/paint-stroke.svelte';
	import Robot from '#lib/map/robot.svelte';
	import { drawingOf, type DrawingName, type RobotLayer } from './drawings.ts';

	interface Props {
		name: DrawingName;
	}

	let { name }: Props = $props();

	const drawing = $derived(drawingOf(name));

	/** The robot at rest on its cell, facing its way. */
	function poseOf({ facing, carrying }: RobotLayer): Pose {
		return restingPose({ position: { x: 0, y: 0 }, direction: facing, carrying });
	}

	/** Its pincer in, and the item of its bay when it carries one, as at rest on the map. */
	function carryOf({ carrying }: RobotLayer): Carry {
		return carrying ? { pincer: 0, bay: IN_BAY, floor: false } : { pincer: 0, floor: false };
	}
</script>

<span
	class="drawing"
	class:joined={drawing.joined}
	style:--columns={drawing.columns}
	aria-hidden="true"
>
	{#each drawing.cells as cell, index (index)}
		<svg viewBox="0 0 {CELL} {CELL}">
			{#each cell as layer, depth (depth)}
				{#if layer.kind === 'element'}
					<Element name={layer.name} />
				{:else if layer.kind === 'paint'}
					<PaintStroke x={0} y={0} color={layer.color} passages={layer.passages} />
				{:else if layer.kind === 'goal-paint'}
					<GoalStroke x={0} y={0} color={layer.color} passages={layer.passages} />
				{:else}
					<Robot pose={poseOf(layer)} carry={carryOf(layer)} />
				{/if}
			{/each}
		</svg>
	{/each}
</span>

<style>
	/* Cells of 48 pixels, as the maps of the examples, a little apart, `--columns` to a row. */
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

	/* 48 pixels: the side of a cell of the maps of the examples. */
	svg {
		display: block;
		width: 48px;
		height: 48px;
	}
</style>
