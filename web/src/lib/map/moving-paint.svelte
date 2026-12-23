<!-- The paint of the map while a step runs (see Animations in specs.md): the paint taken away,
     which goes under the robot and fades beside it, the new color of a cell painted over, which
     shows as the old one fades, the paint that stays, the stroke that the brush lays behind the
     robot, and the ring of a tool put down. The paint that stays covers the paint that comes and
     goes, so that the border between the two never moves. All of it under the goal marks, the
     walls and their shadow, the items and the robot. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { World } from '#lib/core/core.ts';
	import { STROKE } from './geometry.ts';
	import type { Motion, Pose } from './motion.ts';
	import { PAINT_COLORS, TOOL_COLORS } from './paint-colors.ts';
	import {
		aheadOfBack,
		FADE_FROM,
		fadeOut,
		laidStroke,
		ringAt,
		type PaintMotion
	} from './paint-motion.ts';
	import PaintShapes from './paint-shapes.svelte';

	interface Props {
		/** The world as the step found it. */
		before: World;
		motion: Motion;
		/** What the step does to the paint. */
		paint: PaintMotion;
		/** How far the step has gone, from 0 to 1. */
		progress: number;
		/** Where the robot stands at that moment. */
		pose: Pose;
		/** The name of the clip of the paint under the robot, one per map of a page. */
		clip: string;
	}

	let { before, motion, paint, progress, pose, clip }: Props = $props();

	const ahead = $derived(aheadOfBack(pose, before.robot.direction));
	const stroke = $derived(laidStroke(before, motion, pose));
	const ring = $derived(ringAt(before, motion, progress));
</script>

<defs>
	<clipPath id={clip}>
		<rect {...ahead} />
	</clipPath>
</defs>

<!-- Under the old color, which covers it whole until it fades. -->
{#if progress >= FADE_FROM}
	<PaintShapes parts={paint.repainted} over={paint.kept} />
{/if}
<!-- Each group holds the paint of one cell, a single shape, so that nothing overlaps as it fades. -->
<g opacity={1 - fadeOut(progress)}>
	<PaintShapes parts={paint.appearing} over={paint.kept} />
</g>
<g clip-path="url(#{clip})">
	<PaintShapes parts={paint.under} over={paint.kept} />
</g>
<g opacity={fadeOut(progress)}>
	<PaintShapes parts={paint.beside} over={paint.kept} />
</g>
<PaintShapes parts={paint.kept} />

{#if stroke}
	<line
		class="paint"
		x1={stroke.from.x}
		y1={stroke.from.y}
		x2={stroke.to.x}
		y2={stroke.to.y}
		stroke-width={STROKE}
		style:--paint={PAINT_COLORS[stroke.color]}
	/>
{/if}

{#if ring}
	<circle
		class="ring"
		cx={ring.x}
		cy={ring.y}
		r={ring.radius}
		stroke-width={ring.width}
		opacity={ring.opacity}
		style:--paint={TOOL_COLORS[ring.tool]}
	/>
{/if}

<style>
	.paint {
		stroke: var(--paint);
		stroke-linecap: round;
	}

	.ring {
		fill: none;
		stroke: var(--paint);
	}
</style>
