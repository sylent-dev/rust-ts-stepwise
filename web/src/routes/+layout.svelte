<!-- What every page shares: its styles (lib/styles/app.css); the settings, which the page
     follows, its sounds and its music included, and a language chosen in another tab, which
     reloads it; the progress, which follows another tab, its clearing too, the licence and the
     session journal; and the message of a window too small, which takes the place of any screen. -->
<script lang="ts">
	import '#lib/styles/app.css';
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { followSavedJournal } from '#lib/journal/current-journal.svelte.ts';
	import { JOURNAL_KEY } from '#lib/journal/saved-journal.ts';
	import { clearLicence, followSavedLicence } from '#lib/licence/current-licence.svelte.ts';
	import { LICENCE_KEY } from '#lib/licence/saved-licence.ts';
	import { applicationStarted } from '#lib/page/startup.svelte.ts';
	import {
		followClearing,
		followSavedProgress,
		onCleared
	} from '#lib/progress/current-progress.svelte.ts';
	import { clearedBy, PROGRESS_KEY } from '#lib/progress/saved-progress.ts';
	import {
		followSavedSettings,
		forgetLanguageChange,
		settings
	} from '#lib/settings/current-settings.svelte.ts';
	import { SETTINGS_KEY } from '#lib/settings/saved-settings.ts';
	import { currentWindow } from '#lib/shell/current-window.svelte.ts';
	import WindowMessage from '#lib/shell/window-message.svelte';
	import { pageMusic } from '#lib/music/page-music.ts';
	import { screenTrack } from '#lib/music/tracks.ts';
	import { pageSounds } from '#lib/sounds/page-sounds.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The page watched the application start (src/app.html): it runs.
	onMount(applicationStarted);

	// The licence goes with the progress that earned it. Cleared in another tab, it is followed as
	// what that tab saved (`onstorage`).
	onMount(() =>
		onCleared((here) => {
			if (here) clearLicence();
		})
	);

	// A change of language reloaded the page on the screen that the learner left: the next screen
	// opens as usual.
	beforeNavigate(() => {
		forgetLanguageChange();
	});

	const fits = $derived(currentWindow.fit === 'screen');

	/** What had the focus of the keyboard when the screen went away. */
	let held: Element | null = null;

	// The screen comes back as it was, the focus too. It is read before the page changes: once
	// the screen is out of reach, the browser has already taken the focus away.
	$effect.pre(() => {
		if (!fits) held = document.activeElement;
	});
	$effect(() => {
		if (!fits || !(held instanceof HTMLElement)) return;
		held.focus({ preventScroll: true });
		held = null;
	});

	// The theme of the settings is the one of the page. The script of app.html gave the page the
	// theme saved before its first paint; from then on, a change applies at once.
	$effect(() => {
		document.documentElement.dataset.theme = settings.theme;
	});

	// The sounds turned off, here or in another tab, stop what still plays: the end of an
	// arpeggio, a spring due in a moment. What comes next asks the setting at each sound.
	$effect(() => {
		if (!settings.sounds) pageSounds.stop();
	});

	/** Whether the tab of the page is hidden: another tab in front, the window minimized. */
	let hidden = $state(document.hidden);

	// The music fades out while the tab is hidden, then goes on from where it stopped. It is told
	// first, so that a page opened in a tab behind another one starts no track.
	$effect(() => {
		pageMusic.hide(hidden);
	});

	// The track of the screen while the setting **Music** is on, here or in another tab: none on
	// the page of an error. Turned off, what plays fades out.
	$effect(() => {
		pageMusic.play(settings.music && !page.error ? screenTrack(page.route.id) : undefined);
	});

	/**
	 * A press of the learner: the browser lets the page play after the first one, so the music
	 * starts with it, and wakes with any one after the browser has put it to sleep. A mouse
	 * counts as it presses, a finger or a pen as it lifts.
	 */
	function wakeMusic() {
		pageMusic.wake();
	}

	/**
	 * Another tab where Stepwise is open has saved something: a change of the settings applies
	 * here too, at once, a map passed there is passed here, every level that it put back in its first
	 * state is so here, the licence is the same, and the session journal runs or not as it does there.
	 */
	function onstorage(event: StorageEvent) {
		if (event.key === null || event.key === SETTINGS_KEY) followSavedSettings();
		if (event.key === null || event.key === LICENCE_KEY) followSavedLicence();
		if (event.key === null || event.key === JOURNAL_KEY) followSavedJournal();
		if (clearedBy(event.key, event.newValue)) followClearing();
		else if (event.key === PROGRESS_KEY) followSavedProgress();
	}
</script>

<svelte:window
	{onstorage}
	onpointerdowncapture={wakeMusic}
	onpointerupcapture={wakeMusic}
	onkeydowncapture={wakeMusic}
/>
<svelte:document
	onvisibilitychange={() => {
		hidden = document.hidden;
	}}
/>

<!-- Under the message of a window too small, the screen stays in the page as it was, out of
     sight and out of reach: it comes back with its state once the window is large enough. -->
<div class="screen" class:is-away={!fits} inert={!fits}>
	{@render children()}
</div>
{#if !fits}
	<WindowMessage />
{/if}

<style>
	/* The screen has no box of its own: the body lays out what it holds (styles/base.css). Out
	   of sight, it keeps its layout, and so what it scrolled to. */
	.screen {
		display: contents;
	}

	.is-away {
		visibility: hidden;
	}
</style>
