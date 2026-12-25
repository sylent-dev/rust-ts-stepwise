<!-- The photo in its frame on the card (see Robot driving licence in specs.md), which the learner
     drags, or moves with the arrows of the keyboard: a clear surface over the frame that the card
     draws (card-drawing.ts), at its place. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { CARD, PHOTO_FRAME } from './card-drawing.ts';
	import type { ChosenPhoto } from './chosen-photo.svelte.ts';
	import type { Distance, PhotoPlace } from './photo-place.ts';

	interface Props {
		photo: ChosenPhoto;
		/** The width of the card that shows it, in pixels of the page. */
		cardWidth: number;
	}

	let { photo, cardWidth }: Props = $props();

	/** How much smaller than the units of its drawing the card shows. */
	const scale = $derived(cardWidth / CARD.width);

	/** How far a press of an arrow moves the photo, in the units of the card. */
	const KEY_STEP = 4;

	/** What each arrow does: the photo goes its way. */
	const ARROWS: Partial<Record<string, Distance>> = {
		ArrowLeft: { x: -KEY_STEP, y: 0 },
		ArrowRight: { x: KEY_STEP, y: 0 },
		ArrowUp: { x: 0, y: -KEY_STEP },
		ArrowDown: { x: 0, y: KEY_STEP }
	};

	/** Where the pointer took the photo, and where the photo was; nothing while none holds it. */
	let held = $state.raw<{ readonly from: PhotoPlace; readonly x: number; readonly y: number }>();

	function onpointerdown(event: PointerEvent & { currentTarget: HTMLElement }) {
		// The first finger alone: a second one, to pinch, would make the photo jump between the two.
		if (event.button !== 0 || !event.isPrimary) return;
		// The pointer keeps the photo past the sides of its frame.
		event.currentTarget.setPointerCapture(event.pointerId);
		held = { from: photo.place, x: event.clientX, y: event.clientY };
	}

	// From where it was taken, not from the last move: past a side, the photo waits for the point
	// that the pointer took.
	function onpointermove({ clientX, clientY, isPrimary }: PointerEvent) {
		if (!held || !isPrimary) return;
		photo.move(held.from, { x: (clientX - held.x) / scale, y: (clientY - held.y) / scale });
	}

	function release({ isPrimary }: PointerEvent) {
		if (isPrimary) held = undefined;
	}

	function onkeydown(event: KeyboardEvent) {
		const by = ARROWS[event.key];
		if (!by || event.ctrlKey || event.altKey || event.metaKey) return;
		event.preventDefault();
		photo.move(photo.place, by);
	}
</script>

<!-- A screen reader leaves the arrows to what says that it hears them itself (`application`). -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions (it is dragged, and moved with the arrows in two directions, which no role of a control says) -->
<div
	role="application"
	tabindex="0"
	aria-label={t('licence-panel-photo-frame')}
	class:held
	style:left="{PHOTO_FRAME.left * scale}px"
	style:top="{PHOTO_FRAME.top * scale}px"
	style:width="{PHOTO_FRAME.width * scale}px"
	style:height="{PHOTO_FRAME.height * scale}px"
	style:border-radius="{PHOTO_FRAME.radius * scale}px"
	{onpointerdown}
	{onpointermove}
	onlostpointercapture={release}
	onselectstart={(event) => {
		// Safari would select the texts of the panel that the pointer crosses.
		event.preventDefault();
	}}
	{onkeydown}
></div>

<style>
	div {
		position: absolute;
		cursor: grab;
		/* A finger moves the photo, not the page. */
		touch-action: none;
	}

	.held {
		cursor: grabbing;
	}

	/* Around the frame, on the white of the card: inside its edge, the ring would be lost among the
	   lines of the photo, and hide the sides that the learner places. */
	div:focus-visible {
		outline-offset: var(--space-4);
		color: var(--world-ink);
	}
</style>
