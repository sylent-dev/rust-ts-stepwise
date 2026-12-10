<!-- The search of the manual (see Manual in specs.md; mock-up: section Manual of
     docs/mockups/interface.html): its field, the magnifier on a small amber square at its start,
     and under it, while letters are typed, the results in place of what it holds otherwise (the
     list of the sections): their number, then each under its place, the letters found marked. The
     arrows move the result chosen, Enter opens it, Escape or × clears the search; the results stay
     once one is opened, so that the next one opens as well. The keyboard stays in the field, which
     a screen reader is told is a combobox, the result chosen being the one it reads. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { logoDisappointed } from '#lib/elements.ts';
	import { t, tPieces } from '#lib/i18n.ts';
	import Icon from '#lib/icon.svelte';
	import IconButton from '#lib/shell/icon-button.svelte';
	import type { Section } from './manual.ts';
	import { type FoundPiece, type NamePiece, search, searchIndex } from './search.ts';

	interface Props {
		/** The sections of the manual, in their order. */
		manual: readonly Section[];
		/** What shows under the field while nothing is typed: the list of the sections. */
		children: Snippet;
	}

	let { manual, children }: Props = $props();

	const index = $derived(
		searchIndex(manual, (section) =>
			t('manual-section-title', { number: section.number, title: section.text.title })
		)
	);

	/** The letters typed. */
	let query = $state('');

	const groups = $derived(search(index, query));

	/** Whether the search shows its results, in place of the list of the sections. */
	const searching = $derived(query.trim() !== '');

	/** The results in their order, as the arrows go through them. */
	const results = $derived(groups.flatMap((group) => group.results));

	/** The place of the result chosen among `results`: the first one, until the arrows move it. */
	let chosen = $state(0);

	const id = $props.id();
	const listId = `${id}-results`;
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
		switch (event.key) {
			case 'ArrowDown':
			case 'ArrowUp':
				if (!searching) return;
				event.preventDefault();
				if (results.length > 0) {
					const step = event.key === 'ArrowDown' ? 1 : results.length - 1;
					chosen = (chosen + step) % results.length;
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

	// The list scrolls to keep the result chosen in view, as the arrows move it.
	$effect(() => {
		list?.querySelector(`#${CSS.escape(resultId(chosen))}`)?.scrollIntoView({ block: 'nearest' });
	});

	/** What the field says to a screen reader as the results change: their number, or none. */
	const said = $derived(
		results.length > 0
			? t('manual-search-count', { count: results.length })
			: t('manual-search-empty', { letters: query.trim() })
	);
</script>

{#snippet pieces(name: readonly (NamePiece | FoundPiece)[])}
	{#each name as piece, place (place)}
		{#if 'found' in piece && piece.found}
			<mark
				>{#if piece.code}<code>{piece.text}</code>{:else}{piece.text}{/if}</mark
			>
		{:else if piece.code}<code>{piece.text}</code>{:else}{piece.text}{/if}
	{/each}
{/snippet}

<label class="field">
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
		aria-activedescendant={searching && results.length > 0 ? resultId(chosen) : undefined}
		placeholder={t('manual-search')}
		spellcheck="false"
		autocomplete="off"
		oninput={() => {
			// New results: the first one chosen, the list at its top.
			chosen = 0;
			if (box) box.scrollTop = 0;
		}}
		{onkeydown}
	/>
	{#if query !== ''}
		<IconButton icon="close" zone="field" label={t('manual-search-clear')} onclick={clear} />
	{/if}
</label>

<!-- A press on a result keeps the keyboard in the field, where the arrows go on from it. -->
<div
	class="results"
	hidden={!searching}
	role="presentation"
	bind:this={box}
	onmousedown={(event) => event.preventDefault()}
>
	<p class="count" class:said={results.length === 0} role="status">{searching ? said : ''}</p>
	{#if searching && results.length === 0}
		<!-- The sentence is said by the status above. -->
		<div class="nothing" aria-hidden="true">
			<img src={logoDisappointed} alt="" height="52" />
			<p>{t('manual-search-empty', { letters: query.trim() })}</p>
			<span>
				{#each tPieces( 'manual-search-try', { command: 'forward', word: t('manual-search-try-word') } ) as piece, place (place)}
					{#if piece.kind === 'text'}{piece.text}{:else if piece.name === 'command'}<code
							>{piece.text}</code
						>{:else}<i>{piece.text}</i>{/if}
				{/each}
			</span>
		</div>
	{/if}
	<div id={listId} role="listbox" aria-label={t('manual-search-results')} bind:this={list}>
		{#each groups as group, number (number)}
			{@const placeId = `${id}-place-${number.toString()}`}
			{@const first = groups.slice(0, number).reduce((sum, one) => sum + one.results.length, 0)}
			<div role="group" aria-labelledby={placeId}>
				<div class="place" id={placeId} role="presentation">
					{#if group.place.length === 0}
						{t('manual-search-place-manual')}
					{:else}
						{#each group.place as name, step (step)}
							<!-- eslint-disable-next-line svelte/no-useless-mustaches -- Svelte trims the spaces of a text alone in an element, which a screen reader and a copy need -->
							{#if step > 0}<span class="between">{' › '}</span>{/if}{@render pieces(name)}
						{/each}
					{/if}
				</div>
				{#each group.results as result, inGroup (inGroup)}
					{@const place = first + inGroup}
					<!-- The address it opens: its section, at its anchor if it has one. -->
					{@const { section, anchor } = result.findable}
					<a
						class="result"
						class:chosen={place === chosen}
						id={resultId(place)}
						href={anchor === undefined
							? resolve(`manual/${section}`)
							: resolve(`manual/${section}#${anchor}`)}
						role="option"
						tabindex="-1"
						aria-selected={place === chosen}
						data-sveltekit-reset="false"
						onclick={() => (chosen = place)}>{@render pieces(result.name)}</a
					>
				{/each}
			</div>
		{/each}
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

	.between {
		opacity: 0.6;
	}

	.result {
		display: block;
		padding: var(--space-4) var(--space-16) var(--space-4) var(--space-24);
		color: var(--text);
		text-decoration: none;
	}

	.result code {
		font: var(--weight-code) var(--size-code-small) / var(--line-code-small) var(--font-code);
		font-variant-ligatures: none;
	}

	.result:hover {
		background: var(--band-hover);
	}

	/* The result chosen for the keyboard, on the gray of the open section, its text kept. */
	.result.chosen {
		background: var(--chosen-soft);
	}

	/* The letters found keep the color of their text, on a translucent amber. */
	mark {
		background: var(--found);
		border-radius: var(--radius-mark);
		box-shadow: 0 0 0 1px var(--found);
		color: inherit;
		font-weight: var(--weight-code-strong);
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
