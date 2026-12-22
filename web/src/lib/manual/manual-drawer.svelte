<!-- The drawer of the manual on the level screen (see Manual in specs.md; mock-up: section Manual of
     docs/mockups/interface.html), over the map and the panels, the code still in view: on its band,
     the name of the manual and ×, then the search; under them, the entry asked for and what follows
     it in its section, the place in the manual at the top of its text, which scrolls with it, what
     comes before being left to the page (shown-text.ts). A link of its text, or a result of its
     search, shows its place in the drawer, never in the tab of the level. The search shows its
     results in place of the text, and empties itself once one opens. Escape closes the drawer,
     wherever the keyboard is on the screen, one thing at a time: the search, the command menu or
     the places of a statement inserted in the code first; a key held down closes nothing more than
     its first press did. It shows its band at once, the first time too, while the manual is still
     being read: Escape closes it then as well. Its text is a container named `manual-text`, as the
     one of the page, so that its entries and their examples take the layout of a narrow text. -->
<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { t, type Language } from '#lib/i18n.ts';
	import { screenInReach } from '#lib/shell/current-screen.svelte.ts';
	import IconButton from '#lib/shell/icon-button.svelte';
	import type { DrawerView } from './drawer-view.ts';
	import InlineText from './inline-text.svelte';
	import { type Section, sectionTitle } from './manual.ts';
	import { type ManualPlace, placeOfAddress } from './manual-link.ts';
	import ManualSearch from './manual-search.svelte';
	import type { Inline } from './manual-section.ts';
	import ManualText from './manual-text.svelte';
	import PlacePath from './place-path.svelte';
	import { shownFrom } from './shown-text.ts';

	interface Props {
		/** The sections of the manual, in their order; nothing while they are being read. */
		manual: readonly Section[] | undefined;
		/** The place shown, and what takes the keyboard as it shows: a new one each time. */
		view: DrawerView;
		/**
		 * A link of the drawer, or a result of its search, leads to `place`, whose text takes the
		 * keyboard: the learner acts in the drawer.
		 */
		onfollow: (place: ManualPlace) => void;
		/** × or Escape closes the drawer. */
		onclose: () => void;
		/**
		 * Whether the Escape about to be heard belongs to something else of the screen, which it
		 * closes first: the command menu, or the places of a statement inserted, in the code. Read
		 * before the code hears the key, which goes on to the window after it.
		 */
		escapeTaken: () => boolean;
	}

	let { manual, view, onfollow, onclose, escapeTaken }: Props = $props();

	/** The section of the place shown; the first one for a place that names none. */
	const section = $derived(
		manual && (manual.find((one) => one.name === view.place.section) ?? manual[0])
	);

	/** What the text shows of it, from the place shown. */
	const shown = $derived(section && shownFrom(section.text, view.place.anchor));

	/**
	 * A step of the place in the manual: its name, as a text of the manual writes it, and the
	 * language of its section, which writes it; the manual itself has none, a word of the interface.
	 */
	interface PlaceStep {
		readonly name: readonly Inline[];
		readonly language?: Language;
	}

	/** A name of plain words, as a text of the manual writes it. */
	function plain(text: string): readonly Inline[] {
		return [{ kind: 'text', text }];
	}

	/**
	 * The place in the manual, at the top of the text: the manual, the section, then the part that
	 * the text starts in, for a text that starts at an entry; a text that starts at its part names
	 * it in its first heading, right under the place.
	 */
	const steps = $derived.by((): readonly PlaceStep[] => {
		if (!section || !shown) return [];
		const { language } = section;
		const start: PlaceStep[] = [
			{ name: plain(t('manual-search-place-manual')) },
			{ name: plain(sectionTitle(section)), language }
		];
		return shown.start.kind === 'entry'
			? [...start, { name: shown.start.part.title, language }]
			: start;
	});

	/** The letters typed in the search. */
	let query = $state('');

	let root = $state<HTMLElement>();

	/** The block of the text, which scrolls; drawn again for each place shown, from its top. */
	let text = $state<HTMLElement>();

	const titleId = $props.id();
	const placeId = `${titleId}-place`;

	// A place shown takes the keyboard as it says, once its text is drawn, the manual read: F1 on
	// a word gives it to the text, the search emptied so that the text shows; F1 on no word, to
	// the search; Ctrl+click on a word leaves it in the code, the search emptied too.
	$effect(() => {
		const current = view;
		if (manual === undefined) return;
		untrack(() => {
			if (current.keys !== 'search') query = '';
			if (current.keys === 'code') return;
			void tick().then(() => {
				if (view !== current) return;
				if (current.keys === 'text') text?.focus();
				// The field of the search, which no other field of the drawer is.
				else root?.querySelector('input')?.focus();
			});
		});
	});

	/**
	 * A click on a link to a place of the manual, in the text or among the results of the search:
	 * the drawer shows it, rather than SvelteKit in the tab of the level. A click that opens
	 * another tab is left to the browser.
	 */
	function followLink(event: MouseEvent) {
		if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
			return;
		}
		const link = event.target instanceof Element ? event.target.closest('a') : null;
		if (!link) return;
		const place = placeOfAddress(link.href, new URL(resolve('manual'), location.href).href);
		if (!place) return;
		event.preventDefault();
		query = '';
		onfollow(place);
	}

	/** The Escape that something else of the screen takes, noted before it hears it. */
	let taken: KeyboardEvent | undefined;

	function onkeydowncapture(event: KeyboardEvent) {
		taken = event.key === 'Escape' && escapeTaken() ? event : undefined;
	}

	/**
	 * Escape closes the drawer, wherever the keyboard is on the screen, but for an Escape that
	 * something took before (the search, which empties itself), that closes something else of the
	 * screen first (`escapeTaken`), that the keyboard repeats as the key stays down (the first
	 * press closed the menu), or that ends a key that writes an accent in two presses. In
	 * the code, it goes on to the code after it, where it is the Escape that lets Tab leave the
	 * code, as the bubble of the goal leaves it. Nothing is heard under a panel, nor under a
	 * message in place of the screen, where the drawer waits.
	 */
	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || event === taken || event.defaultPrevented) return;
		if (event.repeat || event.isComposing) return;
		if (screenInReach()) onclose();
	}
</script>

<svelte:window {onkeydowncapture} {onkeydown} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (the clicks of its links, which the keyboard activates as clicks) -->
<aside class="drawer" aria-labelledby={titleId} bind:this={root} onclick={followLink}>
	<div class="head">
		<span class="name" id={titleId}>{t('screen-manual')}</span>
		<IconButton icon="close" zone="drawer" label={t('manual-drawer-close')} onclick={onclose} />
	</div>
	{#if manual}
		<ManualSearch {manual} bind:query>
			{#if section && shown}
				{#key view}
					<!-- A region named by its place, which a screen reader says as F1 gives it the keyboard. -->
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (a block that scrolls is reached by Tab, so that the keyboard scrolls it) -->
					<div class="text" role="region" aria-labelledby={placeId} tabindex="0" bind:this={text}>
						<!-- The place in the manual: Manual › 2. Commands › Move. -->
						<p class="place" id={placeId}>
							<PlacePath {steps}>
								{#snippet step({ name, language }: PlaceStep)}
									<span lang={language}><InlineText inlines={name} /></span>
								{/snippet}
							</PlacePath>
						</p>
						<ManualText {section} {shown} />
					</div>
				{/key}
			{/if}
		</ManualSearch>
	{/if}
</aside>

<style>
	/* The column of the drawer: its band, the search, then the text or the results, which scroll. */
	.drawer {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
		background: var(--band);
		color: var(--text);
	}

	/* The name of the manual and ×, 44 pixels high, as in the mock-up; the search under them. */
	.head {
		flex: none;
		display: flex;
		align-items: center;
		height: 44px;
		margin-bottom: var(--space-12);
		padding: 0 var(--space-12) 0 var(--space-16);
	}

	.name {
		flex: 1;
		margin: 0;
		font: var(--weight-strong) var(--size-lead) var(--font-text);
	}

	/* The text, on the surface of a page, up to the bottom of the drawer, where it scrolls: the
	   place at its top, then the text, 24 pixels on its sides, as a narrow text. */
	.text {
		--text-padding: var(--space-12) var(--space-24) var(--space-40);

		flex: 1;
		min-height: 0;
		container: manual-text / inline-size;
		overflow: hidden auto;
		background: var(--surface);
	}

	.place {
		margin: 0;
		padding: var(--space-16) var(--space-24) 0;
		color: var(--weak);
		font-size: var(--size-small);
	}

	/* A part named by its word of code, in the font of the code. */
	.place :global(code) {
		font: var(--weight-code) var(--size-code-small) var(--font-code);
	}
</style>
