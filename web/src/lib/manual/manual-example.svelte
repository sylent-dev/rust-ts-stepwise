<!-- An example of the manual (see Manual in specs.md): its code, colored as the editor colors it,
     to type again rather than copy, and beside it the small map where it plays, which fills its
     side of the example; under the map, the console of an example that prints. It never plays by
     itself: ▶, in the corner of the code, plays it, its current line lit, and gives way to ■,
     which stops it and puts its map back at its start; at its end, its map stays on its last
     step and ▶ comes back, fading in. The core has loaded: the page of the manual opens once it
     has, so that each map has its size when the page scrolls to the anchor of its address. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { kept } from '#lib/core/core-ready.svelte.ts';
	import { codePieces } from '#lib/editor/code-text.ts';
	import { t } from '#lib/i18n.ts';
	import MapView from '#lib/map/map-view.svelte';
	import { loadFailed } from '#lib/page/startup.svelte.ts';
	import { soundsWhileOn } from '#lib/settings/sounds-while-on.ts';
	import IconButton from '#lib/shell/icon-button.svelte';
	import { ExampleRun } from './example-run.svelte.ts';
	import type { Example } from './manual-section.ts';

	interface Props {
		example: Example;
	}

	let { example }: Props = $props();

	/** The side of a cell, as on the level screen: a map of three rows is as high as six lines. */
	const SIDE = 48;

	/**
	 * The example as it plays, its map kept in the module of the core while the example shows. An
	 * error of the bridge while it plays is one that the application didn't foresee: the page
	 * says it, in place of the manual (see Error handling in specs.md).
	 */
	const run = kept(() => {
		const shown = example;
		// Made out of the reach of the signals: only another example makes another run.
		return untrack(() => new ExampleRun(shown, { sounds: soundsWhileOn, onBroken: loadFailed }));
	});

	const lines = $derived(example.code.split('\n').map(codePieces));
	const state = $derived(run.current?.state ?? 'ready');
</script>

{#if run.current}
	{@const played = run.current.played}
	<div class="example" class:prints={run.current.prints}>
		<div class="code">
			<!-- In a block of code, a space between two tags is shown: each line is written on one line. -->
			<pre>{#each lines as pieces, index (index)}<span
						class="line"
						class:current={played.line === index + 1}
						>{#each pieces as piece, at (at)}{#if piece.color}<span class={piece.color}
									>{piece.text}</span
								>{:else}{piece.text}{/if}{/each}</span
					>{/each}</pre>
			<!-- One button, whose icon and name change, so that the keyboard stays on it. -->
			<span class="control" class:back={state === 'ended'}>
				<IconButton
					zone="example"
					main={state !== 'playing'}
					icon={state === 'playing' ? 'stop' : 'play'}
					label={state === 'playing' ? t('manual-example-stop') : t('manual-example-play')}
					onclick={() => {
						if (state === 'playing') run.current?.stop();
						else run.current?.play();
					}}
				/>
			</span>
		</div>
		<div class="map">
			<MapView scene={played} side={SIDE} flat />
		</div>
		{#if run.current.prints}
			<div class="console">
				<strong>{t('console-name')}</strong>
				<div class="lines">
					<!-- What the example prints once played to its end, unseen: the room of what comes. -->
					<div class="room" aria-hidden="true">
						{#each run.current.toPrint as line, index (index)}
							<p>{line}</p>
						{/each}
					</div>
					<div>
						{#each run.current.printed as line, index (index)}
							<p>{line}</p>
						{/each}
					</div>
				</div>
			</div>
		{/if}
	</div>
{/if}

<style>
	/* The code and its map side by side, the code on the gray of a band, without a frame; the
	   console under the map, the level screen in small. The side of the map is on the gray of the
	   console, so that it reads apart from the code, the map centered in it when the code is
	   taller (decided by the owner on 2026-12-09, on the mock-up). */
	.example {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'code map';
		margin: var(--space-12) 0;
		border-radius: var(--radius);
		overflow: hidden;
	}

	.example.prints {
		grid-template-rows: auto 1fr;
		grid-template-areas:
			'code map'
			'code console';
	}

	.example:last-child {
		margin-bottom: 0;
	}

	.code {
		grid-area: code;
		position: relative;
		background: var(--band);
	}

	pre {
		margin: 0;
		padding: var(--space-12) 0;
		color: var(--text);
		font: var(--weight-code) var(--size-code) / var(--line-code) var(--font-code);
		font-variant-ligatures: none;
	}

	/* A line left empty keeps its height. The line of the next step is lit, as in the editor. */
	.line {
		display: block;
		min-height: 1lh;
		padding: 0 var(--space-12);
	}

	.line.current {
		background: var(--current);
	}

	/* ▶ in the corner of the code, as **Run** on the level screen. */
	.control {
		position: absolute;
		right: var(--space-8);
		bottom: var(--space-8);
	}

	/* Back at the end, fading in: 800 ms, the time of the mock-up, tuned by eye, slower than what
	   appears under the pointer, since it comes by itself once the map has stopped. */
	.control.back {
		animation: back 800ms var(--ease-appear);
	}

	@keyframes back {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.control.back {
			animation: none;
		}
	}

	.map {
		grid-area: map;
		display: flex;
		align-items: center;
		background: var(--hover);
	}

	/* Its name in bold and in gray, so that it is never read as a line printed by the program. It
	   takes the width of the map: a long line goes on to the next one, as on the level screen,
	   rather than widen the map and narrow the code. */
	.console {
		grid-area: console;
		contain: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding: var(--space-8) var(--space-12);
		background: var(--hover);
		color: var(--text);
		font: var(--weight-code) var(--size-code-small) / var(--line-code-small) var(--font-code);
		font-variant-ligatures: none;
	}

	.console strong {
		color: var(--weak);
		font: var(--weight-strong) var(--size-text) var(--font-text);
	}

	/* The lines printed over the lines that the example prints once played to its end, unseen, in
	   one cell: the room of every line before the first one comes, a line at least, so that the
	   example keeps its size as it plays. */
	.lines {
		display: grid;
		min-height: var(--line-code-small);
	}

	.lines > div {
		grid-area: 1 / 1;
	}

	.room {
		visibility: hidden;
	}

	/* A line printed keeps its spaces, as on the level screen, and its height when empty. */
	.console p {
		min-height: 1lh;
		margin: 0;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
