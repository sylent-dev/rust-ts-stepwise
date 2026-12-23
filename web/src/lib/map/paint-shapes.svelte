<!-- Some paint, each color as one shape (paint-shapes.ts): strokes through the middles of the cells,
     along the painted passages (see Map in specs.md). Drawn under the paint of `over`, if any. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import { PAINT_COLORS } from './paint-colors.ts';
	import type { PaintPart } from './paint-motion.ts';
	import { paintShapes } from './paint-shapes.ts';

	interface Props {
		parts: readonly PaintPart[];
		over?: readonly PaintPart[];
	}

	let { parts, over }: Props = $props();

	const shapes = $derived(paintShapes(parts, over));
</script>

{#each shapes as { color, outline } (color)}
	<path d={outline} style:fill={PAINT_COLORS[color]} />
{/each}
