<!-- The row above the map of a level, and of the sandbox (see Level screen in specs.md): the tabs
     of the maps of a level of more than one map, against its left end and without gaps, and the
     button **Legend** against its right end, all on its whole height. The legend of the map opens
     under it; a press on a tab leaves the legend open, so that it lists the elements of the map
     that the tab shows. The button waits for the map: until the core has given it, the legend
     would have nothing to list. -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import type { MapElement } from '#lib/core/core.ts';
	import LegendBubble from '#lib/legend/legend-bubble.svelte';
	import LegendButton from '#lib/legend/legend-button.svelte';
	import MapTabs from './map-tabs.svelte';

	/** The legend of the map shown. */
	interface Legend {
		/** Its id, which its button names. */
		id: string;
		/** The elements of the map shown, in the order of the legend. */
		elements: readonly MapElement[];
		/** The elements that the level shows first in the game, which the legend marks *New*. */
		fresh: readonly MapElement[];
		/** Whether the button carries its dot: the level has new elements, not seen yet. */
		dot: boolean;
	}

	interface Props {
		/** The tabs of the maps, for a level of more than one map. */
		tabs?: ComponentProps<typeof MapTabs> | undefined;
		/** The legend of the map shown, once the core has given the map. */
		legend?: Legend | undefined;
		/** Whether the legend shows. Its button opens and closes it, and it closes itself. */
		legendOpen: boolean;
	}

	let { tabs, legend, legendOpen = $bindable() }: Props = $props();

	let tabList = $state<HTMLElement>();
	let button = $state<HTMLButtonElement>();

	/** A press on the button or on a tab leaves the legend open. */
	function keepsOpen(target: Node): boolean {
		return button?.contains(target) === true || tabList?.contains(target) === true;
	}
</script>

<div class="row">
	{#if tabs}
		<MapTabs {...tabs} bind:element={tabList} />
	{/if}
	{#if legend}
		<LegendButton
			bind:element={button}
			legend={legend.id}
			open={legendOpen}
			dot={legend.dot}
			ontoggle={() => {
				legendOpen = !legendOpen;
			}}
		/>
		<LegendBubble
			id={legend.id}
			elements={legend.elements}
			fresh={legend.fresh}
			{keepsOpen}
			onleave={() => button?.focus()}
			bind:open={legendOpen}
		/>
	{/if}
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
