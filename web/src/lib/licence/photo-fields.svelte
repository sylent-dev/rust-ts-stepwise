<!-- The ways to give a photo in the panel of the licence (see Robot driving licence in specs.md): a
     file of the computer, or its camera; both stay once there is a photo, for another one. Under
     them, the slider that enlarges it. It is moved and taken away on the card itself
     (photo-frame.svelte), where the camera shows too (camera-view.svelte). -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import type { Camera } from './camera.svelte.ts';
	import type { ChosenPhoto } from './chosen-photo.svelte.ts';
	import { PHOTO_TYPES } from './photo-file.ts';
	import { FIRST_PLACE, LARGEST_ZOOM } from './photo-place.ts';

	interface Props {
		photo: ChosenPhoto;
		camera: Camera;
		/** The identifier of the note about the photo, for a screen reader. */
		describedby: string;
		/** Takes the photo of a file that the learner has chosen. */
		onchoose: (file: Blob) => void;
		/** Opens the camera. */
		onopencamera: () => void;
		/** The two buttons, for the one that gives them the focus. */
		chooseButton?: HTMLButtonElement | undefined;
		cameraButton?: HTMLButtonElement | undefined;
	}

	let {
		photo,
		camera,
		describedby,
		onchoose,
		onopencamera,
		chooseButton = $bindable(),
		cameraButton = $bindable()
	}: Props = $props();

	const id = $props.id();

	let files = $state<HTMLInputElement>();

	/** Gives the file chosen, and empties the field, so that the same file can be chosen again. */
	function choose(event: Event & { currentTarget: HTMLInputElement }) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (file) onchoose(file);
	}
</script>

<div role="group" aria-labelledby="{id}-title" aria-describedby={describedby}>
	<p id="{id}-title">{t('licence-panel-photo')}</p>
	<!-- The bottom of the panel has the buttons of the camera while it is open. -->
	<div class="buttons" hidden={camera.isOpen}>
		<button bind:this={chooseButton} type="button" class="button" onclick={() => files?.click()}>
			{t('licence-panel-photo-choose')}
		</button>
		<button bind:this={cameraButton} type="button" class="button" onclick={onopencamera}>
			{t('licence-panel-camera-open')}
		</button>
	</div>
	{#if photo.shown && !camera.isOpen}
		<label>
			{t('licence-panel-photo-zoom')}
			<input
				type="range"
				min={FIRST_PLACE.zoom}
				max={LARGEST_ZOOM}
				step="0.05"
				value={photo.place.zoom}
				oninput={(event) => {
					photo.enlarge(event.currentTarget.valueAsNumber);
				}}
			/>
		</label>
	{/if}
	<input bind:this={files} type="file" accept={PHOTO_TYPES} hidden onchange={choose} />
</div>

<style>
	p {
		margin: var(--space-16) 0 var(--space-4);
		font-weight: var(--weight-strong);
	}

	/* Two buttons of the same width, whatever their texts say. */
	.buttons {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-8);
	}

	.buttons[hidden] {
		display: none;
	}

	.buttons > * {
		height: 32px;
		padding-block: 0;
	}

	label {
		display: flex;
		align-items: center;
		gap: var(--space-12);
		margin-top: var(--space-6);
	}

	/* A thin track in the tone of a field, and a round amber thumb, in the sizes of the mock-up. */
	input[type='range'] {
		flex: 1;
		min-width: 0;
		height: 24px;
		margin: 0;
		appearance: none;
		background: linear-gradient(var(--field), var(--field)) center / 100% 6px no-repeat;
		color: var(--text);
	}

	/* Around the slider, not inside its edge, where the ring would cross the thumb at each end. */
	input:focus-visible {
		outline-offset: 0;
	}

	input::-webkit-slider-thumb {
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--accent);
		appearance: none;
	}

	input::-moz-range-thumb {
		width: 18px;
		height: 18px;
		border: 0;
		border-radius: 50%;
		background: var(--accent);
	}
</style>
