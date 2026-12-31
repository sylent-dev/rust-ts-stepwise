<!-- The code of an example of the manual (see Manual in specs.md), colored as the editor colors it,
     on the gray of a band, without a frame, to type again rather than copy. Its current line lit as
     it plays. An example with an error has its lines numbered, so that the line that its console
     names shows beside its code: the error that the checks find under the wave of the editor, one
     character wide where something is missing, its stretch then empty (`:empty`, in
     styles/error-wave.css); the line of the error that stopped it while running marked as in the
     editor, its cross beside its number. What it holds in its corner, ▶, comes from the example. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { CodePiece } from '#lib/editor/code-text.ts';
	import Icon from '#lib/icon.svelte';
	import { exampleLines, type WavePlace } from './example-lines.ts';
	import { CROSS_ROOM } from './example-width.ts';
	import type { Example } from './manual-section.ts';

	interface Props {
		code: string;
		/** How the example ends, which says whether its lines are numbered. */
		end: Example['end'];
		/** The line lit, from 1, while it plays. */
		current?: number | undefined;
		/** The line of the error that stopped it, from 1, once it has stopped on it. */
		failed?: number | undefined;
		/** The place of the wave under the error that the checks find. */
		wave?: WavePlace | undefined;
		/** What stands in its corner. */
		children?: Snippet;
	}

	let { code, end, current, failed, wave, children }: Props = $props();

	/**
	 * The side of the cross of an error, as on the mock-up: a little under the one of the editor;
	 * its room, a pixel wider, is `CROSS_ROOM` (`example-width.ts`), which counts it in the width
	 * of the code.
	 */
	const CROSS = 11;

	const lines = $derived(exampleLines(code, wave));
	const numbered = $derived(end === 'refused' || end === 'fails');
</script>

{#snippet pieces(list: readonly CodePiece[])}{#each list as piece, at (at)}{#if piece.color}<span
				class={piece.color}>{piece.text}</span
			>{:else}{piece.text}{/if}{/each}{/snippet}

<div class="code" style:--cross-room="{CROSS_ROOM}px">
	<!-- In a block of code, a space between two tags is shown: each line is written on one line. -->
	<pre>{#each lines as line, index (index)}<span
				class="line"
				class:current={current === index + 1}
				class:failed={failed === index + 1}
				>{#if numbered}<span class="number" aria-hidden="true">{index + 1}</span
					>{/if}{#if end === 'fails'}<span class="cross"
						>{#if failed === index + 1}<Icon name="close" size={CROSS} />{/if}</span
					>{/if}<span class="text"
					>{@render pieces(line.before)}{#if line.wave}<span class="error-wave"
							>{@render pieces(line.wave)}</span
						>{/if}{@render pieces(line.after)}</span
				></span
			>{/each}</pre>
	{@render children?.()}
</div>

<style>
	/* Placed by its example (manual-example.svelte) in the area `code` of its grid. */
	.code {
		grid-area: code;
		position: relative;
		background: var(--raised, var(--band));
	}

	pre {
		margin: 0;
		padding: var(--space-12) 0;
		color: var(--text);
		font: var(--weight-code) var(--size-code) / var(--line-code) var(--font-code);
		font-variant-ligatures: none;
	}

	/* The code of a line, after its number: a box of its own, where a tab, which an example of
	   Errors holds, starts from the code and is as wide as the four spaces of the editor, rather
	   than reaching a stop counted from the number. */
	.text {
		display: inline-block;
		tab-size: 4;
	}

	/* A line left empty keeps its height. The line of the next step is lit, as in the editor, and
	   the one of an error while running on the soft red of the editor. */
	.line {
		display: block;
		min-height: 1lh;
		padding: 0 var(--space-12);
	}

	.line.current {
		background: var(--current);
	}

	.line.failed {
		background: var(--error-soft);
	}

	/* The numbers, two figures wide, in gray, and in the red of an error on its line, with its
	   cross, as in the margin of the editor. */
	.number {
		display: inline-block;
		width: 2ch;
		margin-right: var(--space-12);
		color: var(--weak);
		text-align: right;
		user-select: none;
	}

	.failed .number {
		color: var(--error);
		font-weight: var(--weight-code-strong);
	}

	/* The room of the cross, on every line of an example that stops on an error, so that its code
	   doesn't move as it comes: closer to the number than to the code. */
	.cross {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: var(--cross-room);
		height: 1lh;
		margin: 0 var(--space-6) 0 calc(-1 * var(--space-6));
		vertical-align: top;
		color: var(--error);
	}
</style>
