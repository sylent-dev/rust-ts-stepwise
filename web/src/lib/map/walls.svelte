<!-- Some walls (walls.ts), over the shadow that they cast together: each mass as one shape, its
     front darker where a floor lies below it, its top raised over it, with a light rim where a
     floor lies above it, and on its top its cells, a little lighter or darker, between faint lines
     (see Look of the world in specs.md). -->
<svelte:options namespace="svg" />

<script lang="ts">
	import { CELL } from './geometry.ts';
	import { FRONT, RIM, SHADOW_MOVES, type Walls } from './walls.ts';

	interface Props {
		walls: Walls;
	}

	let { walls }: Props = $props();

	/** The clips of these walls, their own on each map of a page. */
	const id = $props.id();
	const raised = `${id}-raised`;
	const belowRim = `${id}-below-rim`;
</script>

<defs>
	<clipPath id={raised}>
		<path d={walls.outline} transform="translate(0 {-FRONT})" />
	</clipPath>
	<clipPath id={belowRim}>
		<path d={walls.outline} transform="translate(0 {RIM})" />
	</clipPath>
</defs>

<!-- One group, so that two shadows never make a darker overlap. -->
<g class="shadow">
	{#each SHADOW_MOVES as move (move)}
		<path d={walls.outline} transform="translate({-move} {move})" />
	{/each}
</g>
<!-- The front is what the top, raised, leaves of the shape; the rim, what the top loses when it is
     moved down. Both follow the rounded corners. -->
<path class="front" d={walls.outline} />
<g clip-path="url(#{raised})">
	<path class="rim" d={walls.outline} />
	<g clip-path="url(#{belowRim})">
		<path class="top" d={walls.outline} />
		<g transform="translate(0 {-FRONT})">
			{#each walls.shades as { x, y, lighter, opacity } (`${x},${y}`)}
				<rect
					class="shade"
					class:lighter
					x={x * CELL}
					y={y * CELL}
					width={CELL}
					height={CELL}
					{opacity}
				/>
			{/each}
			<path class="lines" d={walls.lines} />
		</g>
	</g>
</g>

<style>
	/* The shades of the walls, then the ink and the white of the world (styles/colors.css). */
	.shadow {
		fill: var(--robot-ink);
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

	.shade {
		fill: var(--robot-ink);
	}

	.shade.lighter {
		fill: var(--robot-body);
	}

	.lines {
		fill: var(--robot-ink);
		opacity: 0.15;
	}
</style>
