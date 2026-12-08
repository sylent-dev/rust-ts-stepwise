<!-- The level chosen, on the right of the home screen (see Home screen in specs.md): its chapter,
     its number and its title, the scene of the map shown, its goal, then at the bottom the tiles of
     its maps and one button, **Play**, or **Locked**, greyed, on a level locked, whose goal gives
     way to the level to finish first, and the field of a level code under it. Only **Play** opens
     the level, on the map shown, so that the learner reads the goal first; a right code typed in
     the field opens its level, and the keyboard goes to **Play**. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { t } from '#lib/i18n.ts';
	import type { Shortcut } from '#lib/shell/commands.ts';
	import BarButton from '#lib/shell/bar-button.svelte';
	import MarkedText from '#lib/shell/marked-text.svelte';
	import { releasedEnter } from '#lib/shell/release-enter.ts';
	import CodeField from './code-field.svelte';
	import {
		tileId,
		tilesAreTabs,
		type CodeMatch,
		type PanelContent,
		type PanelMaps
	} from './level-panel.ts';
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
		/** The level of a code typed in the field of a level locked, if a level has it. */
		findCode: (typed: string) => CodeMatch | undefined;
		/** Opens the level of a right code, by its number, and chooses it. */
		onunlock: (number: number) => void;
	}

	let {
		chapter,
		chapterSaid,
		level,
		content,
		maps,
		shortcuts,
		onshow,
		onplay,
		findCode,
		onunlock
	}: Props = $props();

	/** **Play**, which takes the keyboard once a code has opened the level. */
	let play: HTMLButtonElement | undefined = $state();

	/**
	 * Enter plays once let go, after a press on **Play** itself (release-enter.ts): Enter held on
	 * the field of a code would reach it, since it takes the keyboard as the code opens the level.
	 */
	const enter = releasedEnter(() => {
		onplay();
	});

	/**
	 * Opens the level of a right code, then gives the keyboard to **Play** in place of the field,
	 * which goes with it: Enter again plays the level. The panel stays in sight, so the focus
	 * scrolls nothing, which would stop the path on its way to the stone of the code.
	 */
	async function unlock(number: number): Promise<void> {
		onunlock(number);
		await tick();
		play?.focus({ preventScroll: true });
	}

	const heading = $props.id();
	const scene = `${heading}-scene`;

	/** The tile of the map shown, when the tiles are tabs: the scene is its panel. */
	const tab = $derived(tilesAreTabs(maps) ? tileId(scene, maps.shown) : undefined);
</script>

<aside class="panel" aria-labelledby={heading}>
	<p class="chapter">
		<span aria-hidden="true">{chapter}</span><span class="said">{chapterSaid}</span>
	</p>
	<h2 id={heading}>{level}</h2>
	{#if maps.scene}
		<PanelScene map={maps.scene} id={scene} {tab} waiting={maps.waiting} />
	{/if}
	{#if content.kind === 'open'}
		<p class="goal"><MarkedText text={content.goal} {shortcuts} /></p>
	{:else}
		<p class="goal">{t('locked-text', { level: content.toPlay })}</p>
		<!-- Empty again on each level locked chosen. -->
		{#key level}
			<CodeField
				{findCode}
				onunlock={(number: number) => {
					void unlock(number);
				}}
			/>
		{/key}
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
			<BarButton bind:element={play} alone {...enter} onclick={onplay}>{t('home-play')}</BarButton>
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
