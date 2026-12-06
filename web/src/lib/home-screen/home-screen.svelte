<!-- The home screen under its header (see Home screen in specs.md): the path of the levels on the
     left, the level chosen on the right, both keeping their size, centered in the window, on the
     grid of the ground. It opens with the first level not done chosen, or the last one once every
     level is done; a click or an arrow on the path chooses another, and only **Play** opens it. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n.ts';
	import { levelShortcutKeys } from '#lib/level-screen/level-shortcuts.ts';
	import { chapterMessage, inChapters, levelMessage } from '#lib/levels/levels.ts';
	import { currentPlatform } from '#lib/platform.ts';
	import { currentProgress } from '#lib/progress/current-progress.svelte.ts';
	import { levelToPlay } from '#lib/progress/progress.ts';
	import { SMALLEST_WINDOW } from '#lib/shell/window-size.ts';
	import HomePath from './home-path.svelte';
	import LevelPanel from './level-panel.svelte';
	import type { PanelContent } from './level-panel.ts';
	import type { PathLevel } from './path-level-files.ts';
	import { firstChosen, romanNumeral } from './path-levels.ts';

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

	/** The level chosen: the one picked, or the one the screen opens with. */
	const chosen = $derived(picked ?? firstChosen(progress, names));

	/** The keys of the shortcuts that a goal names, as the level screen gives them. */
	const shortcuts = levelShortcutKeys(currentPlatform());

	/** A level as a sentence names it: `18. Paint a square`. */
	function levelText({ number, name }: PathLevel): string {
		return t('screen-level', { number, title: t(levelMessage(name, 'title')) });
	}

	/**
	 * What the panel shows of the level chosen: its chapter, numbered as its band, its title, and
	 * its goal with **Play**, or on a level locked the level to finish first. Nothing for a number
	 * that no stone gives.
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
			content
		};
	});
</script>

<main class="home-ground">
	<h1 class="said">{t('screen-home')}</h1>
	<div class="center" style:width="{SMALLEST_WINDOW.width}px">
		<HomePath
			{chapters}
			{progress}
			{chosen}
			onchoose={(number: number) => {
				picked = number;
			}}
		/>
		{#if panel}
			<LevelPanel
				chapter={panel.chapter}
				chapterSaid={panel.chapterSaid}
				level={panel.level}
				content={panel.content}
				{shortcuts}
				onplay={() => void goto(resolve(`levels/${String(panel.number)}`))}
			/>
		{/if}
	</div>
</main>

<style>
	main {
		flex: 1;
		min-height: 0;
		display: flex;
		justify-content: center;
	}

	/* The path and the panel, in the width of the smallest window, the panel in the middle of the
	   height; a larger window leaves the room around them to the ground. */
	.center {
		flex: none;
		display: flex;
		align-items: center;
		height: 100%;
	}
</style>
