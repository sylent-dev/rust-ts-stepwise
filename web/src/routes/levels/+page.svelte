<!-- The home screen, at /levels, where the title screen leads (see Home screen in specs.md): its
     header says how many levels are done and draws the bar of the progress, and its name leads
     back to the title screen; under it, the path of the levels and the level chosen. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import HomeScreen from '#lib/home-screen/home-screen.svelte';
	import { t } from '#lib/i18n.ts';
	import { noteInJournal } from '#lib/journal/current-journal.svelte.ts';
	import { earnLicence } from '#lib/licence/current-licence.svelte.ts';
	import { opensLink } from '#lib/manual/manual-link.ts';
	import { currentProgress } from '#lib/progress/current-progress.svelte.ts';
	import { levelsDone } from '#lib/progress/progress.ts';
	import SettingsButton from '#lib/settings/settings-button.svelte';
	import AboutPanel from '#lib/shell/about-panel.svelte';
	import Header from '#lib/shell/header.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** The levels done, and how many there are. */
	const progress = $derived(
		levelsDone(
			currentProgress(),
			data.levels.map(({ name }) => name)
		)
	);

	/** Writes down in the session journal that the learner opens the manual, by its link. */
	function noteManual({ button }: MouseEvent) {
		if (opensLink(button)) noteInJournal({ type: 'manual-opened', in: 'tab' });
	}

	/** Whether the panel **About Stepwise** shows. */
	let showingAbout = $state(false);

	// A learner who has done every level before the licence existed, or in another tab, earns it here.
	$effect(() => {
		earnLicence(data.levels, currentProgress());
	});
</script>

<svelte:head>
	<title>{t('tab-title', { page: t('screen-home') })}</title>
</svelte:head>

<Header {progress} back="title">
	<!-- A screen reader hears it from the bar of the progress. -->
	<p class="done" aria-hidden="true">{t('progress-done', { ...progress })}</p>
	{#snippet end()}
		<nav>
			<a class="band-item" href={resolve('sandbox')}>{t('screen-sandbox')}</a>
			<a class="band-item" href={resolve('manual')} onclick={noteManual} onauxclick={noteManual}
				>{t('screen-manual')}</a
			>
			<button
				type="button"
				class="band-item"
				aria-haspopup="dialog"
				aria-expanded={showingAbout}
				onclick={() => (showingAbout = true)}
			>
				{t('home-about')}
			</button>
			<SettingsButton />
		</nav>
	{/snippet}
</Header>
<AboutPanel bind:open={showingAbout} />
<HomeScreen levels={data.levels} />

<style>
	/* How many levels are done, in the middle of the header. */
	.done {
		position: absolute;
		left: 50%;
		margin: 0;
		transform: translateX(-50%);
		color: var(--weak);
	}

	/* What the home screen leads to, at the right end of the header. */
	nav {
		display: flex;
		gap: var(--space-2);
	}
</style>
