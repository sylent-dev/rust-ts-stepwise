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
	import type { PathLevel } from './home-levels.ts';
	import HomePath from './home-path.svelte';
	import LevelPanel from './level-panel.svelte';
	import { firstChosen, stoneState } from './path-levels.ts';

	interface Props {
		/** The levels, in their order. */
		levels: readonly PathLevel[];
	}

	let { levels }: Props = $props();

	/** The stable names of the levels, in their order. */
	const names = $derived(levels.map(({ name }) => name));

	const progress = $derived(currentProgress());

	/** The level that the learner has chosen, once they have. */
	let picked: number | undefined = $state();

	/** The level chosen: the one picked, or the one the screen opens with. */
	const chosen = $derived(picked ?? firstChosen(progress, names));

	const level = $derived(levels[chosen - 1]);

	/** The keys of the shortcuts that a goal names, as the level screen gives them. */
	const shortcuts = levelShortcutKeys(currentPlatform());

	/** A level as a sentence names it: `18. Paint a square`. */
	function levelText(number: number): string {
		const name = names[number - 1] ?? '';
		return t('screen-level', { number, title: t(levelMessage(name, 'title')) });
	}

	/** Its chapter, numbered from 1: `4. Look and decide`. */
	const chapter = $derived.by(() => {
		const chapters = inChapters(levels).map(({ chapter }) => chapter);
		const name = level?.chapter ?? '';
		return t('home-chapter', {
			number: chapters.indexOf(name) + 1,
			title: t(chapterMessage(name, 'title'))
		});
	});

	/** The level to finish first, when the level chosen is locked. */
	const toPlay = $derived(levelToPlay(progress, names, chosen));
</script>

<main class="home-ground">
	<div class="center" style:width="{SMALLEST_WINDOW.width}px">
		<HomePath
			{levels}
			{progress}
			{chosen}
			onchoose={(number: number) => {
				picked = number;
			}}
		/>
		{#if level}
			<LevelPanel
				{chapter}
				level={levelText(level.number)}
				text={toPlay === undefined
					? t(levelMessage(level.name, 'goal'))
					: t('locked-text', { level: levelText(toPlay) })}
				{shortcuts}
				locked={stoneState(progress, names, level.number) === 'locked'}
				onplay={() => void goto(resolve(`levels/${String(level.number)}`))}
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
