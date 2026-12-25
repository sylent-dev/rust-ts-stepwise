<!-- The end of the path (see Home screen in specs.md): a gray card with a question mark until the
     learner has earned the robot driving licence, whose tip says what leads there; then their
     licence, as small as it is on the path, with their name and the robot, never their photo,
     which is forgotten. A click, or Enter, opens its panel. It is a stop of Tab after the path,
     since it is no level: the arrows never reach it. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import CardCanvas from '#lib/licence/card-canvas.svelte';
	import { CARD } from '#lib/licence/card-drawing.ts';
	import { loadCardParts, type CardParts } from '#lib/licence/card-parts.ts';
	import { cardTexts } from '#lib/licence/card-texts.ts';
	import { currentLicence } from '#lib/licence/current-licence.svelte.ts';
	import { LICENCE, type PathEnd } from './path-layout.ts';

	interface Props {
		place: PathEnd;
		/** Whether the panel of the licence shows. */
		open: boolean;
		/** Opens the panel of the licence. */
		onopen: () => void;
	}

	let { place, open, onopen }: Props = $props();

	const licence = $derived(currentLicence());

	/** What the card shows, once the learner has it. */
	const card = $derived(licence && { licence, texts: cardTexts(licence), photo: undefined });

	/** Whether the learner has it, whatever it says: a letter of their name changes nothing here. */
	const earned = $derived(licence !== undefined);

	/** What the card is drawn with. */
	let parts = $state.raw<CardParts>();

	/** Whether that could not load: the card is then white, and still opens its panel. */
	let failed = $state(false);

	// Loaded once there is a card to draw. The panel needs the same: it says that something went
	// wrong.
	$effect(() => {
		if (!earned) return;
		loadCardParts().then(
			(loaded) => (parts = loaded),
			(error: unknown) => {
				console.warn('licence: the card of the path could not be drawn', error);
				failed = true;
			}
		);
	});
</script>

<div
	class="end"
	style:left="{place.left}px"
	style:top="{place.top}px"
	style:width="{LICENCE.width}px"
	style:height="{LICENCE.height}px"
	style:border-radius="{(CARD.radius * LICENCE.width) / CARD.width}px"
>
	{#if card}
		<!-- Its tip is also its name for a screen reader: its drawing says nothing. -->
		<button
			type="button"
			class:failed={failed && !parts}
			title={t('home-licence')}
			aria-haspopup="dialog"
			aria-expanded={open}
			onclick={onopen}
		>
			{#if parts}
				<CardCanvas {card} {parts} width={LICENCE.width} finer={2} />
			{/if}
		</button>
	{:else}
		<div class="unearned" role="img" title={t('home-licence-unearned')}>?</div>
	{/if}
</div>

<style>
	.end {
		position: absolute;
	}

	button,
	.unearned {
		width: 100%;
		height: 100%;
		border-radius: inherit;
	}

	/* Nothing under the drawing, nor before it: a white behind it would flash as the screen opens,
	   and show around its dark title in Night Desk. It grows a little under the pointer, by a
	   transform, as the mock-up draws it, so that nothing moves around it. */
	button {
		display: block;
		padding: 0;
		border: 0;
		background: none;
		color: var(--text);
		transition: transform var(--duration-appear) var(--ease-appear);
	}

	.failed {
		background: var(--licence-card);
	}

	/* Around the card: inside its edge, the ring would be lost on its dark title and its ribbon. */
	button:focus-visible {
		outline-offset: var(--space-4);
	}

	/* Never with the ring of the keyboard, which would grow too. */
	button:hover:not(:focus-visible) {
		transform: scale(1.06);
	}

	/* As a level locked. */
	.unearned {
		display: grid;
		place-items: center;
		background: var(--home-locked-stone);
		color: var(--weak);
		font: var(--weight-strong) var(--size-display) / 1 var(--font-name);
	}

	/* For a learner who asked for less motion, it keeps its size. */
	@media (prefers-reduced-motion: reduce) {
		button:hover:not(:focus-visible) {
			transform: none;
		}
	}
</style>
