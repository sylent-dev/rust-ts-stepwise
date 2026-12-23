<!-- A cell drawn alone, away from a map, as the map stacks it: an element of the legend, or of the
     section *The map* of the manual (cell-layers.ts). A screen reader reads the name of the element
     beside it. -->
<script lang="ts">
	import { restingCarry } from './carry-motion.ts';
	import type { CellLayer, CellLayers } from './cell-layers.ts';
	import Element from './element.svelte';
	import { CELL, scaleInCell } from './geometry.ts';
	import GoalStrokes from './goal-strokes.svelte';
	import Item from './item.svelte';
	import { restingPose, type Pose } from './motion.ts';
	import type { PaintPart } from './paint-motion.ts';
	import PaintShapes from './paint-shapes.svelte';
	import Robot from './robot.svelte';
	import { SINGLE_WALL } from './walls.ts';
	import Walls from './walls.svelte';

	interface Props {
		layers: CellLayers;
		/** Its side, in pixels. */
		side: number;
	}

	let { layers, side }: Props = $props();

	/**
	 * The size of a wall alone, as a share of its cell: the floor shows around it, or its front,
	 * as dark as the panels of Night Desk, would be lost there.
	 */
	const WALL_SIZE = 0.7;

	/** The stroke of the cell, painted or to paint. */
	function strokeOf({
		color,
		passages
	}: Extract<CellLayer, { kind: 'paint' | 'goal-paint' }>): PaintPart {
		return { x: 0, y: 0, color, middle: true, passages };
	}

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
			<PaintShapes parts={[strokeOf(layer)]} />
		{:else if layer.kind === 'goal-paint'}
			<GoalStrokes strokes={[{ ...strokeOf(layer), met: false }]} />
		{:else if layer.kind === 'wall'}
			<g transform={scaleInCell(WALL_SIZE)}><Walls walls={SINGLE_WALL} /></g>
		{:else if layer.kind === 'item'}
			<Item x={0} y={0} />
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
