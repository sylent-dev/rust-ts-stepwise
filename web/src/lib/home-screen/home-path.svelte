<!-- The path of the levels, on the left of the home screen (see Home screen in specs.md): the band
     of each chapter, with its number and its name; the line painted up to the last level open, a
     ghost after it; the stone of each level, and the robot astride the stone of the level chosen;
     at its end, the robot driving licence (path-licence.svelte), which the paint reaches once every
     level is done.
     It is laid out from the list of the levels (path-layout.ts), and the screen scrolls once it no
     longer fits, opened on the level chosen. The path is one stop of Tab, the stone chosen: the
     arrows move the robot where they point and choose the level it reaches. The robot slides to
     the stone chosen, at once in a run of arrows or when the screen scrolls to it, and a level
     done tosses it under the pointer.
     The code of a level, typed in the panel, chooses it too, and the screen brings its stone into
     sight (`reveal`). -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { on } from 'svelte/events';
	import { openingCode } from '#lib/code/current-code.ts';
	import { worldElements } from '#lib/elements.ts';
	import { t } from '#lib/i18n.ts';
	import { chapterMessage, type ChapterLevels, levelMessage } from '#lib/levels/levels.ts';
	import { progressOf, type Progress } from '#lib/progress/progress.ts';
	import {
		layOutPath,
		PATH_WIDTH,
		pathKey,
		pathThrough,
		ROBOT_RISE,
		stoneFrom,
		titleOnLeft,
		type Stone
	} from './path-layout.ts';
	import type { PathLevel } from './path-level-files.ts';
	import {
		everyDone,
		lastOpen,
		romanNumeral,
		squaresPassed,
		stoneState,
		type StoneState
	} from './path-levels.ts';
	import PathLicence from './path-licence.svelte';
	import PathStone from './path-stone.svelte';

	interface Props {
		/** The chapters, in their order, each with its levels in their order. */
		chapters: readonly ChapterLevels<PathLevel>[];
		progress: Progress;
		/** The number of the level chosen. */
		chosen: number;
		onchoose: (number: number) => void;
		/** Whether the panel of the licence shows, which the end of the path opens. */
		licenceOpen: boolean;
		onlicence: () => void;
	}

	let { chapters, progress, chosen, onchoose, licenceOpen, onlicence }: Props = $props();

	/** The levels, in their order. */
	const levels = $derived(chapters.flatMap((chapter) => chapter.levels));

	/** Their stable names, in their order. */
	const names = $derived(levels.map(({ name }) => name));

	const layout = $derived(layOutPath(chapters.map((chapter) => chapter.levels.length)));

	/**
	 * What a screen reader hears of the band of a chapter, by its place, in figures: the
	 * description of its stones.
	 */
	const id = $props.id();
	const bandId = (chapter: number): string => `${id}-chapter-${String(chapter)}`;

	/** Each stone of the path, its place and what it shows, in the order of the levels. */
	const stones = $derived(
		layout.stones.flatMap((place) => {
			const level = levels[place.number - 1];
			if (level === undefined) return [];
			const state = stoneState(progress, names, level.number);
			const title = t('screen-level', {
				number: level.number,
				title: t(levelMessage(level.name, 'title'))
			});
			const code = openingCode(level.name, level.startingCode).text;
			return [
				{
					place,
					level,
					state,
					title,
					label: t('home-stone', { level: title, state }),
					passed: squaresPassed(progressOf(progress, level.name), code, level.mapCount)
				}
			];
		})
	);

	/** The band of each chapter, its number and its name, in the amber of the path once done. */
	const bands = $derived(
		layout.bands.flatMap((band) => {
			const chapter = chapters[band.chapter];
			if (chapter === undefined) return [];
			return [
				{
					...band,
					number: t('home-band-number', { number: romanNumeral(band.chapter + 1) }),
					name: t(chapterMessage(chapter.chapter, 'title')),
					said: t('home-chapter', {
						number: band.chapter + 1,
						title: t(chapterMessage(chapter.chapter, 'title'))
					}),
					done: everyDone(
						progress,
						chapter.levels.map(({ name }) => name)
					)
				}
			];
		})
	);

	/** The places that the line of the path goes through: every stone, then the licence. */
	const stops = $derived([...layout.stones, layout.licence]);

	/**
	 * How many of them the paint reaches, a ghost from there: up to the last level open, and to the
	 * licence once every level is done.
	 */
	const painted = $derived(everyDone(progress, names) ? stops.length : lastOpen(progress, names));

	/** The place of the level chosen, where the robot stands. */
	const shown = $derived(layout.stones[chosen - 1]);

	/** The stones, by the place of their level, for the arrows that give one the focus. */
	const buttons: (HTMLButtonElement | undefined)[] = $state([]);

	/** The robot, which the screen opens scrolled to. */
	let robot: HTMLElement | undefined = $state();

	// The screen opens scrolled to the level chosen, its robot in the middle of the height,
	// whichever block scrolls.
	onMount(() => {
		robot?.scrollIntoView({ block: 'center', behavior: 'instant' });
	});

	/**
	 * How long the robot slides to the stone chosen, in milliseconds (see Scenes in
	 * docs/design-system.md).
	 */
	const SLIDE_TIME = 450;

	/**
	 * Whether the robot goes to the stone chosen at once rather than sliding: in a run of arrows,
	 * each less than a slide after the one before, so that it never trails behind the keyboard; the
	 * first arrow of a run, and one after a pause, slide (the owner, 2026-12-07); and to the stone
	 * of a code that the screen scrolls to (`reveal`).
	 */
	let jumps = $state(false);

	/** When an arrow last moved the robot, from `performance.now()`. */
	let movedAt = -Infinity;

	/** Moves the robot where an arrow points from `from`, and gives its stone the focus. */
	function move(event: KeyboardEvent, from: Stone): void {
		const key = pathKey(event);
		if (key === undefined) return;
		// Even where it points to no stone: the arrows would scroll the screen.
		event.preventDefault();
		const to = stoneFrom(layout.stones, from, key);
		if (to === undefined) return;
		const now = performance.now();
		jumps = now - movedAt < SLIDE_TIME;
		movedAt = now;
		onchoose(to.number);
		buttons[to.number - 1]?.focus();
	}

	/**
	 * Whether a stone shows whole, with the robot that would stand on it, in the block that
	 * scrolls the screen: the robot rises above the top of the stone, less than `ROBOT_RISE`.
	 */
	function inSight(stone: HTMLElement): boolean {
		let block = stone.parentElement;
		while (block !== null && !/auto|scroll/.test(getComputedStyle(block).overflowY)) {
			block = block.parentElement;
		}
		const view = block?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight };
		const box = stone.getBoundingClientRect();
		return box.top - ROBOT_RISE >= view.top && box.bottom <= view.bottom;
	}

	/**
	 * Brings into sight the stone of the level numbered `number`, which the panel is choosing by
	 * the code of a level, before the robot goes there. A stone in sight stays where it is, the
	 * robot sliding to it as after a click. A stone out of sight comes into the middle of the
	 * height, as the screen opens, and the robot is there at once, as in a run of arrows: sliding
	 * while the screen scrolls, it would first run away from its stone (seen in the review of the
	 * animations of step 21i2). The screen scrolls at once for a learner who asked for less motion.
	 */
	export function reveal(number: number): void {
		const stone = buttons[number - 1];
		if (stone === undefined) return;
		jumps = !inSight(stone);
		if (!jumps) return;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		stone.scrollIntoView({ block: 'center', behavior: still ? 'instant' : 'smooth' });
	}

	/**
	 * Whether a level done tosses the robot: it goes on to the end of the toss, the pointer gone
	 * from the stone included, and nothing tosses it again before.
	 */
	let tossed = $state(false);

	/** Tosses the robot, unless it is tossed already or the learner asked for less motion. */
	function toss(): void {
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) tossed = true;
	}

	/**
	 * Lets the next toss come once this one is over, at its end or cut short: asking for less
	 * motion during a toss cancels it, and its class left would toss the robot again by itself
	 * once the learner no longer asks. `animationcancel` is heard by hand: Svelte knows no
	 * attribute for it on an image.
	 */
	function landing(image: HTMLImageElement): () => void {
		const landed = (): void => {
			tossed = false;
		};
		const ended = on(image, 'animationend', landed);
		const cancelled = on(image, 'animationcancel', landed);
		return () => {
			ended();
			cancelled();
		};
	}

	/**
	 * Chooses the level of a stone clicked: a level done tosses the robot that the pointer sends
	 * there, never the keyboard (Space on the stone).
	 */
	function click(place: Stone, state: StoneState, byPointer: boolean): void {
		jumps = false;
		onchoose(place.number);
		if (byPointer && state === 'done') toss();
	}
</script>

<div class="column" style:width="{PATH_WIDTH}px">
	<div class="path" style:width="{PATH_WIDTH}px" style:height="{layout.height}px">
		<div class="levels" role="radiogroup" aria-label={t('home-path-name')}>
			{#each bands as band (band.chapter)}
				<div
					class="band"
					class:done={band.done}
					style:left="{band.left}px"
					style:top="{band.top}px"
					style:width="{band.width}px"
					style:height="{band.height}px"
				>
					<!-- Some screen readers read Roman numerals letter by letter: they hear the number in
					     figures. -->
					<small aria-hidden="true">{band.number}</small>
					<b aria-hidden="true">{band.name}</b>
					<span id={bandId(band.chapter)} class="said">{band.said}</span>
				</div>
			{/each}
			<svg class="line" aria-hidden="true">
				<path class="ghost" d={pathThrough(stops.slice(painted - 1))} />
				<path d={pathThrough(stops.slice(0, painted))} />
			</svg>
			{#each stones as stone (stone.place.number)}
				<PathStone
					bind:element={buttons[stone.place.number - 1]}
					number={stone.place.number}
					title={stone.title}
					label={stone.label}
					describedby={bandId(stone.place.chapter)}
					state={stone.state}
					mapCount={stone.level.mapCount}
					passed={stone.passed}
					x={stone.place.x}
					y={stone.place.y}
					titleLeft={titleOnLeft(stone.place)}
					chosen={stone.place.number === chosen}
					onchoose={(byPointer: boolean) => {
						click(stone.place, stone.state, byPointer);
					}}
					onpointerenter={() => {
						if (stone.place.number === chosen && stone.state === 'done') toss();
					}}
					onkeydown={(event: KeyboardEvent) => {
						move(event, stone.place);
					}}
				/>
			{/each}
			{#if shown}
				<div
					bind:this={robot}
					class="robot"
					class:jumps
					style:translate="{shown.x}px {shown.y - ROBOT_RISE}px"
					style:--slide-time="{SLIDE_TIME}ms"
				>
					<img src={worldElements.robot} alt="" class:tossed {@attach landing} />
				</div>
			{/if}
		</div>
		<PathLicence place={layout.licence} open={licenceOpen} onopen={onlicence} />
	</div>
</div>

<style>
	/* The path keeps its width; taller than the window, it makes the screen scroll, and shorter,
	   it stands in the middle of the height. */
	.column {
		flex: none;
		display: flex;
		flex-direction: column;
	}

	/* It keeps the order of its stones and its robot to itself: no layer of the screen. */
	.path {
		position: relative;
		isolation: isolate;
		flex: none;
		margin: auto 0;
	}

	/* The licence at the end is no choice among the levels: the group holds the levels alone, placed
	   in the path as the licence is. */
	.levels {
		height: 100%;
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
	   stone, under the title of another stone under the pointer (path-stone.svelte). It slides to
	   the stone chosen, or goes there at once in a run of arrows. */
	.robot {
		position: absolute;
		top: 0;
		left: 0;
		z-index: 2;
		width: 36px;
		height: 36px;
		margin: -18px 0 0 -18px;
		pointer-events: none;
		transition: translate var(--slide-time) var(--ease-move);
	}

	.jumps {
		transition: none;
	}

	.robot img {
		display: block;
		width: 100%;
		height: 100%;
	}

	/* The level done it stands on tosses it, in 850 milliseconds, when the pointer comes over that
	   stone or a click sends it there. */
	.tossed {
		animation: tossed 850ms var(--ease-move);
	}

	@keyframes tossed {
		0%,
		12% {
			transform: none;
		}

		48% {
			transform: translateY(-40px) rotate(-10deg);
		}

		78% {
			transform: translateY(5px) rotate(4deg);
		}

		90% {
			transform: translateY(-5px);
		}

		100% {
			transform: none;
		}
	}

	/* For a learner who asked for less motion, the robot is on the stone chosen at once, and
	   stays still. */
	@media (prefers-reduced-motion: reduce) {
		.robot {
			transition: none;
		}

		.tossed {
			animation: none;
		}
	}
</style>
