<!-- The stone of a level on the path (see Home screen in specs.md): its number on a disc, filled
     when the level is done, bold when it is open, flat slate when it is locked; one small square
     per map astride its bottom, teal once passed; its title beside it on hover, with a ring
     around a level done and the visor of the robot over the number of a level open, under the
     pointer alone, never the keyboard focus. A click chooses its level; the path is one stop of
     Tab, the stone chosen, as a group of radio buttons. -->
<script lang="ts">
	import { mapNumbers } from '#lib/levels/level-maps.ts';
	import type { StoneState } from './path-levels.ts';

	interface Props {
		/** The stone, for the path that gives it the focus. */
		element?: HTMLButtonElement | undefined;
		number: number;
		/** The level, as its title shows it on hover: `18. Paint a square`. */
		title: string;
		/** What a screen reader hears of it: the level and its state. */
		label: string;
		/** The `id` of the band of its chapter, which a screen reader hears after it. */
		describedby: string;
		state: StoneState;
		/** How many maps the level has, and those whose square is teal. */
		mapCount: number;
		passed: ReadonlySet<number>;
		/** Its center, in the pixels of the path. */
		x: number;
		y: number;
		/** Whether its title shows on its left: near the right end of the path. */
		titleLeft: boolean;
		chosen: boolean;
		/** Chooses its level, on a click of the pointer or of the keyboard (Space). */
		onchoose: (byPointer: boolean) => void;
		/** The pointer comes over it. */
		onpointerenter: () => void;
		onkeydown: (event: KeyboardEvent) => void;
	}

	let {
		element = $bindable(),
		number,
		title,
		label,
		describedby,
		state,
		mapCount,
		passed,
		x,
		y,
		titleLeft,
		chosen,
		onchoose,
		onpointerenter,
		onkeydown
	}: Props = $props();
</script>

<button
	bind:this={element}
	type="button"
	role="radio"
	aria-checked={chosen}
	aria-label={label}
	aria-describedby={describedby}
	tabindex={chosen ? 0 : -1}
	class="stone {state}"
	class:title-left={titleLeft}
	style:left="{x}px"
	style:top="{y}px"
	onclick={(event) => {
		// A click of the keyboard counts no press of a button.
		onchoose(event.detail > 0);
	}}
	{onpointerenter}
	{onkeydown}
>
	<span class="disc"><span class="number">{number}</span></span>
	<span class="squares">
		{#each mapNumbers(mapCount) as map (map)}
			<i class:passed={passed.has(map)}></i>
		{/each}
	</span>
	<span class="title" aria-hidden="true">{title}</span>
</button>

<style>
	/* A disc of 44 pixels, placed by its center (see Spacing in docs/design-system.md). It keeps
	   the layers of its face to itself: the number of the next stone came over the title of the
	   stone chosen under the pointer (found by the owner on 2026-12-06). Under the pointer, it
	   stands over the others, its title over the robot; the stone chosen keeps the robot over it,
	   which stands astride its top. These are the order of the path, not layers of the screen. */
	.stone {
		position: absolute;
		z-index: 0;
		box-sizing: border-box;
		width: 44px;
		height: 44px;
		margin: -22px 0 0 -22px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		font: var(--weight-strong) var(--size-lead) / 1 var(--font-text);
		cursor: pointer;
	}

	.stone:hover {
		z-index: 4;
	}

	.stone[aria-checked='true']:hover {
		z-index: 1;
	}

	/* A level done: under the pointer, a thin ring closes around it, the teal of its disc beyond a
	   rim of the ground, 3 and 5.5 pixels as the mock-up draws it. */
	.done {
		background: var(--passed);
		color: var(--on-passed);
		transition: box-shadow var(--duration-fade) var(--ease-appear);
	}

	.done:hover {
		box-shadow:
			0 0 0 3px var(--home-rim),
			0 0 0 5.5px var(--passed);
	}

	/* The level to play: the white of the robot, ringed with the amber of the path, 3.5 pixels
	   as the mock-up draws it. */
	.open {
		border: 3.5px solid var(--accent);
		background: var(--robot-body);
		color: var(--robot-ink);
	}

	.locked {
		background: var(--home-locked-stone);
		color: var(--weak);
	}

	/* Its face, clipped to its circle, with its number. */
	.disc {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		overflow: hidden;
		border-radius: 50%;
	}

	/* A level open: under the pointer, the visor of the robot takes the place of its number, as
	   the mock-up draws it, 32 by 16 pixels, and pops; its eyes, drawn apart so that they move
	   alone, pop with it, then search around and blink; they go back without popping, which would
	   take them past nothing. The number stands over the face until then. */
	.number {
		position: relative;
		z-index: 1;
	}

	.open .disc::before,
	.open .disc::after {
		content: '';
		position: absolute;
		top: calc(50% - 8px);
		left: calc(50% - 16px);
		width: 32px;
		height: 16px;
		scale: 0;
		transition: scale var(--duration-appear) var(--ease-appear);
	}

	.open .disc::before {
		border-radius: 8px;
		background: var(--robot-ink);
	}

	.open .disc::after {
		background:
			radial-gradient(circle at 10px 8px, var(--robot-eyes) 3.4px, transparent 3.9px),
			radial-gradient(circle at 22px 8px, var(--robot-eyes) 3.4px, transparent 3.9px);
	}

	.open .number {
		transition: opacity var(--duration-fade) var(--ease-appear);
	}

	.open:hover .number {
		opacity: 0;
	}

	.open:hover .disc::before,
	.open:hover .disc::after {
		scale: 1;
		transition-timing-function: var(--ease-pop);
	}

	.open:hover .disc::after {
		animation: search 2.2s var(--duration-appear) var(--ease-move) infinite;
	}

	/* The eyes look left, then right, come back and blink, every 2.2 seconds (see Scenes in
	   docs/design-system.md). */
	@keyframes search {
		0%,
		12%,
		84%,
		96%,
		100% {
			transform: none;
		}

		22%,
		40% {
			transform: translateX(-3px);
		}

		50%,
		72% {
			transform: translateX(3px);
		}

		90% {
			transform: scaleY(0.12);
		}
	}

	/* One square of 12 pixels per map, astride the bottom of the stone, 38 pixels under the top of
	   its box, as the mock-up draws them: 3.5 pixels less on the ring of the level to play. A rim
	   of the ground detaches them from the stone and the path. */
	.squares {
		position: absolute;
		top: 38px;
		left: 50%;
		display: flex;
		gap: var(--space-4);
		transform: translateX(-50%);
	}

	.open .squares {
		top: 34.5px;
	}

	i {
		box-sizing: border-box;
		width: 12px;
		height: 12px;
		border-radius: var(--radius-mark);
		background: var(--idle);
		box-shadow: 0 0 0 2px var(--home-rim);
	}

	i.passed {
		background: var(--passed);
	}

	.locked i {
		background: var(--home-locked-stone);
	}

	/* Its title, on hover, beside it: on its right, or on its left near the right end. It takes no
	   pointer: it passes over the next stone, which a click must reach (found by the review of
	   2026-12-06). */
	.title {
		display: none;
		pointer-events: none;
		position: absolute;
		top: 50%;
		left: calc(100% + var(--space-8));
		padding: var(--space-4) var(--space-8);
		border: var(--pop-border);
		border-radius: var(--radius);
		background: var(--pop);
		box-shadow: var(--pop-shadow);
		color: var(--text);
		font: var(--weight-control) var(--size-text) / var(--line-title) var(--font-text);
		white-space: nowrap;
		transform: translateY(-50%);
	}

	.title-left .title {
		right: calc(100% + var(--space-8));
		left: auto;
	}

	.stone:hover .title {
		display: block;
	}

	/* For a learner who asked for less motion, the ring and the visor are there at once, the eyes
	   still. */
	@media (prefers-reduced-motion: reduce) {
		.done,
		.open .number,
		.open .disc::before,
		.open .disc::after {
			transition: none;
		}

		.open:hover .disc::after {
			animation: none;
		}
	}
</style>
