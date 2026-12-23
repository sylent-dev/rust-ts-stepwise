<!-- The search of the manual (see Manual in specs.md; mock-up: section Manual of
     docs/mockups/interface.html): its field, the magnifier on a small amber square at its start,
     and under it, while letters are typed, the results in place of what it holds otherwise (the
     list of the sections): their number, then each under its place, the letters found marked. The
     arrows move the result chosen, Enter opens it, Escape or × clears the search; the results stay
     once one is opened, so that the next one opens as well. The keyboard stays in the field, which
     a screen reader is told is a combobox, the result chosen being the one it reads. The page and
     the drawer of the level screen take it, each with what it holds otherwise; the drawer empties
     it once a result opens, since the results take the place of its text (`query`). -->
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
	import { type NamePiece, search, searchIndex, SUGGESTED_COMMAND } from './search.ts';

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

	const groups = $derived(search(index, query));

	/** Whether the search shows its results, in place of the list of the sections. */
	const searching = $derived(query.trim() !== '');

	/** The results in their order, as the arrows go through them. */
	const results = $derived(groups.flatMap((group) => group.results));

	/** Each group, with the place of its first result among `results`, as the arrows count. */
	const placed = $derived.by(() => {
		let next = 0;
		return groups.map((group) => {
			const first = next;
			next += group.results.length;
			return { group, first };
		});
	});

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
		results.length > 0
			? t('manual-search-count', { count: results.length })
			: t('manual-search-empty-said', {
					letters: query.trim(),
					command: SUGGESTED_COMMAND,
					word: t('manual-search-try-word')
				})
	);
</script>

{#snippet pieces(name: readonly NamePiece[])}
	{#each name as piece, place (place)}
		{#if piece.code}<code>{piece.text}</code>{:else}{piece.text}{/if}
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
			aria-activedescendant={searching && results.length > 0 ? resultId(chosen) : undefined}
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
	{#if results.length > 0}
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
		{#each placed as { group, first }, number (number)}
			{@const placeId = `${id}-place-${number.toString()}`}
			<!-- The group in the language of its section, as its text, so that a screen reader says its
			     name, which loses the language of the place it is read from, with the right voice;
			     each result in the language of its own, in the group of the sections. -->
			<div role="group" aria-labelledby={placeId} lang={group.language}>
				<div class="place" id={placeId} role="presentation">
					{#if group.place.length === 0}
						{t('manual-search-place-manual')}
					{:else}
						<PlacePath steps={group.place}>
							{#snippet step(name: readonly NamePiece[])}{@render pieces(name)}{/snippet}
						</PlacePath>
					{/if}
				</div>
				{#each group.results as result, inGroup (inGroup)}
					{@const place = first + inGroup}
					<a
						class="result"
						class:chosen={place === chosen}
						id={resultId(place)}
						href={resolve(manualPath(result.findable))}
						lang={result.findable.language}
						role="option"
						tabindex="-1"
						aria-selected={place === chosen}
						data-sveltekit-reset="false"
						onclick={() => (chosen = place)}
						>{@render pieces(result.name.before)}<mark>{@render pieces(result.name.found)}</mark
						>{@render pieces(result.name.after)}</a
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
