<!-- The search of the manual (see Manual in specs.md; mock-up: section Manual of
     docs/mockups/interface.html): its field, the magnifier on a small amber square at its start,
     and under it, while letters are typed, the results in place of what it holds otherwise (the
     list of the sections): their number, then the names found, then, under a line, what is found in
     the texts, with the sentence that holds it on two lines, each under its place, the letters found
     marked. The arrows move the result chosen, Enter opens it, Escape or × clears the search; the
     results stay once one is opened, so that the next one opens as well. The keyboard stays in the
     field, which a screen reader is told is a combobox, the result chosen being the one it reads.
     The page and the drawer of the level screen take it, each with what it holds otherwise; the
     drawer empties it once a result opens, since the results take the place of its text
     (`query`). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { logoDisappointed } from '#lib/elements.ts';
	import { t, tPieces } from '#lib/i18n.ts';
	import Icon from '#lib/icon.svelte';
	import IconButton from '#lib/shell/icon-button.svelte';
	import { type Section, sectionTitle } from './manual.ts';
	import { manualPath } from './manual-link.ts';
	import PlacePath from './place-path.svelte';
	import type { Piece, Stretch } from './marked-text.ts';
	import { type Group, search, SUGGESTED_COMMAND } from './search.ts';
	import { searchIndex } from './search-index.ts';

	interface Props {
		/** The sections of the manual, in their order. */
		manual: readonly Section[];
		/**
		 * What shows under the field while nothing is typed: the list of the sections, or the text
		 * of the drawer.
		 */
		children: Snippet;
		/** The letters typed, empty at first. */
		query?: string;
	}

	let { manual, children, query = $bindable('') }: Props = $props();

	const index = $derived(searchIndex(manual, sectionTitle));

	const found = $derived(search(index, query));

	/** Whether the search shows its results, in place of the list of the sections. */
	const searching = $derived(query.trim() !== '');

	/** A group of results, with the place of its first one among them all, as the arrows count. */
	interface PlacedGroup {
		readonly group: Group;
		readonly first: number;
	}

	/** Each group of `groups`, its first result after the `before` ones above it. */
	function placedAfter(before: number, groups: readonly Group[]): PlacedGroup[] {
		let next = before;
		return groups.map((group) => {
			const first = next;
			next += group.results.length;
			return { group, first };
		});
	}

	/** How many results `groups` hold. */
	function countOf(groups: readonly Group[]): number {
		return groups.reduce((count, { results }) => count + results.length, 0);
	}

	const namesCount = $derived(countOf(found.names));

	/** The number of the results, the names then the texts, as the arrows go through them. */
	const count = $derived(namesCount + countOf(found.texts));

	/** The place of the result chosen among them all: the first one, until the arrows move it. */
	let chosen = $state(0);

	const id = $props.id();
	const listId = `${id}-results`;
	const textsId = `${id}-in-texts`;
	const resultId = (place: number) => `${id}-result-${place.toString()}`;

	let field = $state<HTMLInputElement>();
	let list = $state<HTMLElement>();

	/** The block of the results, which scrolls. */
	let box = $state<HTMLElement>();

	/**
	 * Opens the result chosen as a click on its link would, so that the page scrolls to a place of
	 * the section shown itself, and SvelteKit leads to another section, the keyboard kept in the
	 * field (`data-sveltekit-reset`).
	 */
	function openChosen() {
		list?.querySelector<HTMLElement>(`#${CSS.escape(resultId(chosen))}`)?.click();
	}

	function onkeydown(event: KeyboardEvent) {
		// A key that writes an accent in two presses is still being typed; a key held with another
		// is a shortcut of the screen (Ctrl+Enter runs the program) or selects the text of the
		// field.
		if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
			return;
		}
		switch (event.key) {
			case 'ArrowDown':
			case 'ArrowUp':
				if (!searching) return;
				event.preventDefault();
				if (count > 0) {
					const step = event.key === 'ArrowDown' ? 1 : count - 1;
					chosen = (chosen + step) % count;
				}
				return;
			case 'Enter':
				if (!searching) return;
				event.preventDefault();
				openChosen();
				return;
			case 'Escape':
				if (query === '') return;
				event.preventDefault();
				query = '';
				return;
			default:
				return;
		}
	}

	/** Empties the field, which keeps the keyboard. */
	function clear() {
		query = '';
		field?.focus();
	}

	// The list scrolls to keep the result chosen in view, as the arrows move it; back to the first
	// one, to its top, with the number of the results and the place above it.
	$effect(() => {
		if (chosen === 0 && box) box.scrollTop = 0;
		else
			list?.querySelector(`#${CSS.escape(resultId(chosen))}`)?.scrollIntoView({ block: 'nearest' });
	});

	/** What the disappointed robot suggests, cut around the command and the word to try. */
	const suggestion = tPieces('manual-search-try', {
		command: SUGGESTED_COMMAND,
		word: t('manual-search-try-word')
	});

	/** The sentence of the disappointed robot, for the letters typed. */
	const nothing = $derived(t('manual-search-empty', { letters: query.trim() }));

	/**
	 * What a screen reader is told as the results change: their number, or that nothing holds the
	 * letters typed and what to try.
	 */
	const said = $derived(
		count > 0
			? t('manual-search-count', { count })
			: t('manual-search-empty-said', {
					letters: query.trim(),
					command: SUGGESTED_COMMAND,
					word: t('manual-search-try-word')
				})
	);
</script>

{#snippet pieces(text: readonly Piece[])}
	{#each text as piece, place (place)}
		{#if piece.code}<code>{piece.text}</code>{:else}{piece.text}{/if}
	{/each}
{/snippet}

<!-- A text, the letters found marked: one mark around them, across words and code. -->
{#snippet marked(text: readonly Stretch[])}
	{#each text as stretch, place (place)}
		{#if stretch.found}<mark>{@render pieces(stretch.pieces)}</mark>{:else}{@render pieces(
				stretch.pieces
			)}{/if}
	{/each}
{/snippet}

<!-- The groups of the names, or those of the texts, `kind` telling one from the other; `heading` is
     the element that names what they are, for a screen reader, which reads each group by it and by
     its place. -->
{#snippet results(kind: 'names' | 'texts', groups: readonly PlacedGroup[], heading?: string)}
	{#each groups as { group, first }, number (number)}
		{@const placeId = `${id}-${kind}-${number.toString()}`}
		<!-- The group in the language of its section, as its text, so that a screen reader says its
		     name, which loses the language of the place it is read from, with the right voice;
		     each result in the language of its own, in the group of the sections. -->
		<div
			role="group"
			aria-labelledby={heading === undefined ? placeId : `${heading} ${placeId}`}
			lang={group.language}
		>
			<div class="place" id={placeId} role="presentation">
				{#if group.place.length === 0}
					{t('manual-search-place-manual')}
				{:else}
					<PlacePath steps={group.place}>
						{#snippet step(name: readonly Piece[])}{@render pieces(name)}{/snippet}
					</PlacePath>
				{/if}
			</div>
			{#each group.results as result, inGroup (inGroup)}
				{@const place = first + inGroup}
				<a
					class="result"
					class:chosen={place === chosen}
					id={resultId(place)}
					href={resolve(manualPath(result))}
					lang={result.language}
					role="option"
					tabindex="-1"
					aria-selected={place === chosen}
					data-sveltekit-reset="false"
					onclick={() => (chosen = place)}
				>
					<span class="name">{@render marked(result.name)}</span>
					{#if result.excerpt}
						<span class="excerpt">{@render marked(result.excerpt)}</span>
					{/if}
				</a>
			{/each}
		</div>
	{/each}
{/snippet}

<div class="field">
	<!-- A press on the magnifier gives the keyboard to the field too. -->
	<label class="typing">
		<span class="magnifier"><Icon name="search" size={15} /></span>
		<input
			bind:this={field}
			bind:value={query}
			type="text"
			role="combobox"
			aria-label={t('manual-search')}
			aria-expanded={searching}
			aria-controls={listId}
			aria-autocomplete="list"
			aria-activedescendant={searching && count > 0 ? resultId(chosen) : undefined}
			placeholder={t('manual-search-placeholder')}
			spellcheck="false"
			autocomplete="off"
			oninput={() => {
				// New results: the first one chosen, the list at its top.
				chosen = 0;
				if (box) box.scrollTop = 0;
			}}
			{onkeydown}
		/>
	</label>
	{#if query !== ''}
		<IconButton icon="close" zone="field" label={t('manual-search-clear')} onclick={clear} />
	{/if}
</div>

<!-- What a screen reader is told as the results change: a status held from the start, so that the
     first number of results is said too. -->
<p class="said" role="status">{searching ? said : ''}</p>

<!-- A press on a result keeps the keyboard in the field, where the arrows go on from it, and scroll
     the results: never a stop of Tab, which a browser makes of a block that scrolls. -->
<div
	class="results"
	tabindex="-1"
	hidden={!searching}
	role="presentation"
	bind:this={box}
	onmousedown={(event) => event.preventDefault()}
>
	{#if count > 0}
		<p class="count" aria-hidden="true">{said}</p>
	{:else if searching}
		<!-- Said by the status above. -->
		<div class="nothing" aria-hidden="true">
			<img src={logoDisappointed} alt="" height="52" />
			<p>{nothing}</p>
			<span>
				{#each suggestion as piece, place (place)}
					{#if piece.kind === 'text'}{piece.text}{:else if piece.name === 'command'}<code
							>{piece.text}</code
						>{:else}<i>{piece.text}</i>{/if}
				{/each}
			</span>
		</div>
	{/if}
	<div id={listId} role="listbox" aria-label={t('manual-search-results')} bind:this={list}>
		{@render results('names', placedAfter(0, found.names))}
		{#if found.texts.length > 0}
			<div class="in-texts" class:after-names={namesCount > 0} id={textsId} role="presentation">
				{t('manual-search-in-texts')}
			</div>
			{@render results('texts', placedAfter(namesCount, found.texts), textsId)}
		{/if}
	</div>
</div>

{#if !searching}
	{@render children()}
{/if}

<style>
	/* A flat field, as the one of the codes, the magnifier on a small amber square at its start. */
	.field {
		flex: none;
		display: flex;
		align-items: center;
		height: 34px;
		margin: 0 var(--space-16) var(--space-12);
		padding-right: var(--space-6);
		overflow: hidden;
		background: var(--field);
		border-radius: var(--radius);
		color: var(--weak);
	}

	/* The magnifier and the text, which a press gives the keyboard to. */
	.typing {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		height: 100%;
	}

	.magnifier {
		flex: none;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		background: var(--accent);
		color: var(--on-accent-weak);
	}

	input {
		position: relative;
		flex: 1;
		min-width: 0;
		height: 100%;
		margin-left: var(--space-8);
		padding: 0;
		background: none;
		border: 0;
		color: var(--text);
		font: var(--weight-control) var(--size-text) var(--font-text);
		/* The lowercase letters sit low in the font: the text is raised by 1.5 pixels to center
		   them, tuned by eye on the mock-up. */
		top: -1.5px;
	}

	input::placeholder {
		color: var(--weak);
	}

	/* The field stays flat, even with the focus, which its cursor shows. */
	input:focus-visible {
		outline: none;
	}

	/* The results, in place of the list of the sections, which scroll as it does. */
	.results {
		flex: 1;
		min-height: 0;
		overflow: hidden auto;
		padding-bottom: var(--space-16);
	}

	.count {
		margin: 0;
		padding: 0 var(--space-16) var(--space-6);
		color: var(--weak);
		font-size: var(--size-small);
	}

	/* Each place in capitals, as the label of a group; its words of code as they are written. */
	.place {
		padding: var(--space-8) var(--space-16) var(--space-4);
		color: var(--weak);
		font: var(--weight-strong) var(--size-label) var(--font-text);
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
	}

	.place code {
		font: var(--weight-code) var(--size-code-small) var(--font-code);
		letter-spacing: normal;
		text-transform: none;
	}

	.result {
		display: block;
		padding: var(--space-4) var(--space-16) var(--space-4) var(--space-24);
		color: var(--text);
		text-decoration: none;
	}

	.name {
		display: block;
	}

	.name code {
		font: var(--weight-code) var(--size-code-small) / var(--line-code-small) var(--font-code);
		font-variant-ligatures: none;
	}

	/* What is found in the texts, after the names, under a line when there are some. */
	.in-texts {
		padding: 0 var(--space-16) var(--space-4);
		color: var(--weak);
		font-size: var(--size-small);
	}

	.in-texts.after-names {
		margin-top: var(--space-12);
		padding-top: var(--space-12);
		border-top: 1px solid var(--band-hover);
	}

	/* The sentence that holds the letters found, smaller and quieter than the name above it, cut at
	   the end of its second line. */
	.excerpt {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		color: var(--weak);
		font-size: var(--size-small);
	}

	.excerpt code {
		font: var(--weight-code) var(--size-code-in-text) / 1 var(--font-code);
		font-variant-ligatures: none;
	}

	.result:hover {
		background: var(--band-hover);
	}

	/* The result chosen for the keyboard, on the gray of the open section, its text kept. */
	.result.chosen {
		background: var(--chosen-soft);
	}

	/* The gray of the sentence would be too pale to read on those of a result chosen or pointed. */
	:is(.result:hover, .result.chosen) .excerpt {
		color: var(--text);
	}

	/* The letters found keep the color of their text, on a translucent amber; in a sentence, quieter
	   than its name, they take the one of the name. */
	mark {
		background: var(--found);
		border-radius: var(--radius-mark);
		box-shadow: 0 0 0 1px var(--found);
		color: inherit;
		font-weight: var(--weight-code-strong);
	}

	.excerpt mark {
		color: var(--text);
		font-weight: var(--weight-control);
	}

	/* Nothing found: the disappointed robot says so, and what to try. */
	.nothing {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-6);
		padding: var(--space-24);
		color: var(--weak);
		text-align: center;
	}

	.nothing p {
		margin: var(--space-6) 0 0;
		color: var(--text);
		font-weight: var(--weight-strong);
	}

	.nothing code {
		font: var(--weight-code) var(--size-code-small) var(--font-code);
	}
</style>
