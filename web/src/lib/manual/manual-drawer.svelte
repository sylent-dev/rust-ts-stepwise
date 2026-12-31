<!-- The drawer of the manual on the level screen (see Manual in specs.md; mock-up: section Manual of
     docs/mockups/interface.html), over the map and the panels, the code still in view: on its band,
     the search, which says what the drawer is, and ×; under them, the entry asked for and what
     follows it in its section, under a link to the whole of it, then a link to the next section. On
     its left, the list of the sections (manual-index.svelte): whole as long as nothing is read and
     each time the search takes the keyboard, folded into its pictures beside the text and beside
     the results of the search. The text stays where the learner left it under the list and the
     results, out of reach. A link of the text, of the list or of the search shows its place in the
     drawer, never in the tab of the level. Escape closes the drawer, wherever the keyboard is on
     the screen, one thing at a time: the letters typed, the list unfolded over a text, the command
     menu or the places of a statement inserted in the code first; a key held down closes nothing
     more than its first press did. It shows its band at once, the first time too, while the manual
     is still being read: Escape closes it then as well. Its entries and their examples take the
     layout of a narrow text (manual-text.svelte). -->
<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { LANGUAGE, t } from '#lib/i18n.ts';
	import Icon from '#lib/icon.svelte';
	import { screenInReach } from '#lib/shell/current-screen.svelte.ts';
	import IconButton from '#lib/shell/icon-button.svelte';
	import type { DrawerView, KeyboardStop } from './drawer-view.ts';
	import { ExampleRun } from './example-run.svelte.ts';
	import InlineText from './inline-text.svelte';
	import { type Section, sectionTitle } from './manual.ts';
	import ManualIndex from './manual-index.svelte';
	import { type ManualPlace, manualPath, placeOfAddress } from './manual-link.ts';
	import { ManualSearch } from './manual-search.svelte.ts';
	import type { Part } from './manual-section.ts';
	import ManualText from './manual-text.svelte';
	import { partInView } from './part-in-view.ts';
	import PlacePath from './place-path.svelte';
	import SearchField from './search-field.svelte';
	import SearchList from './search-list.svelte';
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

	const id = $props.id();
	const placeId = `${id}-place`;

	/** The section of the place shown; none as long as nothing has been read. */
	const section = $derived.by(() => {
		const { place } = view;
		return place && (manual?.find((one) => one.name === place.section) ?? manual?.[0]);
	});

	/** What the text shows of it, from the place shown. */
	const shown = $derived(section && shownFrom(section.text, view.place?.anchor));

	/** The section after it, which the end of its text leads to. */
	const next = $derived(section && manual?.find(({ number }) => number === section.number + 1));

	const search = new ManualSearch(() => manual ?? [], id);

	/**
	 * The list of the sections: folded beside the text, or asked for, as the drawer opens on it or
	 * unfolded over the text, which an Escape then brings back.
	 */
	let list = $state<'folded' | 'opened' | 'over-text'>('folded');

	/** Whether it shows whole: asked for, no result standing beside it. */
	const whole = $derived(list !== 'folded' && !search.searching);

	/** Whether the text is in sight, and in reach: neither the list nor results stand over it. */
	const reading = $derived(list === 'folded' && !search.searching);

	/** The part that the learner has scrolled the text to, since its place shows. */
	let scrolledTo = $state<string>();

	/** What is being read, marked in the list: the part that the text starts in, then the one in view. */
	const here = $derived.by(() => {
		if (!section || !shown) return undefined;
		const first = shown.start.kind === 'section' ? shown.after[0] : shown.start.part;
		return { section: section.name, part: scrolledTo ?? first?.anchor };
	});

	let root = $state<HTMLElement>();

	/** The block of the text, which scrolls; drawn again for each place shown, from its top. */
	let text = $state<HTMLElement>();

	let field = $state<KeyboardStop>();
	let index = $state<KeyboardStop>();

	// A place shown takes the keyboard as it says, once its text is drawn, the manual read: F1 on
	// a word gives it to the text, the search emptied so that the text shows; F1 on no word, to
	// the search, over the whole list; Ctrl+click on a word leaves it in the code, the search
	// emptied too.
	$effect(() => {
		const current = view;
		if (manual === undefined) return;
		untrack(() => {
			list = current.keys === 'search' ? 'opened' : 'folded';
			scrolledTo = undefined;
			if (current.keys !== 'search') search.clear();
			if (current.keys === 'code') return;
			void tick().then(() => {
				if (view !== current) return;
				if (current.keys === 'text') text?.focus();
				else field?.focus();
			});
		});
	});

	// An example that plays stops once its text goes out of sight, so that nothing sounds unseen.
	$effect(() => {
		if (reading) return;
		untrack(() => {
			ExampleRun.stopPlaying();
		});
	});

	/** The search takes the keyboard: the whole list again, over the text being read. */
	function unfold() {
		if (list === 'folded') list = 'over-text';
	}

	/** Back to the text, where the learner left it, the keyboard in it. */
	function readOn() {
		list = 'folded';
		search.clear();
		void tick().then(() => text?.focus());
	}

	/**
	 * A click on a link to a place of the manual, in the text, in the list or among the results of
	 * the search: the drawer shows it, rather than SvelteKit in the tab of the level; the section
	 * being read, in the whole list, is where the learner left it. A click that opens another tab
	 * is left to the browser.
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
		if (whole && place.anchor === undefined && place.section === section?.name) readOn();
		else onfollow(place);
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
	 * press closed the menu), or that ends a key that writes an accent in two presses. The
	 * keyboard in the drawer, the letters typed go first, wherever it is there, then the whole
	 * list unfolded over a text gives way to that text. In the code, it goes on to the code after
	 * it, where it is the Escape that lets Tab leave the code, as the bubble of the goal leaves
	 * it. Nothing is heard under a panel, nor under a message in place of the screen, where the
	 * drawer waits.
	 */
	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || event === taken || event.defaultPrevented) return;
		if (event.repeat || event.isComposing) return;
		if (!screenInReach()) return;
		const inDrawer = root?.contains(document.activeElement) ?? false;
		if (inDrawer && search.query !== '') {
			search.clear();
			field?.focus();
		} else if (inDrawer && list === 'over-text') readOn();
		else onclose();
	}
</script>

<svelte:window {onkeydowncapture} {onkeydown} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (the clicks of its links, which the keyboard activates as clicks) -->
<aside class="drawer" aria-label={t('screen-manual')} bind:this={root} onclick={followLink}>
	<div class="head">
		<div class="search">
			{#if manual}
				<SearchField
					{search}
					placeholder={t('manual-search')}
					onfocus={unfold}
					ondown={() => index?.focus()}
					bind:this={field}
				/>
			{/if}
		</div>
		<IconButton icon="close" zone="drawer" label={t('manual-drawer-close')} onclick={onclose} />
	</div>
	{#if manual}
		<div class="body">
			<ManualIndex {manual} {whole} {here} onup={() => field?.focus()} bind:this={index} />
			<!-- Always there, empty as long as nothing is typed: its status, held from the start, says
			     the first number of results too. -->
			<div class="beside found"><SearchList {search} /></div>
			{#if section && shown}
				{#key view}
					<!-- A region named by its place, which a screen reader says as F1 gives it the keyboard. -->
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (a block that scrolls is reached by Tab, so that the keyboard scrolls it) -->
					<div
						class="beside text"
						class:unseen={!reading}
						class:covered={whole}
						inert={!reading}
						role="region"
						aria-labelledby={placeId}
						tabindex="0"
						bind:this={text}
						onscroll={() => {
							if (text) scrolledTo = partInView(text);
						}}
					>
						<ManualText {section} {shown}>
							{#snippet above()}
								<!-- Where the text starts, its section a link to the whole of it: 2. Commands › Move.
								     Hidden over a whole section, whose title says it, but for the name of the region. -->
								<p class="place" id={placeId} hidden={shown.start.kind === 'section'}>
									<PlacePath
										steps={shown.start.kind === 'entry' ? [section, shown.start.part] : [section]}
									>
										{#snippet step(one: Section | Part)}
											{#if 'text' in one}
												<a href={resolve(manualPath({ section: one.name }))} lang={section.language}
													>{sectionTitle(one)}</a
												>
											{:else}
												<span lang={section.language}><InlineText inlines={one.title} /></span>
											{/if}
										{/snippet}
									</PlacePath>
								</p>
							{/snippet}
							{#snippet end()}
								{#if next}
									<a
										class="next"
										href={resolve(manualPath({ section: next.name }))}
										lang={LANGUAGE}
									>
										<span>
											<small>{t('manual-next-section')}</small>
											<span class="title" lang={next.language}>{sectionTitle(next)}</span>
										</span>
										<Icon name="chevron" size={16} />
									</a>
								{/if}
							{/snippet}
						</ManualText>
					</div>
				{/key}
			{/if}
		</div>
	{/if}
</aside>

<style>
	/* The band of the search, then the list of the sections beside the text or the results, which
	   scroll; all on the darkest gray, which tells the drawer from the editor, the codes on the gray
	   of the editor. The column of the pictures goes up to the top, behind the search, a little
	   grayer (the owner, 2026-12-31, on the mock-up: its width and its gray). */
	.drawer {
		--rail: 58px;

		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
		background: linear-gradient(
			to right,
			var(--manual-column) var(--rail),
			var(--band) var(--rail)
		);
		color: var(--text);
	}

	/* The magnifier, 34 pixels wide, in the middle of the column of the pictures. */
	.head {
		flex: none;
		display: flex;
		align-items: center;
		gap: var(--space-8);
		box-sizing: border-box;
		height: 58px;
		padding: 0 var(--space-12) 0 calc((var(--rail) - 34px) / 2);
	}

	.search {
		--field-margin: 0;

		flex: 1;
		min-width: 0;
	}

	/* Its height, which the rows of the list share, and an order of its own: the list over the text,
	   its menus over the list. */
	.body {
		container-type: size;
		isolation: isolate;
		position: relative;
		flex: 1;
		min-height: 0;
	}

	.beside {
		position: absolute;
		inset: 0 0 0 var(--rail);
	}

	/* Out of sight, a text keeps the place where the learner left it. */
	.unseen {
		visibility: hidden;
	}

	/* The list unfolds over the text before it goes, in the time of the list (manual-index.svelte). */
	.covered {
		transition: visibility 0s var(--duration-appear);
	}

	@media (prefers-reduced-motion: reduce) {
		.covered {
			transition: none;
		}
	}

	.found {
		display: flex;
		flex-direction: column;
		padding-top: var(--space-8);
	}

	.text {
		--text-padding: var(--space-12) var(--space-24) var(--space-40);
		--raised: var(--surface);

		overflow: hidden auto;
	}

	/* The place, as far from the edge as the text (manual-text.svelte). */
	.place {
		margin: 0;
		padding: var(--space-12) var(--space-24) 0;
		color: var(--weak);
		font-size: var(--size-small);
	}

	@container manual-text (width < 640px) {
		.place {
			padding-inline: var(--space-16);
		}
	}

	@container manual-text (width < 568px) {
		.place {
			padding-inline: var(--space-12);
		}
	}

	.place a {
		color: var(--accent-text);
		font-weight: var(--weight-strong);
		text-decoration: none;
	}

	.place a:hover {
		color: var(--text);
	}

	/* A part named by its word of code, in the font of the code. */
	.place :global(code) {
		font: var(--weight-code) var(--size-code-small) var(--font-code);
	}

	/* The way to the next section, at the end of the text. */
	.next {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-12);
		margin-top: var(--space-40);
		padding: var(--space-12) var(--space-16);
		background: var(--raised);
		border-radius: var(--radius);
		color: var(--text);
		line-height: var(--line-text);
		text-decoration: none;
	}

	.next:hover {
		background: var(--hover);
	}

	.next small {
		display: block;
		color: var(--weak);
		font-size: var(--size-small);
	}

	.next .title {
		font-weight: var(--weight-strong);
	}
</style>
