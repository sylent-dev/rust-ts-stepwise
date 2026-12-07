<!-- The tiles of the maps of the level chosen, at the bottom of the panel of the home screen (see
     Home screen in specs.md): one per map, which speak as the tabs of the maps of the level screen,
     pale teal once passed, full teal when also shown, a lighter grey for a map shown not passed.
     In a level open of more than one map, they are tabs, the scene their panel: a click shows its
     map, which **Play** then opens, and the keys are those of the tabs of a web page, Tab on the
     tile shown, the arrows, Home and End to another one (shell/tab-keys.ts); under the pointer,
     the head of the robot rises from behind a tile not shown, its eyes searching around.
     Otherwise they only tell the maps: none is shown on a level locked, flat slate, and the one
     map of a level is. -->
<script lang="ts">
	import { worldElements } from '#lib/elements.ts';
	import { t } from '#lib/i18n.ts';
	import { mapNumbers } from '#lib/levels/level-maps.ts';
	import { tabAfter } from '#lib/shell/tab-keys.ts';
	import { tileId, tilesAreTabs } from './level-panel.ts';

	interface Props {
		/** The number of maps of the level. */
		count: number;
		/** The number of the map shown, from 1; none on a level locked. */
		shown: number | undefined;
		/** The maps whose tiles are teal, by their numbers. */
		passed: ReadonlySet<number>;
		/** The id of the scene, the panel of the tiles when they are tabs. */
		scene: string;
		/** Shows a map, by its number. */
		onchoose: (map: number) => void;
	}

	let { count, shown, passed, scene, onchoose }: Props = $props();

	const maps = $derived(mapNumbers(count));

	/** Whether a tile shows its map: on a level open of more than one map. */
	const tabs = $derived(tilesAreTabs({ count, shown }));

	/**
	 * Whether the tile of a map is teal, and says so: never on a level locked, whose tiles are flat
	 * slate, even with a map that a code passed before.
	 */
	function isPassed(map: number): boolean {
		return shown !== undefined && passed.has(map);
	}

	/** The id of the sentence that tells a screen reader that a map has passed, which the teal shows. */
	const passedId = $derived(`${scene}-passed`);

	/** The robot whose head rises from behind a tile, as the map draws it. */
	const head = `url("${worldElements.robot}")`;

	/** The buttons of the tiles, by the numbers of their maps, which the arrows give the focus to. */
	const buttons: Partial<Record<number, HTMLButtonElement>> = $state({});

	function onkeydown(event: KeyboardEvent) {
		if (shown === undefined) return;
		const index = tabAfter(event, shown - 1, count);
		if (index === undefined) return;
		event.preventDefault();
		onchoose(index + 1);
		buttons[index + 1]?.focus();
	}
</script>

{#if tabs}
	<div class="tiles" role="tablist" aria-label={t('map-tabs-name')} style:--tile-head={head}>
		{#each maps as map (map)}
			{@const isShown = map === shown}
			<button
				type="button"
				role="tab"
				class="tile"
				class:is-shown={isShown}
				class:is-passed={isPassed(map)}
				id={tileId(scene, map)}
				aria-selected={isShown}
				aria-controls={scene}
				aria-describedby={isPassed(map) ? passedId : undefined}
				tabindex={isShown ? 0 : -1}
				bind:this={buttons[map]}
				{onkeydown}
				onclick={() => {
					if (!isShown) onchoose(map);
				}}>{t('map-tab', { map })}</button
			>
		{/each}
		<span id={passedId} hidden>{t('home-map-passed')}</span>
	</div>
{:else}
	<ul class="tiles" aria-label={t('map-tabs-name')}>
		{#each maps as map (map)}
			<li
				class="tile"
				class:is-shown={map === shown}
				class:is-passed={isPassed(map)}
				class:is-locked={shown === undefined}
			>
				{#if isPassed(map)}
					<span aria-hidden="true">{t('map-tab', { map })}</span><span class="said"
						>{t('home-map-tile-passed', { map })}</span
					>
				{:else}
					{t('map-tab', { map })}
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<style>
	.tiles {
		display: flex;
		gap: var(--space-8);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* As large as the mock-up draws them, a word on each, beside each other. */
	.tile {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		width: 74px;
		height: 26px;
		padding: 0;
		border: 0;
		border-radius: var(--radius);
		background: var(--chip);
		color: var(--text);
		font: inherit;
		font-weight: var(--weight-control);
	}

	/* A map shown and not passed is a lighter grey, without border: the amber is kept for the
	   actions. */
	.tile.is-shown {
		background: var(--home-tile-shown);
		font-weight: var(--weight-strong);
	}

	/* A map passed: a pale teal, full on the map shown. */
	.tile.is-passed {
		background: var(--passed-soft);
		color: var(--text);
	}

	.tile.is-passed.is-shown {
		background: var(--passed);
		color: var(--on-passed);
	}

	/* The maps of a level locked: flat slate, as its stone and its squares. */
	.tile.is-locked {
		background: var(--home-locked);
		color: var(--weak);
	}

	/* Under the pointer, the head of the robot rises 27 pixels from behind a tile not shown, as
	   the mock-up draws it: the top of robot.svg at 91 pixels, its body without its tracks, then
	   its visor drawn again, 34.3 by 15.7 pixels, with eyes of its own that search around. It is
	   taller than the tile, so it is hidden at rest; the tiles keep their order to themselves, so
	   that it stands over the panel and behind its tile. It pops as it rises, and goes back
	   without popping. Never behind the tile shown, where a click does nothing (the owner,
	   2026-12-07). */
	[role='tablist'] {
		isolation: isolate;
	}

	[role='tab'] {
		position: relative;
	}

	[role='tab']::before,
	[role='tab']::after {
		content: '';
		position: absolute;
		z-index: -1;
		opacity: 0;
		pointer-events: none;
		transition:
			transform var(--duration-appear) var(--ease-appear),
			opacity var(--duration-fade) var(--ease-appear);
	}

	[role='tab']::before {
		top: 0;
		left: calc(50% - 24px);
		width: 48px;
		height: 29px;
		border-radius: 14px 14px 0 0;
		background: var(--tile-head) -21.5px -18.5px / 91px 91px no-repeat;
	}

	[role='tab']::after {
		top: 7.2px;
		left: calc(50% - 17.1px);
		width: 34.3px;
		height: 15.7px;
		border-radius: 7.9px;
		background:
			radial-gradient(circle at 9.3px 7.9px, var(--robot-eyes) 4px, transparent 4.5px),
			radial-gradient(circle at 25px 7.9px, var(--robot-eyes) 4px, transparent 4.5px),
			var(--robot-ink);
	}

	[role='tab']:not(.is-shown):hover::before,
	[role='tab']:not(.is-shown):hover::after {
		opacity: 1;
		transform: translateY(-27px);
		transition-timing-function: var(--ease-pop), var(--ease-appear);
	}

	[role='tab']:not(.is-shown):hover::after {
		animation: search 2.2s var(--duration-appear) var(--ease-move) infinite;
	}

	/* Its eyes look left, then right, and come back, every 2.2 seconds, as those of the visor of a
	   stone (path-stone.svelte); the visor stays. */
	@keyframes search {
		0%,
		12%,
		84%,
		100% {
			background-position: 0 0;
		}

		22%,
		40% {
			background-position:
				-3px 0,
				-3px 0;
		}

		50%,
		72% {
			background-position:
				3px 0,
				3px 0;
		}
	}

	/* For a learner who asked for less motion, the head is there at once, still. */
	@media (prefers-reduced-motion: reduce) {
		[role='tab']::before,
		[role='tab']::after {
			transition: none;
		}

		[role='tab']:not(.is-shown):hover::after {
			animation: none;
		}
	}
</style>
