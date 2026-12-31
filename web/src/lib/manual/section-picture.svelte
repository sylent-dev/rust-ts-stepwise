<!-- The picture of a section of the manual (section-pictures.ts), in the list of its drawer: grays
     at rest; what holds it may give its inks other colors (`--picture-…`, colors.css), as the amber
     of the section read. It says nothing to a screen reader: the title of the section stands beside
     it. -->
<script lang="ts">
	import type { SectionName } from './manual.ts';
	import { SECTION_PICTURES, type Picture } from './section-pictures.ts';

	interface Props {
		name: SectionName;
	}

	let { name }: Props = $props();

	const picture = $derived<Picture>(SECTION_PICTURES[name]);
</script>

<svg viewBox="0 0 48 48" aria-hidden="true">
	<g class:drawing={!picture.whole}>
		{#each picture.shapes as shape, place (place)}
			{#if shape.kind === 'line'}
				<path class="line {shape.ink}" d={shape.path} stroke-width={shape.width} />
			{:else if shape.kind === 'dot'}
				<circle class={shape.ink} cx={shape.x} cy={shape.y} r={shape.radius} />
			{:else}
				<rect class={shape.ink} x={shape.x} y={shape.y} width={shape.side} height={shape.side} />
			{/if}
		{/each}
	</g>
	<rect class="outline" x="2" y="2" width="44" height="44" rx="4" />
</svg>

<style>
	/* The side of the picture, its outline, its corners and the size of what it holds were tuned by
	   the owner on the mock-up (2026-12-31). */
	svg {
		flex: none;
		display: block;
		width: 34px;
		height: 34px;
	}

	.drawing {
		transform: scale(0.7);
		transform-origin: 24px 24px;
	}

	.main {
		--ink: var(--picture-main);
	}

	.second {
		--ink: var(--picture-second);
	}

	.key {
		--ink: var(--picture-key);
	}

	path,
	circle,
	rect {
		fill: var(--ink);
	}

	.line {
		fill: none;
		stroke: var(--ink);
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.outline {
		fill: none;
		stroke: var(--picture-outline);
		stroke-width: 3.25;
	}
</style>
