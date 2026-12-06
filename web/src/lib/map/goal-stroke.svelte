<!-- A cell to paint: the stroke to paint, in its color at 35 % (see Look of the world in specs.md),
     less as it fades once met. The map draws it, and the legend. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Color, Direction } from '#lib/core/core.ts';
	import PaintStroke from './paint-stroke.svelte';

	interface Props {
		x: number;
		y: number;
		color: Color;
		passages: readonly Direction[];
		/** How much of the mark is left, from 1 down to 0 as it fades once the cell is painted. */
		remaining?: number;
	}

	let { x, y, color, passages, remaining = 1 }: Props = $props();
</script>

<g style:--remaining={remaining}>
	<PaintStroke {x} {y} {color} {passages} />
</g>

<style>
	g {
		opacity: calc(0.35 * var(--remaining));
	}
</style>
