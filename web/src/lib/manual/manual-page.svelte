<!-- The page of the manual (see Manual in specs.md; mock-up: docs/mockups/interface.html, section
     Manual), laid out as the documentation of a programming language: no header; on the left, the
     column of the sections, the name at its top, the search under it and the way back at its
     bottom, the parts of the open section under it, the one in view marked while the text scrolls,
     or the results of the search while letters are typed; the text of the section
     on the right, up to the right edge of the window, where its scroll bar stands; on a large
     screen, the robot in the room left on the right of the text. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { match, resolve } from '$app/paths';
	import { t } from '#lib/i18n.ts';
	import JournalMark from '#lib/journal/journal-mark.svelte';
	import { levelMessage, type LevelEntry } from '#lib/levels/levels.ts';
	import Wordmark from '#lib/shell/wordmark.svelte';
	import BackButton from './back-button.svelte';
	import InlineText from './inline-text.svelte';
	import ManualRobot from './manual-robot.svelte';
	import { ManualSearch } from './manual-search.svelte.ts';
	import ManualText from './manual-text.svelte';
	import { type Section, sectionTitle } from './manual.ts';
	import { manualPath } from './manual-link.ts';
	import { partInView } from './part-in-view.ts';
	import SearchField from './search-field.svelte';
	import SearchList from './search-list.svelte';
	import { anchorInSection } from './section-link.ts';
	import { wholeSection } from './shown-text.ts';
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

	const id = $props.id();
	const search = new ManualSearch(() => manual, id);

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

	/** The height of all the text, which changes as the fonts arrive and with the window. */
	let textHeight = $state(0);

	/** The list of the sections, which scrolls in a window too low to hold it whole. */
	let sections = $state<HTMLElement>();

	/** The height of the list of the sections, which the browser follows as the window changes. */
	let sectionsHeight = $state(0);

	/** The anchor of the part in view. */
	let here = $state<string>();

	/**
	 * Whether the part in view follows the scroll of the text: not once a part has been asked for,
	 * by a click or by the address, which stays marked until the learner scrolls themselves. The
	 * text can't bring a part near its end up to its top, which would mark the last one, and the
	 * parts that it passes on its way would each be marked for an instant.
	 *
	 * It also says who keeps the place of the text when its height changes: the browser once the
	 * learner scrolls (`overflow-anchor`), the page (`keepPlace`) while a part is asked for, since
	 * Safari, which has kept a place, may drop the next smooth scroll.
	 */
	let following = $state(true);

	/** Marks the part in view, the first one while the text is before it. */
	function followScroll() {
		if (!text || !following) return;
		here = partInView(text) ?? section.text.parts[0]?.anchor;
	}

	/** The learner moves the text themselves: the part in view follows it again. */
	function release() {
		following = true;
	}

	/** The keys held for a shortcut, which move nothing pressed alone. */
	const HELD_KEYS = ['Shift', 'Control', 'Alt', 'AltGraph', 'Meta'];

	/**
	 * A key that may move the text: any but a key held for a shortcut, one that something took
	 * before the window (the arrows, Enter and Escape of the search), or one typed in a field.
	 */
	function releaseByKey(event: KeyboardEvent) {
		if (event.defaultPrevented || event.target instanceof HTMLInputElement) return;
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
	 * A click on a link to a place of the section shown, or to its top, in the column of the
	 * sections, among the results of the search or in the text: the text scrolls smoothly to it,
	 * at once for a learner who asked for less motion, its part marked, and the address takes its
	 * anchor, without a new entry in the history. A click that opens another tab, or a link to
	 * another page, is left to the browser and to SvelteKit.
	 */
	function followLink(event: MouseEvent) {
		if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
			return;
		}
		const link = event.target instanceof Element ? event.target.closest('a') : null;
		if (!link) return;
		const anchor = anchorInSection(
			link,
			location.href,
			resolve(manualPath({ section: section.name }))
		);
		if (anchor === undefined) return;
		const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
		if (anchor === '') {
			// The top of the section: its first part, asked for as any other, marked at once.
			event.preventDefault();
			here = text?.querySelector('h2[id]')?.id;
			following = false;
			text?.scrollTo({ top: 0, behavior });
			void goto(resolve(manualPath({ section: section.name })), { shallow: true, replace: true });
			return;
		}
		const place = document.getElementById(anchor);
		if (!place) return;
		event.preventDefault();
		markPart(anchor);
		place.scrollIntoView({ behavior });
		void goto(resolve(manualPath({ section: section.name, anchor })), {
			shallow: true,
			replace: true
		});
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

	// A section that changes is drawn in a new block of text (`text`), alone to run this again.
	$effect(() => {
		if (text) untrack(showAddress);
	});

	/** Brings the place asked for back to the top of the text, until the learner scrolls. */
	function keepPlace() {
		const anchor = location.hash.slice(1);
		if (!following && anchor !== '') document.getElementById(anchor)?.scrollIntoView();
	}

	// The fonts that arrive once the page is open, or a window that changes, move the place.
	$effect(() => {
		// Reading the height is what runs this again: it is not a mere guard.
		if (textHeight > 0) untrack(keepPlace);
	});

	/** The part marked, in its section: two sections may have parts of the same name. */
	const markedPart = $derived(here === undefined ? undefined : `${section.name}#${here}`);

	// In a window too low to hold it whole, the list of the sections scrolls to keep the part
	// marked in sight, at once: as the text scrolls, in another section, and as the window grows
	// lower, which a zoom does too. It moves no more than that, by whole pixels, as a scroll goes,
	// so that no part of a pixel stays out of sight.
	$effect(() => {
		// Reading the part marked and the height of the list is what runs this again: neither is
		// a mere guard.
		if (markedPart === undefined || !sections || sectionsHeight === 0) return;
		const marked = sections.querySelector('.is-here');
		if (!marked) return;
		const box = sections.getBoundingClientRect();
		const link = marked.getBoundingClientRect();
		if (link.top < box.top) sections.scrollTop -= Math.ceil(box.top - link.top);
		else if (link.bottom > box.bottom) sections.scrollTop += Math.ceil(link.bottom - box.bottom);
	});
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
		<div class="top">
			{#if closes}
				<div class="name"><Wordmark /></div>
			{:else}
				<a class="name" href={resolve('levels')} title={t('screen-home')}><Wordmark /></a>
			{/if}
			<div class="journal"><JournalMark /></div>
		</div>
		<!-- The search, and under it the sections, or its results while letters are typed. -->
		<SearchField {search} placeholder={t('manual-search-placeholder')} />
		<SearchList {search} />
		{#if !search.searching}
			<!-- Never a stop of Tab, which Firefox makes of a block that scrolls: its links are
			     reached by the keyboard, and scroll it. -->
			<div class="sections" tabindex="-1" bind:this={sections} bind:clientHeight={sectionsHeight}>
				{#each manual as one (one.name)}
					{@const open = one.name === section.name}
					<!-- Each in the language of its section, as its text. -->
					<a
						class="section"
						class:is-open={open}
						href={resolve(manualPath({ section: one.name }))}
						lang={one.language}
						aria-current={open ? 'page' : undefined}>{sectionTitle(one)}</a
					>
					{#if open}
						<!-- A list, so that a screen reader says how many parts the open section has. -->
						<ul class="parts" lang={one.language}>
							{#each one.text.parts as part (part.anchor)}
								<li>
									<a
										class="part"
										class:is-here={part.anchor === here}
										href="#{part.anchor}"
										aria-current={part.anchor === here ? 'location' : undefined}
										><InlineText inlines={part.title} /></a
									>
								</li>
							{/each}
						</ul>
					{/if}
				{/each}
			</div>
		{/if}
		<BackButton label={backLabel} {closes} path={wayBackPath(back)} />
	</nav>

	{#key section.name}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex (a block that scrolls is reached by Tab, so that the keyboard scrolls it) -->
		<main
			class="text"
			tabindex="0"
			style:overflow-anchor={following ? undefined : 'none'}
			bind:this={text}
			onscroll={followScroll}
		>
			<div bind:clientHeight={textHeight}>
				<ManualText {section} shown={wholeSection(section.text)} />
			</div>
		</main>
	{/key}
	<!-- Outside the block of the text, which each section draws again: one sentence per visit. -->
	<div class="robot"><ManualRobot /></div>
</div>

<style>
	/* The column of the sections, then the text up to the right edge of the window, where its
	   scroll bar stands; the column narrow enough to read, 840 pixels at most (manual-text.svelte),
	   and the room left on its right, where the robot stands over the text. */
	.manual {
		--text-width: 840px;

		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-columns: 250px minmax(0, 1fr);
		background: var(--surface);
	}

	@media (min-width: 1600px) {
		.manual {
			grid-template-columns: 270px minmax(0, 1fr);
		}
	}

	.side {
		display: flex;
		flex-direction: column;
		min-height: 0;
		background: var(--band);
	}

	/* The row of the name, with the mark of the session journal at its right end while it runs, as in
	   a header. */
	.top {
		position: relative;
		flex: none;
	}

	.journal {
		position: absolute;
		top: var(--space-8);
		right: var(--space-12);
	}

	/* The name, as high as a header with the bar of its progress, at the same place. Opened from
	   the home screen, it leads back to it. */
	.name {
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

	/* The parts, their line 12 pixels from the band of their section and 8 from the section under
	   them, so that the list breathes (chosen by the owner on 2026-12-10, on the mock-up). */
	.parts {
		margin: var(--space-12) 0 var(--space-8);
		padding: 0;
		list-style: none;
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

	/* The block of the text, which scrolls, up to the top and the right edge of the window, where its
	   scroll bar stands; the text in it is the column narrow enough to read. */
	.text {
		grid-area: 1 / 2;
		overflow: hidden auto;
	}

	/* The room on the right of the column of text, over the block of the text, which the wheel
	   still scrolls through it: only from the large screen on, where the column of the sections
	   keeps its width, so that the robot never shows where that column is narrower. Hidden, it
	   keeps the sentence of the visit. */
	.robot {
		display: none;
		grid-area: 1 / 2;
		justify-self: end;
		width: calc(100% - var(--text-width));
		min-height: 0;
		pointer-events: none;
	}

	@media (min-width: 1600px) {
		.robot {
			display: block;
		}
	}
</style>
