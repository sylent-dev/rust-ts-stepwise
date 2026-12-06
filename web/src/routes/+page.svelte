<!-- The title screen, the first one, as games open (see Title screen in specs.md): the name of
     Stepwise, large, and one button, **Play** until the learner has opened a level, then
     **Continue**, both leading to the home screen; the gear of the settings in the top right
     corner, and nothing else, so that it stays as light as it can. The banner of a browser that
     refuses to save goes at its top. Its scene, the robot that paints the name and becomes the
     head, comes at step 21h4. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { goto, preloadData } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n.ts';
	import { currentProgress } from '#lib/progress/current-progress.svelte.ts';
	import { openedALevel } from '#lib/progress/progress.ts';
	import SettingsButton from '#lib/settings/settings-button.svelte';
	import BarButton from '#lib/shell/bar-button.svelte';
	import StorageBanner from '#lib/shell/storage-banner.svelte';
	import Wordmark from '#lib/shell/wordmark.svelte';

	// The home screen waits for the core in its `load`: it loads while the title shows, so that
	// Play opens it at once. A core that can't load is said by the home screen, as before.
	onMount(() => {
		void preloadData(resolve('levels'));
	});
</script>

<svelte:head>
	<title>{t('app-name')}</title>
</svelte:head>

<StorageBanner />
<main class="home-ground">
	<div class="center">
		<h1><Wordmark large /></h1>
		<!-- It doesn't take the keyboard as the screen opens: its ring would show at once, where the
		     mock-up draws the screen at rest, and a screen reader starts with the title of the page.
		     Tab reaches it first, after the × of the banner of the storage when it shows. -->
		<BarButton alone onclick={() => void goto(resolve('levels'))}>
			{openedALevel(currentProgress()) ? t('title-continue') : t('title-play')}
		</BarButton>
	</div>
	<div class="gear">
		<SettingsButton gear />
	</div>
</main>

<style>
	main {
		position: relative;
		flex: 1;
		min-height: 0;
		display: grid;
		place-items: center;
	}

	/* The name over its button, which is as wide as the mock-up draws it. */
	.center {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 280px;
	}

	h1 {
		margin: 0 0 var(--space-40);
	}

	/* The gear, where the header of a level puts it. */
	.gear {
		position: absolute;
		top: var(--space-12);
		right: var(--space-12);
	}
</style>
