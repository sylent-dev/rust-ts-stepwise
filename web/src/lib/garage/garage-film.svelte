<!-- The film of the robot that parks in its garage, for the technical inspection of the class (see
     Numbers of the class in specs.md): a canvas as large as what holds it, which plays the acts
     that it is given (play.svelte.ts). An image is drawn only when it differs from the one before:
     once parked, the robot only blinks. It says nothing to a screen reader, which reads the cards. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { devicePixelRatio } from 'svelte/reactivity/window';
	import { type GaragePaints, readPaints } from './paints.ts';
	import { type Cue, GaragePlay } from './play.svelte.ts';
	import { drawScene, PICTURE_WIDTH } from './scene.ts';

	interface Props {
		/** The act to play, from its start each time that another one is given. */
		cue: Cue;
		/** Whether something else shows in its place: the film waits where it stands. */
		paused: boolean;
		/** The film has come to the card of the first point. */
		onparked: () => void;
	}

	let { cue, paused, onparked }: Props = $props();

	/** The widest image, in pixels: on a finer screen, it would cost more than the eye sees. */
	const WIDEST = 2560;

	const lessMotion = new MediaQuery('prefers-reduced-motion: reduce');

	const play = new GaragePlay();
	const moves = $derived(play.moves);
	const parked = $derived(play.hasParked);

	let canvas: HTMLCanvasElement | undefined = $state();
	let width = $state(0);
	let height = $state(0);

	let paints: GaragePaints | undefined;

	/** What the canvas shows: its size and the moment of the film. */
	let drawn = '';

	$effect.pre(() => {
		const act = cue;
		untrack(() => {
			play.show(act, lessMotion.current);
		});
	});

	// Less motion asked in the middle of an act ends it; asked no more, it counts until the next one.
	$effect.pre(() => {
		if (!lessMotion.current) return;
		untrack(() => {
			play.rest();
		});
	});

	$effect(() => {
		if (parked) untrack(onparked);
	});

	// Draws the moment of the film, unless the canvas shows it already.
	$effect(() => {
		const context = canvas?.getContext('2d');
		if (!canvas || !context || width === 0 || height === 0) return;
		const density = Math.min(devicePixelRatio.current ?? 1, WIDEST / width);
		const [wide, high] = [Math.round(width * density), Math.round(height * density)];
		const { moment } = play;
		const next = JSON.stringify([wide, high, moment]);
		if (next === drawn) return;
		drawn = next;
		paints ??= readPaints();
		if (canvas.width !== wide) canvas.width = wide;
		if (canvas.height !== high) canvas.height = high;
		const unit = wide / PICTURE_WIDTH;
		context.setTransform(unit, 0, 0, unit, 0, 0);
		drawScene(context, [PICTURE_WIDTH, high / unit], moment, paints);
	});

	// The frames, while the scene shows and goes on by itself.
	$effect(() => {
		if (paused || !moves) return;
		let last: number | undefined;
		let frame = requestAnimationFrame(function follow(now) {
			frame = requestAnimationFrame(follow);
			play.advance((now - (last ?? now)) / 1000);
			last = now;
		});
		return () => {
			cancelAnimationFrame(frame);
		};
	});
</script>

<canvas aria-hidden="true" bind:this={canvas} bind:clientWidth={width} bind:clientHeight={height}
></canvas>

<style>
	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
