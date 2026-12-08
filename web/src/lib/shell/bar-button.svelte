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

	/**
	 * Its attributes, but a class: its look is the same everywhere, and a class given would take
	 * the place of `robot-crossing`.
	 */
	interface Props extends Omit<HTMLButtonAttributes, 'class'> {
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
	class="robot-crossing"
	class:is-pointed={crosses}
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
	   it; the robot that crosses it is the class `robot-crossing` (styles/crossing.css), at its
	   size by default. */
	button {
		display: block;
		width: 100%;
		height: 50px;
		padding: 0;
		border: 0;
		font: var(--weight-strong) var(--size-title) var(--font-name);
	}

	.alone {
		border-radius: var(--radius);
		box-shadow: var(--control-shadow);
	}
</style>
