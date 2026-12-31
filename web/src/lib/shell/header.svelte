<!-- The header of a screen: one band with the name, then what the screen puts in it (its menus, the
     place of the level), at its right end the mark of the session journal while it runs, then the
     links or the gear of the screen, and along its bottom the bar of the progress, on the screens
     that draw it. Under it, the banner of a browser that refuses to save: on every screen that has
     a header, so not on the manual, but for the page of the journal. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { Path } from '$app/types';
	import { t } from '#lib/i18n.ts';
	import JournalMark from '#lib/journal/journal-mark.svelte';
	import type { LevelsDone } from '#lib/progress/progress.ts';
	import ProgressBar from './progress-bar.svelte';
	import StorageBanner from './storage-banner.svelte';
	import Wordmark from './wordmark.svelte';

	interface Props {
		/** The levels done, and how many there are: the bar of the progress. */
		progress?: LevelsDone;
		/**
		 * The screen that the name leads back to, one step up: the title screen from the home
		 * screen, the home screen from a level and from the sandbox.
		 */
		back: 'title' | 'home';
		/**
		 * Whether the banner of a browser that refuses to save shows under it: not on the page of the
		 * journal, which says what such a browser does to the journal.
		 */
		banner?: boolean;
		/** What stands at its right end: the links of the home screen, the gear of a level. */
		end?: Snippet;
		children?: Snippet;
	}

	/** Where the name leads, and its tip, by the screen that it leads back to. */
	const leads = {
		title: { to: '', tip: t('screen-title') },
		home: { to: 'levels', tip: t('screen-home') }
	} as const satisfies Record<Props['back'], { to: Path; tip: string }>;

	let { progress, back, banner = true, end, children }: Props = $props();

	const lead = $derived(leads[back]);
</script>

<header class:with-progress={progress !== undefined}>
	<a class="back" href={resolve(lead.to)} title={lead.tip}><Wordmark /></a>
	{@render children?.()}
	<div class="end">
		<JournalMark />
		{@render end?.()}
	</div>
	{#if progress}<ProgressBar done={progress.done} total={progress.total} />{/if}
</header>
{#if banner}<StorageBanner />{/if}

<style>
	/* A header without the bar of the progress is 46 pixels high (styles/layout.css), its content
	   centered. The bar gives 3 pixels more, under the content, to the screens that draw it: a
	   level and the home screen; the sandbox never does. The menus open against the bottom of
	   the header (menu-bar.svelte): it is the box they are placed in. */
	header {
		position: relative;
		flex: none;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		height: var(--header-height);
		padding: 0 var(--space-12);
		background: var(--band);
	}

	.with-progress {
		height: var(--header-height-with-progress);
		padding-bottom: var(--progress-height);
	}

	/* The name, which leads one screen back, lights up under the pointer over the height of
	   the header above its bar, from its left edge, as the mock-up draws it (decided on
	   2026-12-06). Its margins take back its padding, so that the menus beside it keep their
	   place. */
	.back {
		align-self: stretch;
		display: flex;
		align-items: center;
		margin: 0 calc(-1 * var(--space-12));
		padding: 0 var(--space-12);
		color: inherit;
		text-decoration: none;
	}

	.back:hover {
		background: var(--band-hover);
	}

	.end {
		display: flex;
		align-items: center;
		gap: var(--space-4);
		margin-left: auto;
	}
</style>
