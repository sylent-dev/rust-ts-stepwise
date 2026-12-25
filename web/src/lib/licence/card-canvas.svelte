<!-- The drawing of the card of the licence (see Robot driving licence in specs.md), in its panel and
     at the end of the path of the home screen: drawn at once when what it writes changes, as sharp
     as the screen allows, by the same drawing as the sheet that is printed (card-drawing.ts). What
     holds it names it for a screen reader. -->
<script lang="ts">
	import { devicePixelRatio } from 'svelte/reactivity/window';
	import { CARD, type CardContent, drawCard } from './card-drawing.ts';
	import type { CardParts } from './card-parts.ts';

	interface Props {
		card: CardContent;
		/** What it is drawn with; nothing until it has loaded. */
		parts: CardParts | undefined;
		/** Its width, in pixels of the page. */
		width: number;
		/** How many times finer than the screen it is drawn, for a card that grows. */
		finer?: number;
	}

	let { card, parts, width, finer = 1 }: Props = $props();

	/** How much smaller than the units of its drawing it shows. */
	const scale = $derived(width / CARD.width);

	/** A whole number of pixels: between two of them, the browser would blur the drawing. */
	const height = $derived(Math.floor(CARD.height * scale));

	/** How many points of the drawing a pixel of the page holds, the zoom of the page included. */
	const density = $derived(finer * (devicePixelRatio.current ?? 1));

	let canvas = $state<HTMLCanvasElement>();

	$effect(() => {
		const pen = canvas?.getContext('2d');
		if (!canvas || !pen || !parts) return;
		// Its size, given again, also clears it.
		canvas.width = Math.round(width * density);
		canvas.height = Math.round(height * density);
		pen.scale(scale * density, scale * density);
		drawCard(pen, card, parts);
	});
</script>

<canvas
	bind:this={canvas}
	style:width="{width}px"
	style:height="{height}px"
	style:border-radius="{CARD.radius * scale}px"
></canvas>

<style>
	canvas {
		display: block;
		box-shadow: var(--control-shadow);
	}
</style>
