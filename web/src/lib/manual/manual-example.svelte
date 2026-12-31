<!-- An example of the manual (see Manual in specs.md): its code, and beside it the small map where
     it plays, which fills its side of the example; under the map, the console of an example that
     prints. It never plays by itself: ▶, in the corner of the code, plays it, its current line lit,
     and gives way to ■, which stops it and puts its map back at its start; at its end, its map
     stays on its last step and ▶ comes back, fading in. An example with an error has its console
     across its whole width, under its code and its map, so that the sentences of the error read in
     full: one that stops on it plays until it; one that the checks refuse has neither map nor ▶,
     since nothing moves, and shows its error at once. The core has loaded: the page of the manual
     opens once it has, so that each map has its size when the page scrolls to the anchor of its
     address. Its map goes under its code in a narrow text: it stands in the container
     `manual-text` of manual-text.svelte, without which it keeps the wide layout. -->
<script lang="ts" module>
	import { soundsWhileOn } from '#lib/settings/sounds-while-on.ts';

	/**
	 * The sounds of the examples, on one channel: one example plays at a time (`ExampleRun`), and
	 * stopping one leaves the program of the level screen playing beside the drawer.
	 */
	const exampleSounds = soundsWhileOn();
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { check, type RuntimeError } from '#lib/core/core.ts';
	import { kept } from '#lib/core/core-ready.svelte.ts';
	import { errorText } from '#lib/errors/error-text.ts';
	import { runtimeErrorText } from '#lib/errors/runtime-error-text.ts';
	import { LANGUAGE, t } from '#lib/i18n.ts';
	import MapView from '#lib/map/map-view.svelte';
	import { loadFailed } from '#lib/page/startup.svelte.ts';
	import IconButton from '#lib/shell/icon-button.svelte';
	import ExampleCode from './example-code.svelte';
	import { EXAMPLE_CELL } from './example-cell.ts';
	import ExampleConsole from './example-console.svelte';
	import { wavePlace } from './example-lines.ts';
	import { codeWidth } from './example-width.ts';
	import { ExampleRun } from './example-run.svelte.ts';
	import type { Example } from './manual-section.ts';

	interface Props {
		example: Example;
	}

	let { example }: Props = $props();

	/**
	 * The example as it plays, its map kept in the module of the core while the example shows;
	 * none for one that the checks refuse. An error of the bridge while it plays is one that the
	 * application didn't foresee: the page says it, in place of the manual (see Error handling in
	 * specs.md).
	 */
	const run = kept(() => {
		const shown = example;
		if (shown.end === 'refused') return undefined;
		// Made out of the reach of the signals: only another example makes another run.
		return untrack(() => new ExampleRun(shown, { sounds: exampleSounds, onBroken: loadFailed }));
	});

	/** The error that the checks find in an example that they refuse: one, as its tests hold. */
	const refusal = $derived(example.end === 'refused' ? check(example.code)[0] : undefined);

	const state = $derived(run.current?.state ?? 'ready');

	/** How wide its code is, which says from which width of the text its map goes under it. */
	const width = $derived(codeWidth(example.code, example.end));

	/** An error while running, as the console lists it. */
	function listed(error: RuntimeError | undefined) {
		return error && { line: error.span.line, text: runtimeErrorText(error) };
	}
</script>

<!-- The code of an example and the lines it prints are in the language of its section, as its text.
     Its button, its map and the name and the errors of its console are the interface, in the
     language of the page, in a section shown in English too. -->
{#if example.end === 'refused'}
	<div class="example refused">
		<ExampleCode
			code={example.code}
			end={example.end}
			wave={refusal && wavePlace(example.code, refusal.span)}
		/>
		<ExampleConsole
			shown={{
				printed: [],
				error: refusal && { line: refusal.span.line, text: errorText(refusal) }
			}}
			room={{ printed: [] }}
		/>
	</div>
{:else if run.current}
	{@const played = run.current.played}
	{@const fails = example.end === 'fails'}
	<div class="example {width}" class:prints={run.current.prints && !fails} class:fails>
		<ExampleCode
			code={example.code}
			end={example.end}
			current={played.line}
			failed={run.current.failure?.span.line}
		>
			<!-- One button, whose icon and name change, so that the keyboard stays on it. -->
			<span class="control" class:back={state === 'ended'} lang={LANGUAGE}>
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
		</ExampleCode>
		<div class="map" lang={LANGUAGE}>
			<MapView scene={played} side={EXAMPLE_CELL} flat />
		</div>
		{#if run.current.prints || fails}
			<ExampleConsole
				shown={{ printed: run.current.printed, error: listed(run.current.failure) }}
				room={{ printed: run.current.toPrint, error: listed(run.current.toFail) }}
			/>
		{/if}
	</div>
{/if}

<style>
	/* The code and its map side by side, the console under the map, the level screen in small. The
	   side of the map is on the gray of the console, so that it reads apart from the code, the map
	   centered in it when the code is taller (decided by the owner on 2026-12-09, on the mock-up).
	   An example with an error has its console across its whole width, under its code and its map,
	   or under its code alone when the checks refuse it (decided on 2026-12-09). */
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

	.example.fails {
		grid-template-areas:
			'code map'
			'console console';
	}

	.example.refused {
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas:
			'code'
			'console';
	}

	.example:last-child {
		margin-bottom: 0;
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

	/* A text too narrow for the code and its map side by side: the map goes under the code,
	   centered on its grey, the console under the map (decided on 2026-12-10, on the mock-up). A
	   code refused keeps its console under it, without a map. Under 840 pixels of text, in a window
	   under about 1090, an example whose code is too wide to stand beside it there (`codeWidth`),
	   as the long condition of `return`; under 640, in a window under about 890 or in the drawer of
	   a window of 1280, one a little too wide; under 568, every example. */
	@container manual-text (width < 840px) {
		.example.long {
			grid-template-rows: none;
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas:
				'code'
				'map'
				'console';
		}

		.long .map {
			justify-content: center;
			padding-block: var(--space-12);
		}
	}

	@container manual-text (width < 640px) {
		.example.medium {
			grid-template-rows: none;
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas:
				'code'
				'map'
				'console';
		}

		.medium .map {
			justify-content: center;
			padding-block: var(--space-12);
		}
	}

	@container manual-text (width < 568px) {
		.example:not(.refused) {
			grid-template-rows: none;
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas:
				'code'
				'map'
				'console';
		}

		.map {
			justify-content: center;
			padding-block: var(--space-12);
		}
	}
</style>
