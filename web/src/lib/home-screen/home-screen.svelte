<!-- The home screen under its header (see Home screen in specs.md): the path of the levels on the
     left, the level chosen on the right, both keeping their size, centered in the window, on the
     grid of the ground. The whole screen scrolls over the ground, as a page, its bar at the right
     edge of the window, the panel staying in the middle of the height. It opens with the last
     level open that isn't done chosen, or the last one once every level is done; a click or an
     arrow on the path chooses another, a tile of the panel another of its maps, the code of a
     level typed in the panel of a level locked the level of the code, and only **Play** opens
     it, on the map shown. The end of the path opens the panel of the robot driving licence. Once
     **Clear all progress** has put every level back in its first state, here or in another tab, the
     first level is chosen again. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { openingCode } from '#lib/code/current-code.ts';
	import { t } from '#lib/i18n.ts';
	import { mapQuery } from '#lib/levels/level-maps.ts';
	import { chapterMessage, inChapters, levelMessage } from '#lib/levels/levels.ts';
	import LicencePanel from '#lib/licence/licence-panel.svelte';
	import {
		currentProgress,
		keepOpenedByCode,
		onCleared
	} from '#lib/progress/current-progress.svelte.ts';
	import { isOpen, levelToPlay, progressOf } from '#lib/progress/progress.ts';
	import { SMALLEST_WINDOW } from '#lib/shell/window-size.ts';
	import HomePath from './home-path.svelte';
	import type { PathReveal } from './home-path.ts';
	import { levelOfCode } from './level-codes.ts';
	import LevelPanel from './level-panel.svelte';
	import type { CodeMatch, PanelContent, PanelMaps } from './level-panel.ts';
	import { mapsChoice, type PickedMap } from './panel-maps.ts';
	import { sceneMap } from './panel-scene.ts';
	import type { PathLevel } from './path-level-files.ts';
	import { firstChosen, romanNumeral, squaresPassed, stoneState } from './path-levels.ts';

	interface Props {
		/** The levels, in their order. */
		levels: readonly PathLevel[];
	}

	let { levels }: Props = $props();

	/** The chapters, in their order, each with its levels: the bands and the panel number them. */
	const chapters = $derived(inChapters(levels));

	/** The stable names of the levels, in their order. */
	const names = $derived(levels.map(({ name }) => name));

	const progress = $derived(currentProgress());

	/** The level that the learner has chosen, once they have. */
	let picked: number | undefined = $state();

	/** The path, which brings the stone of the level of a code into sight. */
	let path: PathReveal | undefined = $state();

	/** The level chosen: the one picked, or the one the screen opens with. */
	const chosen = $derived(picked ?? firstChosen(progress, names));

	/** The map that a tile has shown, with its level, until a stone is chosen. */
	let pickedMap: PickedMap | undefined = $state();

	/** Whether the panel of the licence shows. */
	let licenceOpen = $state(false);

	/** A level as a sentence names it: `18. Paint a square`. */
	function levelText({ number, name }: PathLevel): string {
		return t('screen-level', { number, title: t(levelMessage(name, 'title')) });
	}

	/**
	 * What the panel shows of the level chosen: its chapter, numbered as its band, its title, its
	 * goal with **Play**, or on a level locked the level to finish first, and its maps, the one
	 * shown and its scene. Nothing for a number that no stone gives.
	 */
	const panel = $derived.by(() => {
		const level = levels[chosen - 1];
		if (level === undefined) return undefined;
		const place = chapters.findIndex(({ chapter }) => chapter === level.chapter);
		const before = levelToPlay(progress, names, level.number);
		const toPlay = before === undefined ? undefined : levels[before - 1];
		if (place === -1 || (before !== undefined && toPlay === undefined)) return undefined;
		const content: PanelContent =
			toPlay === undefined
				? { kind: 'open', goal: t(levelMessage(level.name, 'goal')) }
				: { kind: 'locked', toPlay: levelText(toPlay) };
		const title = t(chapterMessage(level.chapter, 'title'));
		return {
			number: level.number,
			chapter: t('home-chapter', { number: romanNumeral(place + 1), title }),
			chapterSaid: t('home-chapter', { number: place + 1, title }),
			level: levelText(level),
			content,
			maps: panelMaps(level)
		};
	});

	/**
	 * The level of a code typed in the panel of a level locked, if a level has it: its number, as a
	 * sentence names it, and whether it is open already.
	 */
	function findCode(typed: string): CodeMatch | undefined {
		const level = levelOfCode(levels, typed);
		if (level === undefined) return undefined;
		return {
			number: level.number,
			level: levelText(level),
			open: isOpen(progress, names, level.number)
		};
	}

	/** Chooses a level: its panel shows the map it opens on. */
	function choose(number: number): void {
		picked = number;
		pickedMap = undefined;
	}

	/**
	 * Opens the level of a right code, and every level before it, then chooses it: the robot goes
	 * there, its stone in sight, and its panel shows **Play**. The level chosen first stays locked
	 * when it comes after it (decided on 2026-12-08).
	 */
	function unlock(number: number): void {
		const level = levels[number - 1];
		if (level === undefined) return;
		if (!isOpen(progress, names, number)) keepOpenedByCode(level.name);
		path?.reveal(number);
		choose(number);
	}

	// Every level back in its first state: the screen chooses the level it opens with again, the
	// first, its stone brought into sight, and forgets the map that a tile showed.
	$effect(() =>
		onCleared(() => {
			path?.reveal(firstChosen(currentProgress(), names));
			picked = undefined;
			pickedMap = undefined;
		})
	);

	/**
	 * The maps of a level, as the panel shows them: their tiles teal as its squares on the path, the
	 * one a tile has shown or the one the level opens on, and the scene of that map, at its start or
	 * as the learner's own code left it on a level done.
	 */
	function panelMaps(level: PathLevel): PanelMaps {
		const state = stoneState(progress, names, level.number);
		const kept = progressOf(progress, level.name);
		const code = openingCode(level.name, level.startingCode).text;
		const passed = squaresPassed(kept, code, level.mapCount);
		const { shown, drawn, drawnBy, waiting } = mapsChoice({
			level: level.number,
			state,
			kept,
			passed,
			count: level.mapCount,
			picked: pickedMap
		});
		return {
			count: level.mapCount,
			shown,
			passed,
			scene: sceneMap(level.text, drawn, drawnBy),
			waiting
		};
	}
</script>

<main class="home-ground">
	<!-- Never a stop of Tab, which Firefox makes of a block that scrolls: the stones and the panel
	     are reached by the keyboard, and scroll it. -->
	<div class="scroll" tabindex="-1">
		<h1 class="said">{t('screen-home')}</h1>
		<div class="center" style:width="{SMALLEST_WINDOW.width}px">
			<HomePath
				bind:this={path}
				{chapters}
				{progress}
				{chosen}
				onchoose={choose}
				{licenceOpen}
				onlicence={() => (licenceOpen = true)}
			/>
			{#if panel}
				<div class="side">
					<LevelPanel
						chapter={panel.chapter}
						chapterSaid={panel.chapterSaid}
						level={panel.level}
						content={panel.content}
						maps={panel.maps}
						onshow={(map: number) => {
							pickedMap = { level: panel.number, map };
						}}
						onplay={() =>
							void goto(
								resolve(`levels/${String(panel.number)}${mapQuery(panel.maps.shown ?? 1)}`)
							)}
						{findCode}
						onunlock={unlock}
					/>
				</div>
			{/if}
		</div>
	</div>
</main>
<LicencePanel bind:open={licenceOpen} />

<style>
	main {
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
	}

	/* The whole screen scrolls, so that its bar stands at the right edge of the window, rather
	   than between the path and the panel, and the wheel scrolls the path from anywhere (the
	   owner, 2026-12-07), over the grid of the ground, which stays. It is a container, so that
	   the panel takes its height. */
	.scroll {
		overflow: hidden auto;
		container-type: size;
	}

	/* The path and the panel, in the width of the smallest window, at least as high as the
	   screen; a larger window leaves the room around them to the ground. */
	.center {
		display: flex;
		min-height: 100%;
		margin: 0 auto;
	}

	/* The panel stays in the middle of the height while the path scrolls. */
	.side {
		position: sticky;
		top: 0;
		display: flex;
		align-items: center;
		height: 100cqh;
	}
</style>
