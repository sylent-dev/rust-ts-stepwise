<!-- The cells to paint: the strokes to paint, in their color at 35 % (see Look of the world in
     specs.md), those that the step under way meets fading at its end. The map draws them, and the
     legend. The shapes are translucent, not a group: with one, Chromium draws the map in several
     layers, and its edges change a little from a step to the next. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { GoalStroke } from './goal-strokes.ts';
	import { fadeOut } from './paint-motion.ts';
	import PaintShapes from './paint-shapes.svelte';

	interface Props {
		strokes: readonly GoalStroke[];
		/** How far the step under way has gone, from 0 to 1. */
		progress?: number;
	}

	let { strokes, progress = 0 }: Props = $props();

	const remaining = $derived(fadeOut(progress));
	/** Apart from the others only while they fade: until then, a color is one shape. */
	const fades = $derived(remaining < 1);
	const whole = $derived(fades ? strokes.filter(({ met }) => !met) : strokes);
	const fading = $derived(fades ? strokes.filter(({ met }) => met) : []);
</script>

<g class="to-paint"><PaintShapes parts={whole} /></g>
<g class="to-paint" style:--remaining={remaining}><PaintShapes parts={fading} /></g>

<style>
	/* Two strokes to paint that meet have the same color, so no overlap shows between two shapes. */
	.to-paint {
		fill-opacity: calc(0.35 * var(--remaining, 1));
	}
</style>
