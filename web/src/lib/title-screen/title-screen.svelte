<!-- The title screen, the first one, as games open (see Title screen in specs.md): the name of
     Stepwise, large, and one button, **Play** until the learner has opened a level, then
     **Continue**, both leading to the home screen; the gear of the settings in the top right
     corner, **EN · FR** beside it, then the mark of the session journal while it runs; the signature
     of the owner at its bottom, the version in the corner beside it, and nothing else, so that it
     stays as light as it can. Each time it opens, its scene plays: the robot paints the name and
     becomes the head of the logo, then **Play** comes with the signature and the version, the grid of
     the ground fading in the whole time (title-scene.ts). A click or a key ends it at once; a learner
     who asked for less motion sees the screen at rest, and so does one who has just chosen a
     language, which reloads the page. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { goto, preloadData } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { robotToLogoDrawing, worldElements } from '#lib/elements.ts';
	import { t } from '#lib/i18n.ts';
	import JournalMark from '#lib/journal/journal-mark.svelte';
	import { currentProgress } from '#lib/progress/current-progress.svelte.ts';
	import { openedALevel } from '#lib/progress/progress.ts';
	import { reloadedFor } from '#lib/settings/current-settings.svelte.ts';
	import SettingsButton from '#lib/settings/settings-button.svelte';
	import BarButton from '#lib/shell/bar-button.svelte';
	import { VERSION } from '#lib/shell/version.ts';
	import Wordmark from '#lib/shell/wordmark.svelte';
	import {
		hideForScene,
		playTitleScene,
		SCENE,
		SCENE_TIME,
		showAtRest,
		type SceneParts
	} from './title-scene.ts';
	import LanguageCodes from './language-codes.svelte';
	import Signature from './signature.svelte';

	/**
	 * Where the scene stands: waiting for the fonts, the head and the robot, so that the letters are
	 * measured in their font; playing; the head there and **Play** coming; or ended, the screen at
	 * rest.
	 */
	type Scene = 'waiting' | 'playing' | 'arriving' | 'played';

	/** Whether the learner asks their system for less motion; never where there is no window. */
	function lessMotion(): boolean {
		// The types of a browser say that `matchMedia` is always there: it isn't in a test, which
		// Node runs.
		return !('matchMedia' in globalThis) || matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	// A change of language reloads the page: the screen is found as it was left, at rest, rather
	// than playing its scene again as at a new start (see Interface language in specs.md).
	let scene: Scene = $state(lessMotion() || reloadedFor() !== undefined ? 'played' : 'waiting');

	let screen: HTMLElement | undefined = $state();
	let head: HTMLImageElement | undefined = $state();
	let name: HTMLSpanElement | undefined = $state();
	let canvas: HTMLCanvasElement | undefined = $state();
	let robot: HTMLImageElement | undefined = $state();
	let morph: HTMLElement | undefined = $state();
	let blur: SVGElement | undefined = $state();

	/** The parts of the screen that the scene moves, read as it starts. */
	let parts: SceneParts | undefined;

	/** What ends the scene once it plays. */
	let stop: (() => void) | undefined;

	onMount(() => {
		// The home screen waits for the core in its `load`: it loads while the title shows, so
		// that Play opens it at once. A core that can't load is said by the home screen.
		void preloadData(resolve('levels'));

		if (scene !== 'waiting') return;
		if (!screen || !head || !name || !canvas || !robot || !morph || !blur) {
			scene = 'played';
			return;
		}
		const found: SceneParts = { screen, head, name, canvas, robot, morph, blur };
		parts = found;
		hideForScene(found);
		let gone = false;
		// It waits for all that it measures: the letters in their font, the head, the robot.
		Promise.all([document.fonts.ready, head.decode(), robot.decode()])
			.then(() => {
				if (gone || scene !== 'waiting') return;
				stop = playTitleScene(found, {
					onArrived: () => (scene = 'arriving'),
					onFailed: failed
				});
				if (stop === undefined) endScene();
				else scene = 'playing';
			})
			// A drawing that can't load, or a scene that throws as it starts, leaves the screen at
			// rest.
			.catch(failed);
		return () => {
			gone = true;
			stop?.();
		};
	});

	/** Ends the scene at once, leaving the screen at rest: a click, a key, a window resized. */
	function endScene() {
		if (scene === 'played') return;
		if (stop) stop();
		else if (parts) showAtRest(parts);
		stop = undefined;
		scene = 'played';
	}

	/** The scene couldn't play to its end: the screen at rest, and the error for the developer. */
	function failed(error: unknown) {
		console.warn('title: the scene could not play', error);
		endScene();
	}
</script>

<!-- A click anywhere, a key or a new size of the window, whose way was measured for the old one,
     ends the scene. -->
<svelte:window onclick={endScene} onkeydown={endScene} onresize={endScene} />

<main
	class="home-ground"
	data-scene={scene}
	bind:this={screen}
	style:--scene-time="{SCENE_TIME}ms"
	style:--play-time="{SCENE.play}ms"
>
	<div class="center">
		<h1><Wordmark large bind:head bind:name /></h1>
		<!-- It doesn't take the keyboard as the screen opens: its ring would show at once, where the
		     mock-up draws the screen at rest, and a screen reader starts with the title of the page.
		     Tab reaches it first, after the × of the banner of the storage when it shows. Until the
		     head is there, it waits hidden, and a click there only ends the scene. -->
		<div
			class="play"
			onanimationend={(event) => {
				if (event.target === event.currentTarget) scene = 'played';
			}}
		>
			<BarButton alone onclick={() => void goto(resolve('levels'))}>
				{openedALevel(currentProgress()) ? t('title-continue') : t('title-play')}
			</BarButton>
		</div>
	</div>
	{#if scene !== 'played'}
		<canvas class="ink" bind:this={canvas} aria-hidden="true"></canvas>
		<img class="robot" src={worldElements.robot} alt="" bind:this={robot} />
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- a drawing of the application, never a text that comes from outside -->
		<div class="morph" bind:this={morph} aria-hidden="true">{@html robotToLogoDrawing}</div>
		<!-- What makes the ink liquid, tuned by the owner on the mock-up: a blur, whose size the scene
		     gives (title-ink.ts), then a threshold, so that blobs close to each other flow into one
		     and a piece that shrinks breaks into drops. It filters the box of the canvas alone. -->
		<svg class="filters" aria-hidden="true">
			<filter id="title-ink" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
				<feGaussianBlur bind:this={blur} />
				<feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" />
			</filter>
		</svg>
	{/if}
	<div class="corner">
		<JournalMark />
		<LanguageCodes />
		<SettingsButton gear />
	</div>
	<div class="signature"><Signature /></div>
	<p class="version">{t('title-version', { version: VERSION })}</p>
</main>

<style>
	main {
		flex: 1;
		min-height: 0;
		display: grid;
		place-items: center;
	}

	/* The name over its button, which is as wide as the mock-up draws it. */
	.center {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 280px;
	}

	h1 {
		margin: 0 0 var(--space-40);
	}

	.play {
		align-self: stretch;
	}

	/* The scene, in the order of the screen, which is no layer of the page: the ink over the name,
	   the robot over its ink, the gear and the choice of the language over everything; none of
	   them takes the pointer. */
	.ink {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		filter: url(#title-ink);
		pointer-events: none;
	}

	.robot,
	.morph {
		position: absolute;
		top: 0;
		left: 0;
		z-index: 2;
		visibility: hidden;
		pointer-events: none;
	}

	.morph :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.filters {
		position: absolute;
		width: 0;
		height: 0;
	}

	/* The gear, where the header of a level puts it, and the choice of the language beside it, so
	   that the settings of the game stand in one corner. */
	.corner {
		position: absolute;
		top: var(--space-12);
		right: var(--space-12);
		z-index: 3;
		display: flex;
		align-items: center;
		gap: var(--space-8);
	}

	/* The signature, in the middle of the bottom of the screen. */
	.signature {
		position: absolute;
		bottom: var(--space-12);
		left: 50%;
		transform: translateX(-50%);
	}

	/* The version, small and gray in the bottom right corner, as games write it, under the gear and
	   on the line of the signature, 8 pixels inside its button. A text, which opens nothing. */
	.version {
		position: absolute;
		right: var(--space-16);
		bottom: calc(var(--space-12) + var(--space-8));
		margin: 0;
		color: var(--weak);
		font: var(--weight-control) var(--size-small) / 1 var(--font-text);
	}

	/* Until the head is there, the grid of the ground, Play, the signature and the version wait
	   hidden. The grid fades in over the whole scene; Play once the head is there, coming down 10
	   pixels into its place, as the mock-up draws it, tuned by eye; the signature and the version
	   with it, in their places. */
	main[data-scene='waiting']::before {
		opacity: 0;
	}

	main:is([data-scene='playing'], [data-scene='arriving'])::before {
		animation: appear var(--scene-time) var(--ease-move) both;
	}

	:is([data-scene='waiting'], [data-scene='playing']) :is(.play, .signature, .version) {
		opacity: 0;
		pointer-events: none;
	}

	[data-scene='arriving'] .play {
		animation: come var(--play-time) var(--ease-appear) both;
	}

	[data-scene='arriving'] :is(.signature, .version) {
		animation: appear var(--play-time) var(--ease-appear) both;
	}

	@keyframes appear {
		from {
			opacity: 0;
		}
	}

	@keyframes come {
		from {
			opacity: 0;
			transform: translateY(-10px);
		}
	}
</style>
