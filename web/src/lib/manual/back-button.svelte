<!-- The way back from the manual, along the bottom of the column of its sections, as high as the
     header of the other screens (see Manual in specs.md): an amber button that the robot crosses
     backward under the pointer, from right to left. It closes the tab of the manual when a tab of
     Stepwise opened it, which shows again (way-back.ts), and leads to the home screen otherwise,
     in the same tab. A browser that refuses to close the tab is led to the same page in it. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { worldElements } from '#lib/elements.ts';
	import type { WayBackPath } from './way-back.ts';

	interface Props {
		/** What it says: where it leads. */
		label: string;
		/** Whether it closes the tab, rather than leading on in it. */
		closes: boolean;
		/** Where it leads in the tab of the manual, when it doesn't close it or can't. */
		path: WayBackPath;
	}

	let { label, closes, path }: Props = $props();

	/**
	 * Closes the tab of the manual, which shows again the tab that opened it. A browser closes
	 * only a tab that a page opened; one that refuses says so at once (`window.closed`), and the
	 * learner is led there in this tab, rather than left on a button that does nothing.
	 */
	function closeTab() {
		window.close();
		if (!window.closed) void goto(resolve(path));
	}

	/**
	 * Whether the pointer has moved over it, which lets its robot cross it, as on the bar of a
	 * bubble (shell/bar-button.svelte): a page that opens under a pointer left still on its place
	 * would be crossed on its own.
	 */
	let crosses = $state(false);

	/** The robot that crosses it, as the map draws it, turned left by the class. */
	const crossingRobot = `url("${worldElements.robot}")`;
</script>

{#if closes}
	<button
		type="button"
		class="back robot-crossing is-backward"
		class:is-pointed={crosses}
		style:--crossing-robot={crossingRobot}
		onpointermove={() => (crosses = true)}
		onpointerleave={() => (crosses = false)}
		onclick={closeTab}
	>
		<span>{label}</span>
	</button>
{:else}
	<a
		class="back robot-crossing is-backward"
		class:is-pointed={crosses}
		style:--crossing-robot={crossingRobot}
		href={resolve(path)}
		onpointermove={() => (crosses = true)}
		onpointerleave={() => (crosses = false)}
	>
		<span>{label}</span>
	</a>
{/if}

<style>
	/* As high as the header of the other screens with the bar of its progress. The robot is
	   smaller than on a bar of 50 pixels, 30 pixels in the middle of the height, and its paint
	   ends 15 pixels after it, as the mock-up tunes them. */
	.back {
		--crossing-size: 30px;
		--crossing-top: calc(50% - 15px);
		--crossing-start: 36px;
		--crossing-lead: 15px;
		display: flex;
		flex: none;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: 100%;
		height: var(--header-height-with-progress);
		padding: 0 var(--space-16);
		border: 0;
		font: var(--weight-strong) var(--size-text) var(--font-text);
		text-decoration: none;
		cursor: pointer;
	}
</style>
