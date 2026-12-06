<!-- The main button along the whole bottom of a bubble or of a panel, as an amber bar against its
     sides (see Motion in docs/design-system.md): **Let's go** in the bubble of the goal, **Next
     level** on the success panel. Under the pointer, the robot of the map crosses it, its paint
     covering the button behind it, once the pointer has moved over it: a button that appears
     under a pointer left still is under the pointer at once for the browser, and its robot would
     cross it on its own (the success panel, which comes by itself). What it holds is its text;
     the rest goes to the button. Alone, it stands by itself rather than against the sides of a
     panel: **Play** of the title screen. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { worldElements } from '#lib/elements.ts';

	interface Props extends HTMLButtonAttributes {
		/** The button, for the one that gives it the focus. */
		element?: HTMLButtonElement | undefined;
		/** Whether it stands alone, rounded and with the shadow of a control. */
		alone?: boolean;
		/** Its text. */
		children: Snippet;
	}

	let {
		element = $bindable(),
		alone = false,
		children,
		onpointermove,
		onpointerleave,
		...rest
	}: Props = $props();

	/**
	 * Whether the pointer has moved over it since it came, which lets its robot cross it; it waits
	 * again once the pointer has left, for a button hidden then shown again under a pointer left
	 * still (**Let's go** in the bubble of the goal, opened again by the keyboard).
	 */
	let crosses = $state(false);

	/** The robot that crosses the button under the pointer, as the map draws it, turned right. */
	const crossingRobot = `url("${worldElements.robot}")`;
</script>

<button
	bind:this={element}
	type="button"
	class:crosses
	class:alone
	style:--crossing-robot={crossingRobot}
	{...rest}
	onpointermove={(event) => {
		crosses = true;
		onpointermove?.(event);
	}}
	onpointerleave={(event) => {
		crosses = false;
		onpointerleave?.(event);
	}}
>
	<span>{@render children()}</span>
</button>

<style>
	/* An amber bar along the whole bottom, against its sides, 50 pixels high as the mock-up draws
	   it. It keeps the order of its paint, its text and its robot to itself, so that the paint
	   lies behind them, and behind the ring of the keyboard. */
	button {
		position: relative;
		isolation: isolate;
		display: block;
		width: 100%;
		height: 50px;
		padding: 0;
		overflow: hidden;
		border: 0;
		background: var(--accent);
		color: var(--on-accent);
		font: var(--weight-strong) var(--size-title) var(--font-name);
	}

	.alone {
		border-radius: var(--radius);
		box-shadow: var(--control-shadow);
	}

	/* Its text over the paint, under the robot. */
	span {
		position: relative;
		z-index: 1;
	}

	/* On hover, the robot of the map crosses the button at its own size, over the text, and leaves
	   by the right; the paint behind it covers the whole button. Its center and the edge of the
	   paint keep together: the paint ends 26 pixels after the left edge of the robot, which starts
	   52 pixels before the button, 3 pixels under its top, as the mock-up tunes them. When the
	   pointer leaves, the robot and the paint fade together where they are, then go back to the
	   left, unseen: a pointer that comes back meanwhile sets them off again from there, together. */
	button::before,
	button::after {
		content: '';
		position: absolute;
		pointer-events: none;
	}

	button::before {
		z-index: -1;
		inset: 0 calc(100% + 26px) 0 0;
		opacity: 0;
		background: var(--accent-hover);
		transition:
			opacity var(--duration-appear) var(--ease-appear),
			right 0s var(--duration-appear);
	}

	button::after {
		z-index: 2;
		top: 3px;
		left: -52px;
		width: 44px;
		height: 44px;
		opacity: 0;
		transform: rotate(90deg);
		background: var(--crossing-robot) center / contain no-repeat;
		transition:
			opacity var(--duration-appear) var(--ease-appear),
			left 0s var(--duration-appear);
	}

	.crosses:hover::before {
		right: -26px;
		opacity: 1;
		transition:
			right var(--duration-stroke) var(--ease-stroke),
			opacity 0s;
	}

	.crosses:hover::after {
		left: calc(100% + 4px);
		opacity: 1;
		transition:
			left var(--duration-stroke) var(--ease-stroke),
			opacity 0s;
	}

	/* Nothing moves for a learner who asked for less motion: the button only lights up. */
	@media (prefers-reduced-motion: reduce) {
		button::before,
		button::after {
			display: none;
		}

		.crosses:hover {
			background: var(--accent-hover);
		}
	}
</style>
