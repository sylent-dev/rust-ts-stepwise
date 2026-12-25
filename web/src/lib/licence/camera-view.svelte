<!-- What the camera sees, in the frame of the photo on the card (see Robot driving licence in
     specs.md): the learner sees themselves as in a mirror, cut as their photo will be, then the
     seconds left before it is taken. Until they allow the camera, the frame is dark. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import type { Camera } from './camera.svelte.ts';
	import { FIRST_PLACE } from './photo-place.ts';

	let { camera }: { camera: Camera } = $props();
</script>

<div>
	<video
		{@attach camera.show}
		autoplay
		muted
		playsinline
		aria-label={t('licence-panel-camera-view')}
		style:object-position="{FIRST_PLACE.x * 100}% {FIRST_PLACE.y * 100}%"
	></video>
	<!-- Said as it changes: a learner who doesn't see it knows when to be still. -->
	<p aria-live="assertive">
		{#if camera.secondsLeft > 0}{camera.secondsLeft}{/if}
	</p>
</div>

<style>
	div {
		position: absolute;
		inset: 0;
		overflow: hidden;
		border-radius: inherit;
		background: var(--world-ink);
	}

	video {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transform: scaleX(-1);
	}

	/* On the chest of the learner rather than on their face. A size of its own, tuned on the mock-up:
	   it is read from afar, as the learner looks at the camera. */
	p {
		position: absolute;
		inset: auto 0 6%;
		margin: 0;
		color: var(--accent);
		font: var(--weight-strong) 48px / 1 var(--font-name);
		text-align: center;
		-webkit-text-stroke: 7px var(--world-ink);
		paint-order: stroke fill;
	}
</style>
