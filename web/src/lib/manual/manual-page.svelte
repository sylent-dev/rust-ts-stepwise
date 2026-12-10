<!-- The page of the manual (see Manual in specs.md; mock-up: docs/mockups/interface.html, section
     Manual), laid out as the documentation of a programming language: no header; on the left, the
     column of the sections, the name at its top and the way back at its bottom; the text of the
     section in the middle; on the right, *On this page*. The part in view is marked in both lists
     while the text scrolls. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { match, resolve } from '$app/paths';
	import { t } from '#lib/i18n.ts';
	import { levelMessage, type LevelEntry } from '#lib/levels/levels.ts';
	import Wordmark from '#lib/shell/wordmark.svelte';
	import BackButton from './back-button.svelte';
	import InlineText from './inline-text.svelte';
	import type { Section } from './manual.ts';
	import TextBlocks from './text-blocks.svelte';
	import { anchorInSection } from './section-link.ts';
	import { closesTab, openerAddress, wayBack, wayBackPath, type MatchedPage } from './way-back.ts';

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

	/** Where the way back leads. */
	const back = $derived(wayBack(opener, levels));

	/** Whether the way back closes the tab: the name at the top then leads nowhere. */
	const closes = $derived(closesTab(back));

	const backLabel = $derived.by(() => {
		switch (back.to) {
			case 'level': {
				const { number, name } = back.level;
				const title = t(levelMessage(name, 'title'));
				return t('manual-back-level', { level: t('screen-level', { number, title }) });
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
	 * Whether the part in view follows the scroll of the text: not once a part has been asked for,
	 * by a click or by the address, which stays marked until the learner scrolls themselves. The
	 * text can't bring a part near its end up to its top, which would mark the last one, and the
	 * parts that it passes on its way would each be marked for an instant.
	 */
	let following = true;

	/**
	 * Marks the part in view: the last one whose heading has gone up past the first third of the
	 * block, or the last one once the block is scrolled to its end.
	 */
	function followScroll() {
		if (!text || !following) return;
		const headings = [...text.querySelectorAll<HTMLElement>('h2[id]')];
		const atEnd = text.scrollTop + text.clientHeight >= text.scrollHeight - 2;
		const line = text.getBoundingClientRect().top + text.clientHeight / 3;
		const inView = atEnd
			? headings.at(-1)
			: (headings.filter((heading) => heading.getBoundingClientRect().top <= line).at(-1) ??
				headings[0]);
		here = inView?.id;
	}

	/** The learner moves the text themselves: the part in view follows it again. */
	function release() {
		following = true;
	}

	/** The keys held for a shortcut, which move nothing pressed alone. */
	const HELD_KEYS = ['Shift', 'Control', 'Alt', 'AltGraph', 'Meta'];

	/** A key that may move the text: any but a key held for a shortcut. */
	function releaseByKey(event: KeyboardEvent) {
		if (!HELD_KEYS.includes(event.key)) release();
	}

	/**
	 * Marks the part that the text scrolls to, for `anchor`, a part or an entry of it, as a link or
	 * the address names it: the part of its heading, or the one that an entry lies in. Without an
	 * anchor of the text, marks the part in view.
	 */
	function markPart(anchor: string) {
		const target = anchor === '' ? null : document.getElementById(anchor);
		const top = target?.closest('article > *');
		if (!text || !target || !top || !text.contains(top)) {
			release();
			followScroll();
			return;
		}
		let heading: Element | null = top;
		while (heading && heading.tagName !== 'H2') heading = heading.previousElementSibling;
		here = heading?.id ?? text.querySelector('h2[id]')?.id;
		following = false;
	}

	/**
	 * A click on a link to a place of the section shown, in either list or in the text: the text
	 * scrolls smoothly to it, at once for a learner who asked for less motion, its part marked,
	 * and the address takes its anchor, without a new entry in the history. A click that opens
	 * another tab, or a link to another page, is left to the browser and to SvelteKit.
	 */
	function followLink(event: MouseEvent) {
		if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
			return;
		}
		const link = event.target instanceof Element ? event.target.closest('a') : null;
		if (!link) return;
		const anchor = anchorInSection(link, location.href, resolve(`manual/${section.name}`));
		if (anchor === undefined) return;
		const place = document.getElementById(anchor);
		if (!place) return;
		event.preventDefault();
		markPart(anchor);
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		place.scrollIntoView({ behavior: still ? 'instant' : 'smooth' });
		void goto(resolve(`manual/${section.name}#${anchor}`), { shallow: true, replace: true });
	}

	/**
	 * Shows the place that the address names, and marks its part: in a new block of text, which
	 * Back and Forward draw at its top, and when the address alone changes its anchor, which the
	 * browser scrolls to without a word to the page. Without an anchor, marks the part in view.
	 */
	function showAddress() {
		const anchor = location.hash.slice(1);
		if (anchor !== '') document.getElementById(anchor)?.scrollIntoView();
		markPart(anchor);
	}

	// A section that changes is drawn in a new block of text (`text`).
	$effect(() => {
		if (text) showAddress();
	});

	const sectionTitle = (one: Section) =>
		t('manual-section-title', { number: one.number, title: one.text.title });
</script>

<!-- A key, a press of the mouse, of a pen or of a finger, the wheel: the learner may scroll the
     text themselves. -->
<svelte:window
	onfocus={readOpener}
	onhashchange={showAddress}
	onkeydown={releaseByKey}
	onpointerdown={release}
	onwheel={release}
/>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (the clicks of its links, which the keyboard activates as clicks) -->
<div class="manual" onclick={followLink}>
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
							aria-current={part.anchor === here ? 'location' : undefined}
							><InlineText inlines={part.title} /></a
						>
					{/each}
				{/if}
			{/each}
		</div>
		<BackButton label={backLabel} {closes} path={wayBackPath(back)} />
	</nav>

	{#key section.name}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex (a block that scrolls is reached by Tab, so that the keyboard scrolls it) -->
		<main class="text" tabindex="0" bind:this={text} onscroll={followScroll}>
			<article>
				<h1>{sectionTitle(section)}</h1>
				{#if section.text.lead.length > 0}
					<p class="lead"><InlineText inlines={section.text.lead} sentence /></p>
				{/if}
				<TextBlocks blocks={section.text.blocks} />
				{#each section.text.parts as part (part.anchor)}
					<h2 id={part.anchor}><InlineText inlines={part.title} /></h2>
					<TextBlocks blocks={part.blocks} />
					{#each part.entries as entry (entry.anchor)}
						<section class="entry" id={entry.anchor}>
							{#if entry.heading.kind === 'names'}
								<h3 class="names">
									{#each entry.heading.names as name (name)}<code>{name}</code>{/each}
									{#each entry.heading.aliases as alias (alias)}<span id={alias}></span>{/each}
								</h3>
							{:else}
								<h3 class="title"><InlineText inlines={entry.heading.title} /></h3>
							{/if}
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
				aria-current={part.anchor === here ? 'location' : undefined}
				><InlineText inlines={part.title} /></a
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

	/* An entry named by a few words, a common error of Errors: in the font of the text, in the
	   strong weight of the names of the commands, its words of code without a chip. */
	.title {
		margin: 0;
		font: var(--weight-strong) var(--size-lead) / var(--line-text) var(--font-text);
	}

	.title :global(code) {
		font-weight: var(--weight-code-strong);
	}

	/* On this page: the parts of the section, the one in view marked. Its title, in small
	   capitals, stands 4 pixels lower than the text, on the line of the title of the section, as
	   the mock-up tunes it by eye. */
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
