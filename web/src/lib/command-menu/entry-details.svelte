<!-- The details of an entry of the command menu (see Command menu in specs.md): its name as the
     menu shows it, then, for a word, what it does in one sentence, whose code is on its chip
     (shell/marked-text.svelte), an example, and **Read the manual**, which opens its entry of the
     manual in the tab of the manual; for a name of the program, what it is and the line where it
     is declared, then that line, and no link, since the manual knows no name of the program. Each
     line of code is colored as the editor colors it (editor/code-text.ts, which the examples of
     the manual read too), and a line longer than the details ends with an ellipsis. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n.ts';
	import { MANUAL_TAB, manualPath } from '#lib/manual/manual-link.ts';
	import { wordPlace } from '#lib/manual/word-places.ts';
	import MarkedText from '#lib/shell/marked-text.svelte';
	import { codePieces } from '#lib/editor/code-text.ts';
	import { type MenuEntry, wordMessage } from './words.ts';

	interface Props {
		entry: MenuEntry;
	}

	let { entry }: Props = $props();

	const text = $derived(entry.kind === 'word' ? t(wordMessage(entry.word, 'text')) : entry.about);
	const example = $derived(
		entry.kind === 'word' ? t(wordMessage(entry.word, 'example')) : entry.declaration
	);
</script>

<div class="name">{entry.label}</div>
<p><MarkedText {text} /></p>
<code class="example"
	>{#each example.split('\n') as line, index (index)}<span class="line"
			>{#each codePieces(line) as piece, at (at)}<span class={piece.color}>{piece.text}</span
				>{/each}</span
		>{/each}</code
>
{#if entry.kind === 'word'}
	<!-- The keys of the menu are heard by the code, which keeps the focus: Tab never reaches the
	     link, and a press on it leaves the keyboard in the code (command-panel.svelte). The manual
	     opens in a tab of its own, which a screen reader hears. -->
	<a
		class="button is-main more"
		href={resolve(manualPath(wordPlace(entry.notion)))}
		target={MANUAL_TAB}
		tabindex="-1"
	>
		{t('commands-read-manual')}
		<span class="said">{t('screen-other-tab')}</span>
	</a>
{/if}

<style>
	.name {
		overflow: hidden;
		font: var(--weight-code-strong) var(--size-code) var(--font-code);
		font-variant-ligatures: none;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	p {
		margin: var(--space-8) 0;
		line-height: var(--line-text);
	}

	.example {
		display: block;
		padding: var(--space-8) var(--space-12);
		border-radius: var(--radius);
		background: var(--surface);
		font: var(--weight-code) var(--size-code-small) / var(--line-code-small) var(--font-code);
		font-variant-ligatures: none;
	}

	/* Smaller than a button of a panel, as the mock-up draws it, under the example. */
	.more {
		margin-top: var(--space-12);
		padding: var(--space-4) var(--space-12);
	}

	/* Each line of the example as it is written, its spaces kept. */
	.line {
		display: block;
		overflow: hidden;
		white-space: pre;
		text-overflow: ellipsis;
	}
</style>
