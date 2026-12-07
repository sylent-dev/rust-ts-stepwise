<!-- The level chosen, on the right of the home screen (see Home screen in specs.md): its chapter,
     its number and its title, the scene of the map shown, its goal, then at the bottom the tiles of
     its maps and one button, **Play**, or **Locked**, greyed, on a level locked, whose goal gives
     way to the level to finish first. Only **Play** opens the level, on the map shown, so that the
     learner reads the goal first. The field of a code comes at step 21i. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import type { Shortcut } from '#lib/shell/commands.ts';
	import BarButton from '#lib/shell/bar-button.svelte';
	import MarkedText from '#lib/shell/marked-text.svelte';
	import { tileId, tilesAreTabs, type PanelContent, type PanelMaps } from './level-panel.ts';
	import MapTiles from './map-tiles.svelte';
	import PanelScene from './panel-scene.svelte';

	interface Props {
		/** Its chapter, numbered as its band: `Chapter IV · Look and decide`. */
		chapter: string;
		/** The same, as a screen reader hears it, in figures: `Chapter 4 · Look and decide`. */
		chapterSaid: string;
		/** The level: `18. Paint a square`. */
		level: string;
		content: PanelContent;
		maps: PanelMaps;
		/** The keys of the shortcuts that its goal may name, as the bubble of the goal draws them. */
		shortcuts: ReadonlyMap<string, Shortcut>;
		/** Shows a map, by its number, when a tile is clicked. */
		onshow: (map: number) => void;
		onplay: () => void;
	}

	let { chapter, chapterSaid, level, content, maps, shortcuts, onshow, onplay }: Props = $props();

	const heading = $props.id();
	const scene = `${heading}-scene`;

	/** The tile of the map shown, when the tiles are tabs: the scene is its panel. */
	const tab = $derived(
		tilesAreTabs(maps) && maps.shown !== undefined ? tileId(scene, maps.shown) : undefined
	);
</script>

<aside class="panel" aria-labelledby={heading}>
	<p class="chapter">
		<span aria-hidden="true">{chapter}</span><span class="said">{chapterSaid}</span>
	</p>
	<h2 id={heading}>{level}</h2>
	{#if maps.scene}
		<PanelScene map={maps.scene} id={scene} {tab} />
	{/if}
	{#if content.kind === 'open'}
		<p class="goal"><MarkedText text={content.goal} {shortcuts} /></p>
	{:else}
		<p class="goal">{t('locked-text', { level: content.toPlay })}</p>
	{/if}
	<div class="bottom">
		<MapTiles
			count={maps.count}
			shown={maps.shown}
			passed={maps.passed}
			{scene}
			onchoose={onshow}
		/>
		{#if content.kind === 'open'}
			<BarButton alone onclick={onplay}>{t('home-play')}</BarButton>
		{:else}
			<button type="button" class="locked" disabled>{t('home-locked')}</button>
		{/if}
	</div>
</aside>

<style>
	/* As large as the mock-up draws it, beside the path, on the surface of a panel. */
	.panel {
		flex: none;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: 360px;
		height: 640px;
		padding: var(--space-16);
		background: var(--surface);
		box-shadow: var(--map-shadow);
	}

	.chapter {
		margin: 0;
		color: var(--weak);
		font-size: var(--size-small);
	}

	h2 {
		margin: var(--space-2) 0 var(--space-12);
		color: var(--text);
		font: var(--weight-strong) var(--size-title) / var(--line-title) var(--font-text);
	}

	.goal {
		margin: var(--space-12) 0 0;
		line-height: var(--line-text);
	}

	/* The tiles of the maps and the one button, at the bottom of the panel. */
	.bottom {
		display: flex;
		flex-direction: column;
		gap: var(--space-12);
		margin-top: auto;
	}

	/* 50 pixels high, as **Play**. */
	.locked {
		display: block;
		width: 100%;
		height: 50px;
		padding: 0;
		border: 0;
		border-radius: var(--radius);
		background: var(--hover);
		color: var(--weak);
		font: inherit;
		font-size: var(--size-lead);
	}
</style>
