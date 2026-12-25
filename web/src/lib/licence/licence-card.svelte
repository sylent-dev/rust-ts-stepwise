<!-- The card of the licence in its panel (see Robot driving licence in specs.md): drawn at once when
     what it writes changes, as sharp as the screen allows, by the same drawing as the sheet that is
     printed (card-drawing.ts). -->
<script lang="ts">
	import { devicePixelRatio } from 'svelte/reactivity/window';
	import { t } from '#lib/i18n.ts';
	import { CARD, type CardContent, drawCard } from './card-drawing.ts';
	import type { CardParts } from './card-parts.ts';

	interface Props {
		card: CardContent;
		/** What it is drawn with; nothing until it has loaded. */
		parts: CardParts | undefined;
		/** Its width, in pixels of the page. */
		width: number;
	}

	let { card, parts, width }: Props = $props();

	/** How much smaller than the units of its drawing it shows. */
	const scale = $derived(width / CARD.width);

	/** A whole number of pixels: between two of them, the browser would blur the drawing. */
	const height = $derived(Math.floor(CARD.height * scale));

	/** How many pixels of the screen a pixel of the page takes, its zoom included. */
	const density = $derived(devicePixelRatio.current ?? 1);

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

<div
	role="img"
	aria-label={t('licence-panel-card', { day: card.texts.day, completed: card.texts.completed })}
	style:width="{width}px"
	style:height="{height}px"
	style:border-radius="{CARD.radius * scale}px"
>
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	div {
		box-shadow: var(--control-shadow);
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
