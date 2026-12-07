<!-- The scene of the panel of the home screen (see Home screen in specs.md): the whole map shown,
     with its goal marks, on the gray of the block of the map, its cells as large as the scene
     allows up to 40 pixels (panel-scene.ts), its robot waiting on the level to play and still
     otherwise; the panel of the tiles of the maps, when they are tabs. -->
<script lang="ts">
	import MapView from '#lib/map/map-view.svelte';
	import { sceneSide, type SceneMap } from './panel-scene.ts';

	interface Props {
		map: SceneMap;
		/** The id of the scene, which the tiles show. */
		id: string;
		/** The id of the tile of the map shown, when the tiles are tabs: the scene is their panel. */
		tab: string | undefined;
		/** Whether its robot waits, looking around: on the level to play. */
		waits: boolean;
	}

	let { map, id, tab, waits }: Props = $props();

	/** The room the map has, inside the margin of the scene. */
	let room = $state<DOMRectReadOnly>();
</script>

<div
	class="scene"
	{id}
	role={tab === undefined ? undefined : 'tabpanel'}
	aria-labelledby={tab}
	bind:contentRect={room}
>
	{#if room}
		<MapView
			scene={{ world: map.world }}
			goals={map.goals}
			side={sceneSide(room, map.world)}
			waiting={waits}
		/>
	{/if}
</div>

<style>
	/* As high as the mock-up draws it, on the whole width of the panel; the margin leaves room to
	   the shadow of the map. */
	.scene {
		flex: none;
		display: grid;
		place-items: center;
		box-sizing: border-box;
		height: 240px;
		padding: var(--space-8);
		overflow: hidden;
		background: var(--map-block);
	}
</style>
