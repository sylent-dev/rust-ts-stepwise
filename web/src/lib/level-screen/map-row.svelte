<!-- The row above the map of a level, and of the sandbox (see Level screen in specs.md): the tabs
     of the maps of a level of more than one map, against its left end and without gaps, and the
     button **Legend** against its right end, all on its whole height. The legend of the map opens
     under it; a press in the row leaves the legend open, so that a tab shows another map under
     it, whose elements it lists then. -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import type { MapElement } from '#lib/core/core.ts';
	import LegendBubble from '#lib/legend/legend-bubble.svelte';
	import LegendButton from '#lib/legend/legend-button.svelte';
	import MapTabs from './map-tabs.svelte';

	interface Props {
		/** The tabs of the maps, for a level of more than one map. */
		tabs?: ComponentProps<typeof MapTabs> | undefined;
		/** The id of the legend, which its button names. */
		legend: string;
		/** The elements of the map shown, in the order of the legend. */
		elements: readonly MapElement[];
		/** The elements that the level shows first in the game, which the legend marks *New*. */
		fresh: readonly MapElement[];
		/** Whether the button carries its dot: the level has new elements, not seen yet. */
		dot: boolean;
		/** Whether the legend shows. Its button opens and closes it, and it closes itself. */
		legendOpen: boolean;
	}

	let { tabs, legend, elements, fresh, dot, legendOpen = $bindable() }: Props = $props();

	let row = $state<HTMLElement>();
</script>

<div class="row" bind:this={row}>
	{#if tabs}
		<MapTabs {...tabs} />
	{/if}
	<LegendButton
		{legend}
		open={legendOpen}
		{dot}
		ontoggle={() => {
			legendOpen = !legendOpen;
		}}
	/>
	<LegendBubble id={legend} {elements} {fresh} {row} bind:open={legendOpen} />
</div>

<style>
	/* The row, in the tone of the bands, above the block of the map; the legend opens under it. */
	.row {
		position: relative;
		flex: none;
		display: flex;
		align-items: stretch;
		height: var(--map-row-height);
		background: var(--band);
	}
</style>
