<!-- The map: a world drawn from the core, with the goals of its level marked on it, each cell
     `side` pixels wide (see Map and Look of the world in specs.md). The drawings of the world
     elements are stacked in their cells; the map draws the rest from the cells: the shades of the
     floor, the lines every five cells, the paint strokes, the walls and their shadow. While a step
     runs, the map draws the world as the step found it, its robot moving, its paint changing and
     its items carried; once the run has ended, the eyes of the robot and the flags of the goals not
     met say how (see Animations). -->
<script lang="ts">
	import type { Goals } from '#lib/core/core.ts';
	import { t } from '#lib/i18n.ts';
	import { carryAt } from './carry-motion.ts';
	import Element from './element.svelte';
	import { CELL, paintAt, placedFloors, scaleAround } from './geometry.ts';
	import GoalStroke from './goal-stroke.svelte';
	import { groundOf, terrainOf } from './ground.ts';
	import Item from './item.svelte';
	import { poseAt, restingPose } from './motion.ts';
	import MovingPaint from './moving-paint.svelte';
	import { fadeOut, paintMotion, paintParts } from './paint-motion.ts';
	import PaintStroke from './paint-stroke.svelte';
	import Robot from './robot.svelte';
	import { eyesOf, FLAG_FOOT, flagSize, missedCells } from './run-end.ts';
	import type { Scene } from './scene.ts';
	import Walls from './walls.svelte';

	interface Props {
		/** The world, and the program played on it, if any. */
		scene: Scene;
		/** The goals of a map of a level; the sandbox has none. */
		goals?: Goals;
		/** The side of a cell, in pixels. */
		side: number;
		/**
		 * Whether the robot waits on the map at rest, looking around and blinking: the scene of the
		 * level to play on the home screen.
		 */
		waiting?: boolean;
		/** Whether it lies flat in the block that holds it, without a shadow: an example of the manual. */
		flat?: boolean;
	}

	let { scene, goals, side, waiting = false, flat = false }: Props = $props();

	const world = $derived(scene.world);
	const motion = $derived(scene.motion);
	const progress = $derived(scene.progress ?? 0);
	const outcome = $derived(scene.outcome);

	/** Built once per step, not at each frame of its animation. */
	const paint = $derived(motion && paintMotion(world, motion.after));
	const strokes = $derived(paint?.kept ?? paintParts(world));
	const pose = $derived(motion ? poseAt(world.robot, motion, progress) : restingPose(world.robot));
	const carry = $derived(carryAt(world, motion, progress));
	const eyes = $derived(eyesOf(outcome));
	const flags = $derived(missedCells(outcome));
	/** The cells whose item shows: the one of the cell of the robot comes and goes with it. */
	const itemCells = $derived(
		placedFloors(world).filter(({ x, y, cell }) =>
			x === world.robot.position.x && y === world.robot.position.y ? carry.floor : cell.item
		)
	);

	/** The same text at each step, so that the ground is made once per map (ground.ts). */
	const terrain = $derived(terrainOf(world));
	const ground = $derived(groundOf(terrain));

	/** How far from the border of the map the floor under its cells stops, in units. */
	const FLOOR_INSET = 1;

	/** The names of the clips, those of each map of a page being its own. */
	const id = $props.id();
	const mapClip = `${id}-map`;
	const aheadClip = `${id}-ahead`;
</script>

<svg
	width={world.width * side}
	height={world.height * side}
	viewBox="0 0 {world.width * CELL} {world.height * CELL}"
	class:flat
	role="img"
	aria-label={t('map-name')}
>
	<defs>
		<clipPath id={mapClip}>
			<rect width={world.width * CELL} height={world.height * CELL} />
		</clipPath>
	</defs>

	<!-- The floor under the whole map, which shows at the rounded corners of the walls. It stops a
	     little before the border, or it would show there as a light line along the walls, where the
	     border falls between two pixels of the screen (a zoom of 125 or 150 %). -->
	<rect
		class="floor"
		x={FLOOR_INSET}
		y={FLOOR_INSET}
		width={world.width * CELL - 2 * FLOOR_INSET}
		height={world.height * CELL - 2 * FLOOR_INSET}
	/>
	{#each ground.floors as { x, y } (`${x},${y}`)}
		<Element name="floor" {x} {y} />
	{/each}
	<g class="darker-floors">
		{#each ground.darkerFloors as cell, index (index)}
			<rect {...cell} />
		{/each}
	</g>
	<g class="five-lines">
		{#each ground.fiveLines as line, index (index)}
			<rect {...line} />
		{/each}
	</g>

	{#each strokes as part (`${part.x},${part.y}`)}
		<PaintStroke {...part} />
	{/each}
	<!-- At the level of the paint, so that a stroke laid looks the same once the step has ended,
	     under the goal marks. -->
	{#if motion && paint}
		<MovingPaint before={world} {motion} {paint} {progress} {pose} clip={aheadClip} />
	{/if}

	{#if goals}
		<!-- A cell painted with the right color hides its mark: its paint shows that it is done. The
		     mark of a cell that the step under way paints so fades at the end of the step. -->
		{#each goals.paints as { at, color, passages } (`${at.x},${at.y}`)}
			{#if paintAt(world, at) !== color}
				<GoalStroke
					x={at.x}
					y={at.y}
					{color}
					{passages}
					remaining={motion && paintAt(motion.after, at) === color ? fadeOut(progress) : 1}
				/>
			{/if}
		{/each}
		{#each goals.itemsAt as { x, y } (`${x},${y}`)}
			<Element name="goalItem" {x} {y} />
		{/each}
		{#if goals.robotAt}
			<Element name="goalStand" x={goals.robotAt.x} y={goals.robotAt.y} />
		{/if}
	{/if}

	<!-- Over the paint and the goal marks, under the items and the robot. The walls go on past the
	     border of the map, which cuts them. -->
	{#if ground.walls}
		<g clip-path="url(#{mapClip})">
			<Walls walls={ground.walls} />
		</g>
	{/if}

	{#each itemCells as { x, y } (`${x},${y}`)}
		<Item {x} {y} />
	{/each}

	<Robot {pose} {carry} {eyes} {waiting} />

	<!-- Over the robot, planted from the foot of their pole, one after the other. -->
	{#each flags as { x, y }, index (`${x},${y}`)}
		{@const size = flagSize(motion, progress, index, flags.length)}
		{#if size > 0}
			<g transform="translate({x * CELL} {y * CELL}) {scaleAround(FLAG_FOOT, size)}">
				<Element name="goalMissed" />
			</g>
		{/if}
	{/each}
</svg>

<style>
	/* The robot may go past the border of the map, when it steps back on a cell of the border to
	   pick up or drop an item, and so may the ring of a tool it puts down there, as in the mock-up:
	   the margin of the block leaves them room. */
	svg {
		display: block;
		overflow: visible;
		box-shadow: var(--map-shadow);
	}

	.flat {
		box-shadow: none;
	}

	.floor {
		fill: var(--floor);
	}

	/* One cell in two, as a checkerboard: the ink of the world at 3 %. */
	.darker-floors {
		fill: var(--world-ink);
		opacity: 0.03;
	}

	/* The ink of the world at 10 %, drawn as one group, so that two lines never make a darker
	   overlap. */
	.five-lines {
		fill: var(--world-ink);
		opacity: 0.1;
	}
</style>
