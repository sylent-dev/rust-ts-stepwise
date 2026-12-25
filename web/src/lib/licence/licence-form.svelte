<!-- What the panel of the licence holds (see Robot driving licence in specs.md): the card, which
     follows what the learner gives, the field of their name, their photo, then **Download my
     licence** and **Not now**. It is there only while the panel is open, and forgets with it the
     photo, and that the licence was downloaded. The reference is the section *Robot driving licence* of
     docs/mockups/interface.html. -->
<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { t } from '#lib/i18n.ts';
	import { loadFailed } from '#lib/page/startup.svelte.ts';
	import BarButton from '#lib/shell/bar-button.svelte';
	import { loadCardParts, type CardParts } from './card-parts.ts';
	import { cardTexts } from './card-texts.ts';
	import { ChosenPhoto } from './chosen-photo.svelte.ts';
	import { nameLicence } from './current-licence.svelte.ts';
	import LicenceCard from './licence-card.svelte';
	import { downloadLicence, licenceFile } from './licence-file.ts';
	import { LONGEST_NAME, type Licence } from './licence.ts';
	import PhotoFields from './photo-fields.svelte';
	import PhotoFrame from './photo-frame.svelte';

	interface Props {
		licence: Licence;
		/** The identifier of its title, which names the panel for a screen reader. */
		titleId: string;
		/** **Not now**, or **Close** once the licence is downloaded. */
		onclose: () => void;
	}

	let { licence, titleId, onclose }: Props = $props();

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

	// The photo goes with the panel, or with the file being made as it closes, which needs it.
	onDestroy(() => {
		closed = true;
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
</script>

<h2 id={titleId}>{t('licence-panel-title')}</h2>
<div class="body">
	<div class="card">
		<LicenceCard {card} {parts} width={CARD_WIDTH} />
		{#if photo.shown}
			<PhotoFrame {photo} cardWidth={CARD_WIDTH} />
		{/if}
	</div>
	<div>
		<label for={field}>{t('licence-panel-name')}</label>
		<!-- The browser gives the focus of the panel that opens to the field that asks for it
		     (`autofocus`): the learner types their name at once, and Enter downloads the licence. -->
		<!-- svelte-ignore a11y_autofocus (the focus moves into a panel that the learner just opened, never into a page that loads) -->
		<input
			id={field}
			bind:value={() => licence.name, nameLicence}
			type="text"
			maxlength={LONGEST_NAME}
			spellcheck="false"
			autocomplete="off"
			autocapitalize="words"
			enterkeyhint="done"
			placeholder={t('licence-panel-name-placeholder')}
			aria-describedby={photo.shown || photo.unreadable ? undefined : note}
			autofocus
			onkeydown={(event) => {
				if (event.key !== 'Enter' || event.isComposing || event.repeat) return;
				event.preventDefault();
				void download();
			}}
		/>
		<PhotoFields {photo} describedby={note} />
		<!-- About the name and the photo, then about the photo alone. A file that can't be read says so
		     in its place, and a screen reader hears it as it comes. -->
		<p id={note} class:wrong={photo.unreadable} aria-live="polite">
			{#if photo.unreadable}
				{t('licence-panel-photo-unreadable')}
			{:else if photo.shown}
				{t('licence-panel-note-photo')}
			{:else}
				{t('licence-panel-note')}
			{/if}
		</p>
	</div>
</div>
<BarButton onclick={download}>{t('licence-panel-download')}</BarButton>
<div class="bar-choices">
	<button type="button" class="bar-choice" onclick={onclose}>
		{downloaded ? t('panel-close') : t('licence-panel-later')}
	</button>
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

	/* What the frame of the photo is placed on. */
	.card {
		position: relative;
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

	p {
		margin: var(--space-16) 0 0;
		color: var(--weak);
		line-height: var(--line-text);
	}

	.wrong {
		color: var(--error);
	}
</style>
