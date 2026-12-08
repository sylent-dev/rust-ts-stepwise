<!-- What every page shares: its styles (lib/styles/app.css); the settings, which the page
     follows, its sounds included; the progress, which follows another tab, its clearing too; and
     the message of a window too small, which takes the place of any screen. -->
<script lang="ts">
	import '#lib/styles/app.css';
	import { onMount } from 'svelte';
	import { applicationStarted } from '#lib/page/startup.svelte.ts';
	import { CODE_KEY } from '#lib/code/saved-code.ts';
	import { followClearing, followSavedProgress } from '#lib/progress/current-progress.svelte.ts';
	import { PROGRESS_KEY } from '#lib/progress/saved-progress.ts';
	import { followSavedSettings, settings } from '#lib/settings/current-settings.svelte.ts';
	import { SETTINGS_KEY } from '#lib/settings/saved-settings.ts';
	import { currentWindow } from '#lib/shell/current-window.svelte.ts';
	import WindowMessage from '#lib/shell/window-message.svelte';
	import { pageSounds } from '#lib/sounds/page-sounds.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The page watched the application start (src/app.html): it runs.
	onMount(applicationStarted);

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

	/**
	 * Whether another tab has cleared the progress: **Clear all progress** alone removes the
	 * progress or the code, each removed when there was some. Without a key, the browser has
	 * cleared everything that Stepwise saved, which is followed the same way.
	 */
	function cleared(event: StorageEvent): boolean {
		return (
			event.key === null ||
			(event.newValue === null && (event.key === PROGRESS_KEY || event.key === CODE_KEY))
		);
	}

	/**
	 * Another tab where Stepwise is open has saved something: a change of the settings applies
	 * here too, at once, a map passed there is passed here, and every level that it put back in
	 * its first state is so here.
	 */
	function onstorage(event: StorageEvent) {
		if (event.key === null || event.key === SETTINGS_KEY) followSavedSettings();
		if (cleared(event)) followClearing();
		else if (event.key === PROGRESS_KEY) followSavedProgress();
	}
</script>

<svelte:window {onstorage} />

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
