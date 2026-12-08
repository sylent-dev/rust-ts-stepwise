<!-- The page of the manual (see Manual in specs.md; mock-up: docs/mockups/interface.html, section
     Manual), laid out as the documentation of a programming language: no header; on the left, the
     column of the sections, the name at its top and the way back at its bottom; the text of the
     section in the middle; on the right, *On this page*. The part in view is marked in both lists
     while the text scrolls. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { match, resolve } from '$app/paths';
	import { t } from '#lib/i18n.ts';
	import { levelAt, levelMessage, type LevelEntry } from '#lib/levels/levels.ts';
	import Wordmark from '#lib/shell/wordmark.svelte';
	import BackButton from './back-button.svelte';
	import InlineText from './inline-text.svelte';
	import type { Section } from './manual.ts';
	import TextBlocks from './text-blocks.svelte';
	import { openerAddress, wayBack, type MatchedPage, type WayBack } from './way-back.ts';

	interface Props {
		/** The sections of the manual, in their order. */
		manual: readonly Section[];
		/** The section shown. */
		section: Section;
		/** The levels, which name the level that the way back leads to. */
		levels: readonly LevelEntry[];
	}

	let { manual, section, levels }: Props = $props();

	/** The page of the tab that opened the manual, as it was last read. */
	let opener = $state.raw<MatchedPage | undefined>();

	/**
	 * Reads again the page of the tab that opened the manual: as the page opens, then each time
	 * the manual comes back into view, since the learner may have gone on to another level there.
	 */
	function readOpener() {
		const address = openerAddress();
		if (address === undefined) opener = undefined;
		else void match(address).then((page) => (opener = page));
	}
	readOpener();

	/** Where the way back leads: the home screen for a level that the address can't name. */
	const back: WayBack = $derived.by(() => {
		const way = wayBack(opener);
		return way.to === 'level' && !levelAt(levels, way.number) ? { to: 'home', closes: true } : way;
	});

	/** Whether the way back closes the tab: the name at the top then leads nowhere. */
	const closes = $derived(back.to !== 'home' || back.closes);

	const backLabel = $derived.by(() => {
		switch (back.to) {
			case 'level': {
				const level = levelAt(levels, back.number);
				const title = level ? t(levelMessage(level.name, 'title')) : '';
				return t('manual-back-level', { level: t('screen-level', { number: back.number, title }) });
			}
			case 'sandbox':
				return t('manual-back-sandbox');
			case 'home':
				return t('manual-back-home');
		}
	});

	/** The block of the text, which scrolls. */
	let text = $state<HTMLElement>();

	/** The anchor of the part in view. */
	let here = $state<string>();

	/**
	 * Marks the part in view: the last one whose heading has gone up past the first third of the
	 * block, or the last one once the block is scrolled to its end.
	 */
	function followScroll() {
		if (!text) return;
		const headings = [...text.querySelectorAll<HTMLElement>('h2[id]')];
		const atEnd = text.scrollTop + text.clientHeight >= text.scrollHeight - 2;
		const line = text.getBoundingClientRect().top + text.clientHeight / 3;
		const inView = atEnd
			? headings.at(-1)
			: (headings.filter((heading) => heading.getBoundingClientRect().top <= line).at(-1) ??
				headings[0]);
		here = inView?.id;
	}

	/**
	 * A click on a part of the section, in either list: the text scrolls smoothly to it, at once
	 * for a learner who asked for less motion, and the address takes its anchor, without a new
	 * entry in the history. A click that opens another tab is left to the browser.
	 */
	function scrollToPart(event: MouseEvent, anchor: string) {
		if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
			return;
		}
		const part = document.getElementById(anchor);
		if (!part) return;
		event.preventDefault();
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		part.scrollIntoView({ behavior: still ? 'instant' : 'smooth' });
		void goto(resolve(`manual/${section.name}#${anchor}`), { shallow: true, replace: true });
	}

	// A section that changes is drawn in a new block of text (`text`), at its top or at the anchor
	// of its address: the part in view is read again once it is drawn.
	$effect(followScroll);

	const sectionTitle = (one: Section) =>
		t('manual-section-title', { number: one.number, title: one.text.title });
</script>

<svelte:window onfocus={readOpener} />

<div class="manual">
	<nav class="side" aria-label={t('manual-sections')}>
		{#if closes}
			<div class="name"><Wordmark /></div>
		{:else}
			<a class="name" href={resolve('levels')} title={t('screen-home')}><Wordmark /></a>
		{/if}
		<div class="sections">
			{#each manual as one (one.name)}
				{@const open = one.name === section.name}
				<a
					class="section"
					class:is-open={open}
					href={resolve(`manual/${one.name}`)}
					aria-current={open ? 'page' : undefined}>{sectionTitle(one)}</a
				>
				{#if open}
					{#each one.text.parts as part (part.anchor)}
						<a
							class="part"
							class:is-here={part.anchor === here}
							href="#{part.anchor}"
							onclick={(event) => scrollToPart(event, part.anchor)}
							><InlineText inlines={part.title} /></a
						>
					{/each}
				{/if}
			{/each}
		</div>
		<BackButton label={backLabel} {closes} />
	</nav>

	{#key section.name}
		<main class="text" bind:this={text} onscroll={followScroll}>
			<article>
				<h1>{sectionTitle(section)}</h1>
				{#if section.text.lead.length > 0}
					<p class="lead"><InlineText inlines={section.text.lead} /></p>
				{/if}
				<TextBlocks blocks={section.text.blocks} />
				{#each section.text.parts as part (part.anchor)}
					<h2 id={part.anchor}><InlineText inlines={part.title} /></h2>
					<TextBlocks blocks={part.blocks} />
					{#each part.entries as entry (entry.anchor)}
						<section class="entry" id={entry.anchor}>
							<h3 class="names">
								{#each entry.names as name (name)}<code>{name}</code>{/each}
								{#each entry.aliases as alias (alias)}<span id={alias}></span>{/each}
							</h3>
							<div class="about"><TextBlocks blocks={entry.blocks} /></div>
						</section>
					{/each}
				{/each}
			</article>
		</main>
	{/key}

	<nav class="on-this-page" aria-label={t('manual-on-this-page')}>
		<h2>{t('manual-on-this-page')}</h2>
		{#each section.text.parts as part (part.anchor)}
			<a
				class:is-here={part.anchor === here}
				href="#{part.anchor}"
				onclick={(event) => scrollToPart(event, part.anchor)}><InlineText inlines={part.title} /></a
			>
		{/each}
	</nav>
</div>

<style>
	/* The column of the sections, the text, and On this page; on a large screen, the room left on
	   the right, where the robot comes at step 22d. */
	.manual {
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-columns: 250px minmax(0, 1fr) 200px;
		background: var(--surface);
	}

	@media (min-width: 1600px) {
		.manual {
			grid-template-columns: 270px minmax(0, 840px) 230px 1fr;
		}
	}

	.side {
		display: flex;
		flex-direction: column;
		min-height: 0;
		background: var(--band);
	}

	/* The name, as high as a header with the bar of its progress, at the same place. Opened from
	   the home screen, it leads back to it. */
	.name {
		flex: none;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		height: var(--header-height-with-progress);
		margin-bottom: var(--space-8);
		padding: 0 var(--space-12) var(--progress-height);
		color: inherit;
		text-decoration: none;
	}

	a.name:hover {
		background: var(--band-hover);
	}

	/* The sections, the open one with its parts under it. */
	.sections {
		flex: 1;
		min-height: 0;
		overflow: hidden auto;
		padding-bottom: var(--space-16);
	}

	.section,
	.part {
		display: block;
		padding: var(--space-4) var(--space-16);
		text-decoration: none;
	}

	.section {
		color: var(--text);
	}

	.section:not(.is-open):hover,
	.part:hover {
		background: var(--band-hover);
	}

	.section.is-open {
		background: var(--chosen-soft);
		font-weight: var(--weight-strong);
	}

	.part {
		margin-left: var(--space-16);
		border-left: 2px solid var(--band-hover);
		color: var(--weak);
	}

	.part.is-here {
		border-left-color: var(--accent);
		color: var(--text);
		font-weight: var(--weight-control);
	}

	/* The text, in a column narrow enough to read, up to the top of the window. */
	.text {
		overflow: hidden auto;
	}

	article {
		box-sizing: border-box;
		max-width: 840px;
		padding: var(--space-40);
		font-size: var(--size-lead);
		line-height: var(--line-reading);
	}

	h1 {
		margin: 0 0 var(--space-8);
		font: var(--weight-strong) var(--size-display) / var(--line-title) var(--font-text);
	}

	.lead {
		margin: 0 0 var(--space-12);
		color: var(--weak);
	}

	article h2 {
		margin: var(--space-40) 0 var(--space-6);
		font: var(--weight-strong) var(--size-title) / var(--line-title) var(--font-text);
	}

	/* A part or an entry reached by its anchor stands a little under the top of the block. */
	article [id] {
		scroll-margin-top: var(--space-16);
	}

	/* An entry: its names in the margin, what it says beside them, a thin line between two. */
	.entry {
		display: grid;
		grid-template-columns: 190px minmax(0, 1fr);
		gap: 0 var(--space-16);
		margin-top: var(--space-24);
		padding-top: var(--space-16);
		border-top: 1px solid var(--hover);
	}

	.names {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin: 0;
	}

	.names code {
		font: var(--weight-code-strong) var(--size-code) / var(--line-text) var(--font-code);
		font-variant-ligatures: none;
	}

	/* On this page: the parts of the section, the one in view marked. */
	.on-this-page {
		padding: calc(var(--space-40) + 4px) var(--space-16) 0;
	}

	.on-this-page h2 {
		margin: 0 0 var(--space-8);
		color: var(--weak);
		font: var(--weight-strong) var(--size-label) var(--font-text);
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
	}

	.on-this-page a {
		display: block;
		padding: var(--space-4) 0 var(--space-4) var(--space-12);
		border-left: 2px solid var(--hover);
		color: var(--weak);
		text-decoration: none;
	}

	.on-this-page a:hover {
		color: var(--text);
	}

	.on-this-page a.is-here {
		border-left-color: var(--accent);
		color: var(--text);
		font-weight: var(--weight-control);
	}
</style>
