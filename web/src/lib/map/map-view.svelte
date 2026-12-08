<!-- The map: a world drawn from the core, with the goals of its level marked on it, each cell
     `side` pixels wide (see Map and Look of the world in specs.md). The drawings of the world
     elements are stacked in their cells; the map draws the rest from the cells: the lines every
     five cells, the paint strokes and the shadows of the walls. While a step runs, the map draws
     the world as the step found it, its robot moving, its paint changing and its items carried;
     once the run has ended, the eyes of the robot and the flags of the goals not met say how
     (see Animations). -->
<script lang="ts">
	import type { Goals } from '#lib/core/core.ts';
	import { t } from '#lib/i18n.ts';
	import { carryAt } from './carry-motion.ts';
	import Element from './element.svelte';
	import { CELL, paintAt, placedCells, placedFloors } from './geometry.ts';
	import GoalStroke from './goal-stroke.svelte';
	import { fiveLines, wallFaces, wallShadow } from './ground.ts';
	import { poseAt, restingPose } from './motion.ts';
	import MovingPaint from './moving-paint.svelte';
	import { fadeOut, paintMotion, paintParts } from './paint-motion.ts';
	import PaintStroke from './paint-stroke.svelte';
	import Robot from './robot.svelte';
	import { eyesOf, FLAG_FOOT, flagSize, missedCells } from './run-end.ts';
	import type { Scene } from './scene.ts';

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
	/** Whether the item of a cell shows: the one of the cell of the robot comes and goes with it. */
	const itemShows = (x: number, y: number, item: boolean): boolean =>
		x === world.robot.position.x && y === world.robot.position.y ? carry.floor : item;

	const floors = $derived(placedFloors(world));
	const walls = $derived(
		placedCells(world)
			.filter(({ cell }) => cell.type === 'wall')
			.map(({ x, y }) => ({ x, y, ...wallFaces(world, { x, y }) }))
	);

	/**
	 * The shadows are kept on the floor, and the walls on the map, by clips of their own on each map
	 * of a page.
	 */
	const id = $props.id();
	const floorClip = `${id}-floor`;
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
		<clipPath id={floorClip}>
			{#each floors as { x, y } (`${x},${y}`)}
				<rect x={x * CELL} y={y * CELL} width={CELL} height={CELL} />
			{/each}
		</clipPath>
		<clipPath id={mapClip}>
			<rect width={world.width * CELL} height={world.height * CELL} />
		</clipPath>
	</defs>

	{#each floors as { x, y } (`${x},${y}`)}
		<Element name="floor" {x} {y} />
	{/each}
	<!-- The walls over the floor, which they overlap by a unit, then their faces: each layer as
	     one mass, cut at the border of the map. -->
	<g clip-path="url(#{mapClip})">
		{#each walls as { x, y } (`${x},${y}`)}
			<Element name="wall" {x} {y} joined />
		{/each}
		{#each walls.filter(({ rim }) => rim) as { x, y } (`${x},${y}`)}
			<Element name="wallRim" {x} {y} joined />
		{/each}
		{#each walls.filter(({ edge }) => edge) as { x, y } (`${x},${y}`)}
			<Element name="wallEdge" {x} {y} joined />
		{/each}
	</g>

	<g class="ink">
		{#each fiveLines(world) as line, index (index)}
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

	<!-- Over the paint and the goal marks, under the items and the robot. -->
	<g class="ink" clip-path="url(#{floorClip})">
		{#each walls as { x, y } (`${x},${y}`)}
			<rect {...wallShadow({ x, y })} />
		{/each}
	</g>

	{#each floors as { x, y, cell } (`${x},${y}`)}
		{#if itemShows(x, y, cell.item)}
			<Element name="item" {x} {y} />
		{/if}
	{/each}

	<Robot {pose} {carry} {eyes} {waiting} />

	<!-- Over the robot, planted from the foot of their pole, one after the other. -->
	{#each flags as { x, y }, index (`${x},${y}`)}
		{@const size = flagSize(motion, progress, index, flags.length)}
		{#if size > 0}
			<g
				transform="translate({x * CELL + FLAG_FOOT.x} {y * CELL +
					FLAG_FOOT.y}) scale({size}) translate({-FLAG_FOOT.x} {-FLAG_FOOT.y})"
			>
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

	/* The lines every five cells and the shadows of the walls: the ink of the world at 10 %, the
	   ink of the robot. Each group is drawn as one, so that two shapes never make a darker
	   overlap. */
	.ink {
		fill: var(--robot-ink);
		opacity: 0.1;
	}
</style>
