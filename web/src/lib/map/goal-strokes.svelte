<!-- The cells to paint: the strokes to paint, in their color at 35 % (see Look of the world in
     specs.md), each less as it fades once met (goal-marks.ts). The map draws them, and the legend.
     One group is translucent, not each stroke, so that two halves never make a darker overlap at
     the border of their cells. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { GoalMark } from './goal-marks.ts';
	import PaintStroke from './paint-stroke.svelte';

	interface Props {
		marks: readonly GoalMark[];
	}

	let { marks }: Props = $props();
</script>

<g class="marks">
	{#each marks as { x, y, color, passages, remaining } (`${x},${y}`)}
		<g opacity={remaining}><PaintStroke {x} {y} {color} {passages} /></g>
	{/each}
</g>

<style>
	.marks {
		opacity: 0.35;
	}
</style>
