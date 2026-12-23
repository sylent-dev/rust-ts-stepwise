<!-- Some walls (walls.ts), over the shadow that they cast together: each mass as one shape, its
     front darker where a floor lies below it, its top raised over it, with a light rim where a
     floor lies above it, and on its top its cells, a little lighter or darker, between faint lines
     (see Look of the world in specs.md). -->
<svelte:options namespace="svg" />

<script lang="ts">
	import { CELL } from './geometry.ts';
	import { FRONT_HEIGHT, RIM_HEIGHT, SHADOW_OFFSETS, type Walls } from './walls.ts';

	interface Props {
		walls: Walls;
	}

	let { walls }: Props = $props();

	/** The names of the clips, those of each map of a page being its own. */
	const id = $props.id();
	const raisedClip = `${id}-raised`;
	const belowRimClip = `${id}-below-rim`;
</script>

<defs>
	<clipPath id={raisedClip}>
		<path d={walls.outline} transform="translate(0 {-FRONT_HEIGHT})" />
	</clipPath>
	<clipPath id={belowRimClip}>
		<path d={walls.outline} transform="translate(0 {RIM_HEIGHT})" />
	</clipPath>
</defs>

<!-- One group, so that two copies never make a darker overlap. -->
<g class="shadow">
	{#each SHADOW_OFFSETS as offset (offset)}
		<path d={walls.outline} transform="translate({-offset} {offset})" />
	{/each}
</g>
<!-- The front is what the top, raised, leaves of the shape; the rim, what the top loses when it is
     moved down. Both follow the rounded corners. -->
<path class="front" d={walls.outline} />
<g clip-path="url(#{raisedClip})">
	<path class="rim" d={walls.outline} />
	<g clip-path="url(#{belowRimClip})">
		<path class="top" d={walls.outline} />
		<g transform="translate(0 {-FRONT_HEIGHT})">
			{#each walls.shadedCells as { x, y, lighter, opacity } (`${x},${y}`)}
				<rect
					class="shaded-cell"
					class:lighter
					x={x * CELL}
					y={y * CELL}
					width={CELL}
					height={CELL}
					{opacity}
				/>
			{/each}
			<path class="cell-lines" d={walls.cellLines} />
		</g>
	</g>
</g>

<style>
	/* The shades of the walls, then the ink and the white of the world (styles/colors.css). */
	.shadow {
		fill: var(--robot-ink);
		/* Shadow of a wall, in Look of the world (specs.md). */
		opacity: 0.1;
	}

	.front {
		fill: var(--wall-front);
	}

	.rim {
		fill: var(--wall-rim);
	}

	.top {
		fill: var(--wall);
	}

	.shaded-cell {
		fill: var(--robot-ink);
	}

	.shaded-cell.lighter {
		fill: var(--robot-body);
	}

	.cell-lines {
		fill: var(--robot-ink);
		/* The lines of a wall, in Look of the world (specs.md). */
		opacity: 0.15;
	}
</style>
