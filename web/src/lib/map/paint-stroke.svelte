<!-- The paint of a cell, or of a cell to paint: a stroke from the middle of the cell toward each
     of its painted passages, where it meets the half of its neighbor, and a round end in the
     middle (see Map in specs.md). Each cell draws its half of a passage in its own color, so that
     a stroke changes color at the border between two cells, and the halves overlap a little there
     (`halfEnd` in geometry.ts): translucent strokes are drawn as one group. While a step takes paint away, a part
     of it may be drawn alone: some halves, without the middle. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Color, Direction } from '#lib/core/core.ts';
	import { CELL, halfEnd, MIDDLE, STROKE } from './geometry.ts';
	import { PAINT_COLORS } from './paint-colors.ts';

	interface Props {
		x: number;
		y: number;
		color: Color;
		passages: readonly Direction[];
		/** Whether the round middle is drawn. */
		middle?: boolean;
	}

	let { x, y, color, passages, middle = true }: Props = $props();
</script>

<g style:--paint={PAINT_COLORS[color]} transform="translate({x * CELL} {y * CELL})">
	{#if middle}
		<circle cx={MIDDLE} cy={MIDDLE} r={STROKE / 2} />
	{/if}
	{#each passages as passage (passage)}
		{@const end = halfEnd(passage)}
		<line x1={MIDDLE} y1={MIDDLE} x2={end.x} y2={end.y} stroke-width={STROKE} />
	{/each}
</g>

<style>
	/* `--paint`: the color of the cell, given above (paint-colors.ts). */
	g {
		fill: var(--paint);
		stroke: var(--paint);
	}

	circle {
		stroke: none;
	}
</style>
