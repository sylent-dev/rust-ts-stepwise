<!-- The results of the search of the manual (see Manual in specs.md; mock-up: section Manual of
     docs/mockups/interface.html), while letters are typed: their number, then the names found,
     then, under a line, what is found in the texts, with the sentence that holds it on two lines,
     each under its place, the letters found marked. They stay once one is opened, so that the next
     one opens as well, until the search is cleared (manual-search.svelte.ts). -->
<script lang="ts">
	import { logoDisappointed } from '#lib/elements.ts';
	import { t, tPieces } from '#lib/i18n.ts';
	import type { ManualSearch } from './manual-search.svelte.ts';
	import { SUGGESTED_COMMAND } from './search.ts';
	import SearchResults from './search-results.svelte';

	interface Props {
		search: ManualSearch;
	}

	let { search }: Props = $props();

	const found = $derived(search.found);

	/** The result chosen, for each list of results: a press on one chooses it, for the arrows. */
	const choice = $derived({
		chosen: search.chosen,
		resultId: (place: number) => search.resultId(place),
		onchoose: (place: number) => {
			search.chosen = place;
		}
	});

	const id = $props.id();
	const textsId = `${id}-in-texts`;

	/** The block of the results, which scrolls. */
	let box = $state<HTMLElement>();

	// The list scrolls to keep the result chosen in view, as the arrows move it; back to the first
	// one, as new letters choose it too, to its top, with the number of the results and the place
	// above it.
	$effect(() => {
		if (search.query === '' || !box) return;
		if (search.chosen === 0) box.scrollTop = 0;
		else if (search.chosenId !== undefined)
			document.getElementById(search.chosenId)?.scrollIntoView({ block: 'nearest' });
	});

	/** What the disappointed robot suggests, cut around the command and the word to try. */
	const suggestion = tPieces('manual-search-try', {
		command: SUGGESTED_COMMAND,
		word: t('manual-search-try-word')
	});

	/** The sentence of the disappointed robot, for the letters typed. */
	const nothing = $derived(t('manual-search-empty', { letters: search.query.trim() }));

	/**
	 * What a screen reader is told as the results change: their number, or that nothing holds the
	 * letters typed and what to try.
	 */
	const said = $derived(
		search.count > 0
			? t('manual-search-count', { count: search.count })
			: t('manual-search-empty-said', {
					letters: search.query.trim(),
					command: SUGGESTED_COMMAND,
					word: t('manual-search-try-word')
				})
	);
</script>

<!-- What a screen reader is told as the results change: a status held from the start, so that the
     first number of results is said too. -->
<p class="said" role="status">{search.searching ? said : ''}</p>

<!-- A press on a result keeps the keyboard in the field, where the arrows go on from it, and scroll
     the results: never a stop of Tab, which a browser makes of a block that scrolls. -->
<div
	class="results"
	tabindex="-1"
	hidden={!search.searching}
	role="presentation"
	bind:this={box}
	onmousedown={(event) => event.preventDefault()}
>
	{#if search.count > 0}
		<p class="count" aria-hidden="true">{said}</p>
	{:else if search.searching}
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
	<div id={search.listId} role="listbox" aria-label={t('manual-search-results')}>
		<SearchResults groups={found.names} first={0} {...choice} />
		{#if found.texts.length > 0}
			<div
				class="in-texts"
				class:after-names={search.namesCount > 0}
				id={textsId}
				role="presentation"
			>
				{t('manual-search-in-explanations')}
			</div>
			<SearchResults groups={found.texts} first={search.namesCount} heading={textsId} {...choice} />
		{/if}
	</div>
</div>

<style>
	/* The results, in place of what stands there otherwise, which scroll as it does. */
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
