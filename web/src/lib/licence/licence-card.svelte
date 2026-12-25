<!-- The card of the licence in its panel (see Robot driving licence in specs.md): its drawing
     (card-canvas.svelte), and over the frame of its photo, what the learner does with it. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { t } from '#lib/i18n.ts';
	import CardCanvas from './card-canvas.svelte';
	import { CARD, type CardContent, PHOTO_FRAME } from './card-drawing.ts';
	import type { CardParts } from './card-parts.ts';

	interface Props {
		card: CardContent;
		/** What it is drawn with; nothing until it has loaded. */
		parts: CardParts | undefined;
		/** Its width, in pixels of the page. */
		width: number;
		/** What lies over the frame of the photo, which its place and its corners follow. */
		children: Snippet;
	}

	let { card, parts, width, children }: Props = $props();

	/** How much smaller than the units of its drawing it shows. */
	const scale = $derived(width / CARD.width);
</script>

<div class="card">
	<div
		role="img"
		aria-label={t('licence-panel-card', { day: card.texts.day, completed: card.texts.completed })}
	>
		<CardCanvas {card} {parts} {width} />
	</div>
	<div
		class="frame"
		style:left="{PHOTO_FRAME.left * scale}px"
		style:top="{PHOTO_FRAME.top * scale}px"
		style:width="{PHOTO_FRAME.width * scale}px"
		style:height="{PHOTO_FRAME.height * scale}px"
		style:border-radius="{PHOTO_FRAME.radius * scale}px"
	>
		{@render children()}
	</div>
</div>

<style>
	.card {
		position: relative;
	}

	.frame {
		position: absolute;
	}
</style>
