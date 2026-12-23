<!-- A cell drawn alone, away from a map, as the map stacks it: an element of the legend, or of the
     section *The map* of the manual (drawn-cell.ts). A screen reader reads the name of the element
     beside it. -->
<script lang="ts">
	import { restingCarry } from './carry-motion.ts';
	import type { CellLayer, DrawnCell } from './drawn-cell.ts';
	import Element from './element.svelte';
	import { CELL } from './geometry.ts';
	import GoalStroke from './goal-stroke.svelte';
	import { restingPose, type Pose } from './motion.ts';
	import PaintStroke from './paint-stroke.svelte';
	import Robot from './robot.svelte';

	interface Props {
		layers: DrawnCell;
		/** Its side, in pixels. */
		side: number;
	}

	let { layers, side }: Props = $props();

	/** The robot at rest on its cell, facing its way. */
	function poseOf({ facing, carrying }: Extract<CellLayer, { kind: 'robot' }>): Pose {
		return restingPose({ position: { x: 0, y: 0 }, direction: facing, carrying });
	}
</script>

<svg viewBox="0 0 {CELL} {CELL}" width={side} height={side} aria-hidden="true">
	{#each layers as layer, depth (depth)}
		{#if layer.kind === 'element'}
			<Element name={layer.name} />
		{:else if layer.kind === 'paint'}
			<PaintStroke x={0} y={0} color={layer.color} passages={layer.passages} />
		{:else if layer.kind === 'goal-paint'}
			<GoalStroke x={0} y={0} color={layer.color} passages={layer.passages} />
		{:else}
			<Robot pose={poseOf(layer)} carry={restingCarry(layer.carrying, false)} />
		{/if}
	{/each}
</svg>

<style>
	/* It keeps its size beside its text. */
	svg {
		display: block;
		flex: none;
	}
</style>
