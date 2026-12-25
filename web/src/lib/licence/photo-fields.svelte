<!-- What the learner does with their photo in the panel of the licence (see Robot driving licence in
     specs.md): choose it, change it, enlarge it, take it away. It is moved on the card itself
     (photo-frame.svelte). -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import type { ChosenPhoto } from './chosen-photo.svelte.ts';
	import { FIRST_PLACE, LARGEST_ZOOM } from './photo-place.ts';

	interface Props {
		photo: ChosenPhoto;
		/** The identifier of the note about the photo, for a screen reader. */
		describedby: string;
	}

	let { photo, describedby }: Props = $props();

	const id = $props.id();

	let files = $state<HTMLInputElement>();
	let chooseButton = $state<HTMLButtonElement>();

	/** Reads the file chosen, and empties the field, so that the same file can be chosen again. */
	function choose(event: Event & { currentTarget: HTMLInputElement }) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (file) void photo.choose(file);
	}

	/** Takes the photo away; the keyboard goes to the button that stays. */
	function remove() {
		photo.remove();
		chooseButton?.focus();
	}
</script>

<div role="group" aria-labelledby="{id}-title" aria-describedby={describedby}>
	<p id="{id}-title">{t('licence-panel-photo')}</p>
	<div class="buttons">
		<button bind:this={chooseButton} type="button" class="button" onclick={() => files?.click()}>
			{photo.shown ? t('licence-panel-photo-change') : t('licence-panel-photo-choose')}
		</button>
		{#if photo.shown}
			<button type="button" class="button" onclick={remove}>
				{t('licence-panel-photo-remove')}
			</button>
		{/if}
	</div>
	{#if photo.shown}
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
	<input bind:this={files} type="file" accept="image/*" hidden onchange={choose} />
</div>

<style>
	p {
		margin: var(--space-16) 0 var(--space-4);
		font-weight: var(--weight-strong);
	}

	/* Two places of the same width, whatever their texts say: a button keeps its size as its text
	   changes. */
	.buttons {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-8);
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
