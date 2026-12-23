<!-- A world element on the map: its drawing, the file of the sheet of step 1 used as it is, on
     the cell at `x` and `y`, or at the origin when what holds it places it. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import { worldElements, type WorldElement } from '#lib/elements.ts';
	import { CELL } from './geometry.ts';

	interface Props {
		name: WorldElement;
		x?: number;
		y?: number;
	}

	let { name, x = 0, y = 0 }: Props = $props();
</script>

<image href={worldElements[name]} x={x * CELL} y={y * CELL} width={CELL} height={CELL} />
