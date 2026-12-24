<!-- The level screen of a level: the page loads its file, the core reads it, and the screen plays
     on the map that the address shows, `/levels/18?map=2`, its first map without a parameter (see
     Variants in specs.md). A tab of a map changes the address without a new entry in the history
     of the browser, nor loading the page again: SvelteKit keeps that address in `page.shallow`, so
     the address alone says which map is shown. An address with a map that the level doesn't have
     shows its first map, and loses that parameter. A level still locked shows a message in its
     place, until it opens (see Error handling in specs.md); one that **Clear all progress** locks
     from its own screen leads to the home screen (see Settings in specs.md). -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Level } from '#lib/core/core.ts';
	import { fromCore } from '#lib/core/core-ready.svelte.ts';
	import { findMessage, t } from '#lib/i18n.ts';
	import LevelScreen from '#lib/level-screen/level-screen.svelte';
	import { levelPlayground } from '#lib/level-screen/playground.ts';
	import { mapAt, mapQuery } from '#lib/levels/level-maps.ts';
	import { chapterMessage, levelMessage } from '#lib/levels/levels.ts';
	import LockedLevel from '#lib/levels/locked-level.svelte';
	import { translated } from '#lib/levels/starting-codes.ts';
	import { earnLicence } from '#lib/licence/current-licence.svelte.ts';
	import { currentProgress, onCleared } from '#lib/progress/current-progress.svelte.ts';
	import { isOpen, levelsDone, levelToPlay } from '#lib/progress/progress.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** The level of the address. */
	const shownLevel = $derived(data.level);

	/** The stable names of the levels, in their order. */
	const names = $derived(data.levels.map(({ name }) => name));

	const title = $derived(t(levelMessage(shownLevel.name, 'title')));

	/**
	 * Whether the screen is leading to the home screen, since **Clear all progress**, here, has
	 * locked its level: it stays as it is meanwhile, a moment, rather than the message of a level
	 * locked.
	 */
	let leaving = $state(false);

	/** Whether the level is open; a level still locked shows a message in its place. */
	const open = $derived(leaving || isOpen(currentProgress(), names, shownLevel.number));

	// The learner who clears the progress from the screen of a level that it locks lands on the
	// home screen, whose path back at its start says what happened (decided on 2026-12-08): the
	// message of a level locked would be an error for a gesture wanted. Another tab, which asked
	// nothing, shows that message, which says why.
	$effect(() =>
		onCleared((here) => {
			if (!here || isOpen(currentProgress(), names, shownLevel.number)) return;
			leaving = true;
			void goto(resolve('levels'), { replace: true });
		})
	);

	/** The level of this number, as a sentence names it (`3. The long way`); none past the last. */
	function levelSentence(number: number | undefined): string | undefined {
		const level = number === undefined ? undefined : data.levels[number - 1];
		return (
			level &&
			t('screen-level', { number: level.number, title: t(levelMessage(level.name, 'title')) })
		);
	}

	/**
	 * The level to play, as a sentence names it, which the message of a level still locked names:
	 * there is one, since the first level is always open.
	 */
	const toPlay = $derived(levelSentence(levelToPlay(currentProgress(), names, shownLevel.number)));

	/** The levels done, which the bar of the progress shows. */
	const progress = $derived(levelsDone(currentProgress(), names));

	// The level that completes the game earns the learner their licence, before its success panel.
	$effect(() => {
		earnLicence(data.levels, currentProgress());
	});

	/**
	 * The level before the one shown and the level after it, by their numbers, while they are open:
	 * **Previous level** and **Next level** lead there.
	 */
	const beside = $derived({
		previous: openNumber(shownLevel.number - 1),
		next: openNumber(shownLevel.number + 1)
	});

	/**
	 * The level after the one shown, as a sentence names it, while it is open: **Next level** of the
	 * success panel leads there.
	 */
	const next = $derived(levelSentence(beside.next));

	/** `number`, when it is the number of a level that is open. */
	function openNumber(number: number): number | undefined {
		return isOpen(currentProgress(), names, number) ? number : undefined;
	}

	/**
	 * The level, from the text of its file and its starting code in the language of the page, kept
	 * in the module while its screen is open.
	 */
	const level = fromCore(() => translated(new Level(data.text), data.level.name, data.translation));

	/** The number of maps of the level; none until the core has read it. */
	const count = $derived(level.current?.maps().length ?? 0);

	/** The address of the screen, as the tabs of the maps last changed it. */
	const address = $derived(page.shallow?.url ?? page.url);

	/** The number of the map shown, from 1. */
	const shown = $derived(mapAt(address, count));

	/** The map shown. */
	const playground = $derived(
		level.current && levelPlayground(shownLevel.name, level.current, shown - 1)
	);

	/** Shows a map in place of the address, without a new entry in the history of the browser. */
	function show(map: number) {
		void goto(resolve(`levels/${String(shownLevel.number)}${mapQuery(map)}`), {
			shallow: true,
			replace: true
		});
	}

	// An address that asks a map the level doesn't have, or the first map by its parameter, says
	// the map shown once the core has read the level.
	$effect(() => {
		if (count > 0 && address.search !== mapQuery(shown)) show(shown);
	});
</script>

<svelte:head>
	<title>
		{t('tab-title', {
			page: open ? t('screen-level', { number: shownLevel.number, title }) : t('locked-title')
		})}
	</title>
</svelte:head>

{#if open}
	<LevelScreen
		screen="level"
		number={shownLevel.number}
		{title}
		chapter={t(chapterMessage(shownLevel.chapter, 'title'))}
		goal={t(levelMessage(shownLevel.name, 'goal'))}
		hint={findMessage(levelMessage(shownLevel.name, 'hint'))}
		{progress}
		{beside}
		{next}
		{playground}
		onchoosemap={(map: number) => {
			show(map);
		}}
	/>
{:else if toPlay}
	<LockedLevel {toPlay} />
{/if}
