<!-- The note under the photo in the panel of the licence (see Robot driving licence in specs.md):
     about the name and the photo, then about the photo alone, or about the camera while it is open.
     What went wrong takes its place, and a screen reader hears it as it comes. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { type Camera, COUNTDOWN } from './camera.svelte.ts';
	import type { ChosenPhoto } from './chosen-photo.svelte.ts';
	import { type PhotoProblem, problemText } from './photo-texts.ts';

	interface Props {
		/** Its identifier, for what it describes. */
		id: string;
		photo: ChosenPhoto;
		camera: Camera;
		/** What went wrong with the last way to give a photo, if anything did. */
		problem: PhotoProblem | undefined;
	}

	let { id, photo, camera, problem }: Props = $props();
</script>

<p {id} class:wrong={problem !== undefined} class:camera={camera.isOpen} aria-live="polite">
	{#if camera.isLive}
		{t('licence-panel-camera-note', { seconds: COUNTDOWN })}
	{:else if camera.isOpen}
		{t('licence-panel-camera-asking')}
	{:else if problem !== undefined}
		{problemText(problem)}
	{:else if photo.shown}
		{t('licence-panel-note-photo')}
	{:else}
		{t('licence-panel-note')}
	{/if}
</p>

<style>
	p {
		margin: var(--space-16) 0 0;
		color: var(--weak);
		line-height: var(--line-text);
	}

	/* In place of the buttons of the photo, right under its title. */
	.camera {
		margin-top: 0;
	}

	.wrong {
		color: var(--error);
	}
</style>
