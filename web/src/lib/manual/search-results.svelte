<!-- A list of results of the search of the manual (manual-search.svelte): the names found, or what is
     found in the texts, each under its place, the letters found marked, a text with the sentence that
     holds them on two lines. Each is a link to the place it opens, an option of the list that the
     search holds, which moves the one chosen. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n.ts';
	import { manualPath } from './manual-link.ts';
	import type { Stretch } from './marked-text.ts';
	import PlacePath from './place-path.svelte';
	import type { Group } from './search.ts';
	import type { Piece } from './text-pieces.ts';

	interface Props {
		groups: readonly Group[];
		/** The place of its first result among all those of the search, as the arrows count them. */
		first: number;
		/** The place of the result chosen among them all. */
		chosen: number;
		/** The identifier of the result at a place among them all. */
		resultId: (place: number) => string;
		/** A press on the result at `place`. */
		onchoose: (place: number) => void;
		/**
		 * The identifier of the element that says what these results are, which a screen reader reads
		 * before the place of each group.
		 */
		heading?: string;
	}

	let { groups, first, chosen, resultId, onchoose, heading }: Props = $props();

	const id = $props.id();

	/** Each group, with the place of its first result among them all. */
	const placed = $derived.by(() => {
		let next = first;
		return groups.map((group) => {
			const start = next;
			next += group.results.length;
			return { group, start };
		});
	});
</script>

{#snippet pieces(text: readonly Piece[])}
	{#each text as piece, place (place)}
		{#if piece.code}<code>{piece.text}</code>{:else}{piece.text}{/if}
	{/each}
{/snippet}

<!-- A text, the letters found marked: one mark around them, across words and code. -->
{#snippet marked(text: readonly Stretch[])}
	{#each text as { found, pieces: letters }, place (place)}
		{#if found}<mark>{@render pieces(letters)}</mark>{:else}{@render pieces(letters)}{/if}
	{/each}
{/snippet}

{#each placed as { group, start }, number (number)}
	{@const placeId = `${id}-place-${number.toString()}`}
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
			{@const place = start + inGroup}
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
				onclick={() => onchoose(place)}
			>
				<span class="name">{@render marked(result.name)}</span>
				{#if result.excerpt}
					<span class="excerpt">{@render marked(result.excerpt)}</span>
				{/if}
			</a>
		{/each}
	</div>
{/each}

<style>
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
</style>
