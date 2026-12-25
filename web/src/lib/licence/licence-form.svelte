<!-- What the panel of the licence holds (see Robot driving licence in specs.md): the card, which
     follows what the learner gives, the field of their name, their photo, then **Not now** and
     **Download my licence**, which are **Cancel** and **Take the photo** while the camera is open.
     It is there only while the panel is open, and forgets with it the photo, and that the licence
     was downloaded. The reference is the section *Robot driving licence* of
     docs/mockups/interface.html. -->
<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { t } from '#lib/i18n.ts';
	import { loadFailed } from '#lib/page/startup.svelte.ts';
	import BarButton from '#lib/shell/bar-button.svelte';
	import { releasedEnter } from '#lib/shell/release-enter.ts';
	import type { Camera } from './camera.svelte.ts';
	import CameraView from './camera-view.svelte';
	import { loadCardParts, type CardParts } from './card-parts.ts';
	import { cardTexts } from './card-texts.ts';
	import { ChosenPhoto } from './chosen-photo.svelte.ts';
	import { nameLicence } from './current-licence.svelte.ts';
	import LicenceCard from './licence-card.svelte';
	import { downloadLicence, licenceFile } from './licence-file.ts';
	import { LONGEST_NAME, type Licence } from './licence.ts';
	import PhotoFields from './photo-fields.svelte';
	import PhotoFrame from './photo-frame.svelte';
	import PhotoNote from './photo-note.svelte';

	interface Props {
		licence: Licence;
		/** The camera, which the panel turns off before it closes itself. */
		camera: Camera;
		/** The identifier of its title, which names the panel for a screen reader. */
		titleId: string;
		/** **Cancel**, **Not now**, or **Close** once the licence is downloaded. */
		onleave: () => void;
	}

	let { licence, camera, titleId, onleave }: Props = $props();

	const id = $props.id();
	const field = `${id}-name`;
	const note = `${id}-note`;

	/** The width of the card, half of its drawing, which its smallest text still reads at. */
	const CARD_WIDTH = 480;

	/** What the card and the sheet are drawn with. */
	let parts = $state.raw<CardParts>();

	/** An error that the application didn't foresee: the page says it, the console says its cause. */
	function failed(error: unknown) {
		console.warn('licence: it could not be drawn', error);
		loadFailed();
	}

	/** The photo of the learner, which only the panel knows. */
	const photo = new ChosenPhoto(failed);

	/** What went wrong with the last way to give a photo; nothing while the camera is one more. */
	const problem = $derived(camera.isOpen ? undefined : (photo.problem ?? camera.problem));

	const card = $derived({ licence, texts: cardTexts(licence), photo: photo.shown });

	onMount(() => {
		loadCardParts().then((loaded) => (parts = loaded), failed);
	});

	/** Whether the file is being made: a second press meanwhile makes no other. */
	let making = false;

	/** Whether the learner has downloaded the licence since the panel opened. */
	let downloaded = $state(false);

	/** Whether the panel has closed. */
	let closed = false;

	// The camera goes with the panel, and the photo too, or with the file being made as it closes,
	// which needs it.
	onDestroy(() => {
		closed = true;
		camera.close();
		if (!making) photo.remove();
	});

	/** Makes the file of the licence as it is now, and downloads it; the panel stays open. */
	async function download() {
		if (!parts || making) return;
		making = true;
		// What the card says now, then the photo once it is drawn: the panel may close meanwhile.
		const asked = card;
		try {
			await photo.rest();
			downloadLicence(await licenceFile({ ...asked, photo: photo.shown }, parts));
			downloaded = true;
		} catch (error) {
			failed(error);
		} finally {
			making = false;
			if (closed) photo.remove();
		}
	}

	/** Puts the photo of a file on the licence. */
	function choosePhoto(file: Blob) {
		// Closed already, it forgets what went wrong with it.
		camera.close();
		void photo.choose(file);
	}

	/** Opens the camera, in the frame of the photo. */
	function openCamera() {
		photo.forgetProblem();
		void camera.open();
	}

	/** Puts the photo that the camera takes on the licence. */
	async function takePhoto() {
		const taken = await camera.takePhoto();
		if (taken) photo.put(taken);
	}

	/** Takes the photo away; the keyboard goes to a button that stays. */
	function removePhoto() {
		camera.close();
		photo.remove();
		chooseButton?.focus();
	}

	/** What the main button does, and Enter in the field of the name. */
	function act() {
		if (camera.isOpen) void takePhoto();
		else void download();
	}

	// The left button closes the panel once it has turned the camera off, and the main one gets the
	// focus as the camera opens: each waits for a new press, never the repeats of a key held down.
	const enterLeaves = releasedEnter(() => onleave());
	const enterActs = releasedEnter(act);

	/** Keeps Escape held down from closing the panel after the camera. */
	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && event.repeat) event.preventDefault();
	}

	let nameField = $state<HTMLInputElement>();
	let mainButton = $state<HTMLButtonElement>();
	let chooseButton = $state<HTMLButtonElement>();
	let cameraButton = $state<HTMLButtonElement>();

	/** Whether the camera was open the last time the keyboard followed it. */
	let cameraWasOpen = false;

	// The keyboard follows the camera, whatever opens or closes it: to the button that takes the
	// photo, then back to the one that opened it, which goes away meanwhile. But a learner who writes
	// their name goes on writing.
	$effect(() => {
		if (camera.isOpen === cameraWasOpen) return;
		cameraWasOpen = camera.isOpen;
		if (document.activeElement === nameField) return;
		(cameraWasOpen ? mainButton : cameraButton)?.focus();
	});
</script>

<svelte:window {onkeydown} />

<h2 id={titleId}>{t('licence-panel-title')}</h2>
<div class="body">
	<LicenceCard {card} {parts} width={CARD_WIDTH}>
		{#if camera.isOpen}
			<CameraView {camera} />
		{:else if photo.shown}
			<PhotoFrame {photo} cardWidth={CARD_WIDTH} onremove={removePhoto} />
		{/if}
	</LicenceCard>
	<div>
		<label for={field}>{t('licence-panel-name')}</label>
		<!-- The browser gives the focus of the panel that opens to the field that asks for it
		     (`autofocus`): the learner types their name at once, and Enter downloads the licence. -->
		<!-- svelte-ignore a11y_autofocus (the focus moves into a panel that the learner just opened, never into a page that loads) -->
		<input
			bind:this={nameField}
			id={field}
			bind:value={() => licence.name, nameLicence}
			type="text"
			maxlength={LONGEST_NAME}
			spellcheck="false"
			autocomplete="off"
			autocapitalize="words"
			enterkeyhint="done"
			placeholder={t('licence-panel-name-placeholder')}
			aria-describedby={photo.shown || camera.isOpen || problem ? undefined : note}
			autofocus
			onkeydown={(event) => {
				if (event.key !== 'Enter' || event.isComposing || event.repeat) return;
				event.preventDefault();
				act();
			}}
		/>
		<PhotoFields
			{photo}
			{camera}
			describedby={note}
			onchoose={choosePhoto}
			onopencamera={openCamera}
			bind:chooseButton
			bind:cameraButton
		/>
		<PhotoNote id={note} {photo} {camera} {problem} />
	</div>
</div>
<div class="actions">
	<button
		type="button"
		class="leave"
		onclick={(event) => {
			// The second click of a double click on **Cancel** finds **Not now** in its place.
			if (event.detail <= 1) onleave();
		}}
		{...enterLeaves}
	>
		{#if camera.isOpen}
			{t('panel-cancel')}
		{:else if downloaded}
			{t('panel-close')}
		{:else}
			{t('licence-panel-later')}
		{/if}
	</button>
	<!-- Nothing to take until the learner allows the camera. -->
	<BarButton
		bind:element={mainButton}
		greyed={camera.isOpen && !camera.isLive}
		onclick={act}
		{...enterActs}
	>
		{#if !camera.isOpen}
			{t('licence-panel-download')}
		{:else if camera.secondsLeft > 0}
			{t('licence-panel-camera-look')}
		{:else}
			{t('licence-panel-camera-take')}
		{/if}
	</BarButton>
</div>

<style>
	/* The band of the title, amber as the stroke of the success panel, which leads here. */
	h2 {
		display: flex;
		align-items: center;
		height: 60px;
		margin: 0;
		padding: 0 var(--space-24);
		background: var(--accent);
		color: var(--on-accent);
		font: var(--weight-strong) var(--size-display) / 1 var(--font-name);
	}

	/* The card, then what the learner gives, in the room left. */
	.body {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-24);
		padding: var(--space-24);
	}

	label {
		display: block;
		margin-bottom: var(--space-4);
		font-weight: var(--weight-strong);
	}

	/* A flat field, as the one of a level code, which its cursor shows when it has the focus. */
	input {
		box-sizing: border-box;
		width: 100%;
		height: 36px;
		padding: 0 var(--space-12);
		border: 0;
		border-radius: var(--radius);
		background: var(--field);
		color: var(--text);
		font: var(--weight-text) var(--size-title) var(--font-text);
	}

	input:focus-visible {
		outline: none;
	}

	input::placeholder {
		color: var(--weak);
		opacity: 1;
	}

	/* The two buttons share the bottom of the panel, what leaves on the left, half as wide as the
	   main one: side by side, both read as buttons (the owner, 2026-12-25). */
	.actions {
		display: grid;
		grid-template-columns: 1fr 2fr;
	}

	.leave {
		padding: 0;
		border: 0;
		background: var(--chip);
		font: var(--weight-strong) var(--size-title) var(--font-name);
	}

	.leave:hover {
		background: var(--accent-soft);
	}
</style>
