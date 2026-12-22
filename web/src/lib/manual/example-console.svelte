<!-- The console of an example of the manual (see Manual in specs.md), the level screen in small:
     named **Console** in bold and in gray, so that it is never read as a line printed by the
     program; the lines that the example prints as they come, then the error it stops on, as the
     console of a level lists it, its line beside its family and its two sentences. It holds,
     unseen, what the example gives once played to its end, so that it has their room from the
     start and the example keeps its size as it plays. The lines printed are in the language of
     the section, its name and its error in the language of the page, as the rest of the
     interface. -->
<script lang="ts">
	import ErrorSentences from '#lib/errors/error-sentences.svelte';
	import type { ErrorText } from '#lib/errors/error-text.ts';
	import { LANGUAGE, t } from '#lib/i18n.ts';

	/** An error, as the console lists it. */
	interface ConsoleError {
		/** Its line, from 1. */
		readonly line: number;
		readonly text: ErrorText;
	}

	/** What the console lists. */
	interface Listed {
		readonly printed: readonly string[];
		readonly error?: ConsoleError | undefined;
	}

	interface Props {
		/** What it lists now: what the example printed so far, its error once it has stopped on it. */
		shown: Listed;
		/** What it lists once the example has played to its end, held unseen for its room. */
		room: Listed;
	}

	let { shown, room }: Props = $props();
</script>

{#snippet listed({ printed, error }: Listed)}
	{#each printed as line, index (index)}
		<p>{line}</p>
	{/each}
	{#if error}
		<p class="error" lang={LANGUAGE}>
			<span class="place">{t('console-line', { line: error.line })}</span>
			<ErrorSentences text={error.text} />
		</p>
	{/if}
{/snippet}

<div class="console">
	<strong class="name" lang={LANGUAGE}>{t('console-name')}</strong>
	<div class="lines">
		<div class="room" aria-hidden="true">{@render listed(room)}</div>
		<div>{@render listed(shown)}</div>
	</div>
</div>

<style>
	/* Placed by its example (manual-example.svelte) in the area `console` of its grid, under the
	   map or across the example. It takes the width that the example gives it: a long line goes on
	   to the next one, as on the level screen, rather than widen the map and narrow the code. */
	.console {
		grid-area: console;
		contain: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding: var(--space-8) var(--space-12);
		background: var(--hover);
		color: var(--text);
		font: var(--weight-code) var(--size-code-small) / var(--line-code-small) var(--font-code);
		font-variant-ligatures: none;
	}

	.name {
		color: var(--weak);
		font: var(--weight-strong) var(--size-text) var(--font-text);
	}

	/* What it lists over what it will list, unseen, in one cell: the room of every line before the
	   first one comes, a line at least. */
	.lines {
		display: grid;
		min-height: var(--line-code-small);
	}

	.lines > div {
		grid-area: 1 / 1;
	}

	.room {
		visibility: hidden;
	}

	/* A line printed keeps its spaces, as on the level screen, and its height when empty. */
	p {
		min-height: 1lh;
		margin: 0;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	/* An error as on the level screen, but not a button: there is no cursor to put on its line.
	   Its line in one column, in its red, its sentences beside it. */
	.error {
		display: grid;
		grid-template-columns: 5ch minmax(0, 1fr);
		gap: var(--space-12);
		white-space: normal;
	}

	p + .error {
		margin-top: var(--space-8);
	}

	.place {
		color: var(--error);
		font-weight: var(--weight-code-strong);
	}
</style>
