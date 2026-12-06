<!-- The path of the levels, on the left of the home screen (see Home screen in specs.md): the band
     of each chapter, with its number and its name; the line painted up to the last level open, a
     ghost after it; the stone of each level, and the robot astride the stone of the level chosen.
     It is laid out from the list of the levels (path-layout.ts) and scrolls once it no longer fits,
     opened on the level chosen. The path is one stop of Tab, the stone chosen: the arrows move the
     robot where they point and choose the level it reaches. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { openingCode } from '#lib/code/current-code.ts';
	import { worldElements } from '#lib/elements.ts';
	import { t } from '#lib/i18n.ts';
	import { chapterMessage, inChapters, levelMessage } from '#lib/levels/levels.ts';
	import { progressOf, type Progress } from '#lib/progress/progress.ts';
	import type { PathLevel } from './home-levels.ts';
	import {
		layOutPath,
		PATH_WIDTH,
		pathKey,
		pathThrough,
		stoneFrom,
		titleOnLeft,
		type Stone
	} from './path-layout.ts';
	import { lastOpen, romanNumeral, squaresPassed, stoneState } from './path-levels.ts';
	import PathStone from './path-stone.svelte';

	interface Props {
		/** The levels, in their order. */
		levels: readonly PathLevel[];
		progress: Progress;
		/** The number of the level chosen. */
		chosen: number;
		onchoose: (number: number) => void;
	}

	let { levels, progress, chosen, onchoose }: Props = $props();

	/** The stable names of the levels, in their order. */
	const names = $derived(levels.map(({ name }) => name));

	const chapters = $derived(inChapters(levels));

	const layout = $derived(layOutPath(chapters.map((chapter) => chapter.levels.length)));

	/** Each level as its stone shows it, in their order. */
	const stones = $derived(
		levels.map((level) => {
			const state = stoneState(progress, names, level.number);
			const title = t('screen-level', {
				number: level.number,
				title: t(levelMessage(level.name, 'title'))
			});
			const code = openingCode(level.name, level.startingCode).text;
			return {
				level,
				state,
				title,
				label: t('home-stone', { level: title, state }),
				passed: squaresPassed(progressOf(progress, level.name), code, level.mapCount)
			};
		})
	);

	/** The band of each chapter, its number and its name, in the amber of the path once done. */
	const bands = $derived(
		layout.bands.map((band) => {
			const chapter = chapters[band.chapter];
			return {
				...band,
				number: t('home-band-number', { number: romanNumeral(band.chapter + 1) }),
				name: chapter ? t(chapterMessage(chapter.chapter, 'title')) : '',
				done: chapter?.levels.every(({ number }) => stones[number - 1]?.state === 'done') ?? false
			};
		})
	);

	/** The line of the path: painted up to the last level open, a ghost from there. */
	const painted = $derived(lastOpen(progress, names));

	/** The stone of the level chosen, where the robot stands. */
	const shown = $derived(layout.stones[chosen - 1]);

	/** The stones, by the place of their level, for the arrows that give one the focus. */
	const buttons: (HTMLButtonElement | undefined)[] = $state([]);

	let scroller: HTMLElement | undefined = $state();

	// The path opens scrolled to the level chosen, its robot in the middle of the height.
	onMount(() => {
		if (scroller && shown) scroller.scrollTop = shown.y - 20 - scroller.clientHeight / 2;
	});

	/** Moves the robot where an arrow points from `from`, and gives its stone the focus. */
	function move(event: KeyboardEvent, from: Stone): void {
		const key = pathKey(event);
		if (key === undefined) return;
		// Even where it points to no stone: the arrows would scroll the path.
		event.preventDefault();
		const to = stoneFrom(layout.stones, from, key);
		if (to === undefined) return;
		onchoose(to.number);
		buttons[to.number - 1]?.focus();
	}
</script>

<div class="scroller" bind:this={scroller} style:width="{PATH_WIDTH}px">
	<div
		class="path"
		role="radiogroup"
		aria-label={t('home-path-name')}
		style:width="{PATH_WIDTH}px"
		style:height="{layout.height}px"
	>
		{#each bands as band (band.chapter)}
			<div
				class="band"
				class:done={band.done}
				style:left="{band.left}px"
				style:top="{band.top}px"
				style:width="{band.width}px"
				style:height="{band.height}px"
			>
				<small>{band.number}</small>
				<b>{band.name}</b>
			</div>
		{/each}
		<svg class="line" aria-hidden="true">
			<path class="ghost" d={pathThrough(layout.stones.slice(painted - 1))} />
			<path d={pathThrough(layout.stones.slice(0, painted))} />
		</svg>
		{#each layout.stones as stone, index (stone.number)}
			{@const shownAs = stones[index]}
			{#if shownAs}
				<PathStone
					bind:element={buttons[index]}
					number={stone.number}
					title={shownAs.title}
					label={shownAs.label}
					state={shownAs.state}
					mapCount={shownAs.level.mapCount}
					passed={shownAs.passed}
					x={stone.x}
					y={stone.y}
					titleLeft={titleOnLeft(stone)}
					chosen={stone.number === chosen}
					onchoose={() => {
						onchoose(stone.number);
					}}
					onkeydown={(event: KeyboardEvent) => {
						move(event, stone);
					}}
				/>
			{/if}
		{/each}
		{#if shown}
			<img
				class="robot"
				src={worldElements.robot}
				alt=""
				style:left="{shown.x}px"
				style:top="{shown.y - 22}px"
			/>
		{/if}
	</div>
</div>

<style>
	/* The path keeps its width, and scrolls once it is taller than the window; shorter, it stands
	   in the middle of the height. */
	.scroller {
		flex: none;
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow: hidden auto;
	}

	/* It keeps the order of its stones and its robot to itself: no layer of the screen. */
	.path {
		position: relative;
		isolation: isolate;
		flex: none;
		margin: auto 0;
	}

	/* A chapter: a light band behind its stones, as tall as its rows (path-layout.ts). */
	.band {
		position: absolute;
		box-sizing: border-box;
		padding: var(--space-6) var(--space-8);
		border-radius: var(--radius);
		background: var(--home-band);
	}

	/* "Chapter IV" in small capitals, spaced wider than a label by eye (the owner, 2026-12-06), in
	   the amber of a text once the chapter is done, darker on the light theme. */
	small {
		display: block;
		color: var(--weak);
		font: var(--weight-strong) var(--size-label) / var(--line-text) var(--font-text);
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.done small {
		color: var(--accent-text);
	}

	b {
		display: block;
		color: var(--text);
		font: var(--weight-strong) var(--size-title) / var(--line-title) var(--font-text);
	}

	/* The line, 14 pixels wide as the mock-up draws it, under the stones: the paint up to the last
	   level open, then its ghost, as a goal mark on the map. */
	.line {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	.line path {
		fill: none;
		stroke: var(--accent);
		stroke-width: 14px;
		stroke-linecap: round;
	}

	.line .ghost {
		opacity: 0.35;
	}

	/* The robot, 36 pixels, placed by its center astride the top of the stone chosen: over that
	   stone, under the title of another stone under the pointer (path-stone.svelte). */
	.robot {
		position: absolute;
		z-index: 2;
		width: 36px;
		height: 36px;
		margin: -18px 0 0 -18px;
		pointer-events: none;
	}
</style>
