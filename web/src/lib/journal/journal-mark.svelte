<!-- The mark of the session journal (see Session journal in specs.md): while it runs, a gray dot and
     a word on every screen, which lead to its page; nothing while it is off. There without calling
     for a look, and understood without its tip (the owner, 2026-12-30, over the icon of a notebook
     and over a dot alone). It places nothing: the screen that shows it does, around it. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { t } from '#lib/i18n.ts';
	import { currentJournal } from './current-journal.svelte.ts';

	/** Whether the page of the journal is the one shown: its mark stays lit there. */
	const here = $derived(page.route.id === '/journal');
</script>

{#if currentJournal()}
	<!-- Its tip starts a sentence that holds its word: a screen reader hears the tip alone. -->
	<a
		class="band-item mark"
		href={resolve('journal')}
		title={t('journal-mark-tip')}
		aria-label={t('journal-mark-tip')}
		aria-current={here ? 'page' : undefined}
	>
		<span class="dot"></span>
		{t('journal-mark')}
	</a>
{/if}

<style>
	/* An item of a band (styles/band.css), quieter: narrower, smaller and in gray until the pointer
	   is over it. */
	.mark {
		gap: var(--space-6);
		padding: 0 var(--space-8);
		color: var(--weak);
		font-size: var(--size-small);
	}

	.mark:hover,
	.mark[aria-current] {
		background: var(--band-hover);
		color: var(--text);
	}

	/* A dot of the size of the one of the page, drawn by eye on the mock-up. */
	.dot {
		flex: none;
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: currentColor;
	}
</style>
