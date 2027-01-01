<!-- The page of the session journal, at `/journal`, which no screen names while the journal is off
     (see Session journal in specs.md): what the journal keeps and what it never keeps, read before
     it starts; once it runs, its state, its file and what can be done with it. The amber is on what
     to do next: start it, play while it is empty, then export it. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { download } from '#lib/download.ts';
	import { t, tAround } from '#lib/i18n.ts';
	import Icon from '#lib/icon.svelte';
	import Confirmation from '#lib/shell/confirmation.svelte';
	import Header from '#lib/shell/header.svelte';
	import { clearJournal, currentJournal, startJournal } from './current-journal.svelte.ts';
	import JournalDot from './journal-dot.svelte';
	import { journalFileName, journalFileText } from './journal-file.ts';
	import { isFull } from './journal.ts';
	import { startedText } from './started-text.ts';

	const id = $props.id();

	/** The journal that runs; nothing while it is off. */
	const journal = $derived(currentJournal());

	/** How many events it holds. */
	const count = $derived(journal?.events.length ?? 0);

	const full = $derived(journal !== undefined && isFull(journal));

	/**
	 * What to know of a journal that doesn't go on as it should. Refused by the browser, it goes with
	 * the page: that comes first, full or not.
	 */
	const warning = $derived.by(() => {
		if (journal?.refused) return t('journal-refused-note');
		return full ? t('journal-full-note') : undefined;
	});

	/** The sentence of its file, on both sides of the name of the file. */
	const file = tAround('journal-file', 'name');

	const kept = [
		t('journal-keeps-levels'),
		t('journal-keeps-programs'),
		t('journal-keeps-cells'),
		t('journal-keeps-help'),
		t('journal-keeps-times')
	];
	const neverKept = [
		t('journal-never-name'),
		t('journal-never-code'),
		t('journal-never-output'),
		t('journal-never-computer')
	];

	/** Whether the confirmation of **Clear the journal…** shows. */
	let clearing = $state(false);

	/** The state of the journal while it runs, and the button that starts it while it is off. */
	let runningBlock: HTMLElement | undefined = $state();
	let starter: HTMLButtonElement | undefined = $state();

	/**
	 * Gives the keyboard to what has taken the place of the button clicked, once the page has
	 * followed and the confirmation has closed: the browser would leave it nowhere, and a screen
	 * reader would say nothing of what has changed.
	 */
	async function moveKeys(): Promise<void> {
		await tick();
		(runningBlock ?? starter)?.focus();
	}

	function start() {
		startJournal();
		void moveKeys();
	}

	function clear() {
		clearJournal();
		void moveKeys();
	}

	/** Downloads the journal as it is now; it goes on, and another tab may clear it meanwhile. */
	async function exportFile() {
		const exported = journal;
		if (!exported) return;
		const text = await journalFileText(exported);
		download(new Blob([text], { type: 'application/json' }), journalFileName(exported));
	}
</script>

{#snippet list(title: string, lines: readonly string[], icon: 'check' | 'close')}
	<section>
		<h2>{title}</h2>
		<ul>
			{#each lines as line (line)}
				<li>
					<span class="icon"><Icon name={icon} size={15} /></span>
					{line}
				</li>
			{/each}
		</ul>
	</section>
{/snippet}

<Header back="home" banner={false} />
<main>
	<div class="column">
		<h1>{t('journal-title')}</h1>
		<p class="lead">
			{t('journal-lead')}<br />
			<strong>{t('journal-promise')}</strong>
		</p>
		{#if journal}
			<section
				class="state"
				tabindex="-1"
				aria-labelledby="{id}-status"
				aria-describedby={warning === undefined ? undefined : `${id}-warning`}
				bind:this={runningBlock}
			>
				<p class="status" id="{id}-status">
					<JournalDot />
					<strong>{full ? t('journal-full') : t('journal-running')}</strong>
					<span class="written">
						{count === 0
							? t('journal-nothing')
							: t('journal-written', {
									started: startedText(journal.startedAt, new Date()),
									count
								})}
					</span>
				</p>
				<!-- There as long as the journal runs, empty while nothing is wrong: a screen reader
				     announces what changes in a region it already knows, as when another tab fills the
				     journal. A warning there as the journal starts is read with the block, which takes
				     the keyboard. -->
				<div role="status">
					{#if warning !== undefined}<p class="warning" id="{id}-warning">{warning}</p>{/if}
				</div>
				<div class="buttons">
					<button
						type="button"
						class="button"
						class:is-main={count > 0}
						disabled={count === 0}
						onclick={() => void exportFile()}
					>
						{t('journal-export')}
					</button>
					<a class="button" class:is-main={count === 0} href={resolve('levels')}>
						{t('screen-home')}
					</a>
					<button
						type="button"
						class="button clear"
						aria-haspopup="dialog"
						onclick={() => (clearing = true)}
					>
						{t('journal-clear')}
					</button>
				</div>
				<p class="file">{file[0]}<code>{journalFileName(journal)}</code>{file[1]}</p>
			</section>
		{:else}
			<div class="buttons">
				<button type="button" class="button is-main" onclick={start} bind:this={starter}>
					{t('journal-start')}
				</button>
			</div>
		{/if}
		<div class="lists">
			{@render list(t('journal-keeps'), kept, 'check')}
			{@render list(t('journal-never'), neverKept, 'close')}
		</div>
		<p class="note">{t('journal-note')}</p>
	</div>
</main>
<Confirmation
	bind:open={clearing}
	question={t('journal-clear-question')}
	lost={count === 0 ? t('journal-clear-nothing') : t('journal-clear-lost', { count })}
	action={t('journal-clear-action')}
	onconfirm={clear}
/>

<style>
	/* One column in the middle of the screen, read from top to bottom; it scrolls where the window
	   lacks room. */
	main {
		display: grid;
		align-items: center;
		overflow: hidden auto;
		background: var(--surface);
	}

	/* As wide as the mock-up draws it, on a large screen too. */
	.column {
		box-sizing: border-box;
		width: 720px;
		margin: 0 auto;
		padding: var(--space-40) 0;
	}

	h1 {
		margin: 0 0 var(--space-8);
		font: var(--weight-strong) var(--size-display) / var(--line-title) var(--font-text);
	}

	p {
		margin: 0;
	}

	strong {
		font-weight: var(--weight-strong);
	}

	.lead {
		font-size: var(--size-lead);
		line-height: var(--line-reading);
	}

	.buttons {
		display: flex;
		gap: var(--space-8);
		margin-top: var(--space-24);
	}

	/* The buttons of a page, larger than those of a panel. */
	.buttons > .button {
		padding: var(--space-8) var(--space-16);
	}

	.button:disabled {
		color: var(--weak);
		opacity: 0.55;
		cursor: default;
	}

	/* Clear, apart from the two others, at the other end of the row. */
	.clear {
		margin-left: auto;
	}

	/* While the journal runs: its state, its buttons and its file, on a band of their own. */
	.state {
		margin-top: var(--space-24);
		padding: var(--space-16) var(--space-16) var(--space-12);
		border-radius: var(--radius);
		background: var(--band);
	}

	.state .buttons {
		margin-top: var(--space-16);
	}

	.status {
		display: flex;
		align-items: center;
		gap: var(--space-8);
	}

	.written {
		color: var(--weak);
	}

	/* The pale amber of the banner of a browser that refuses to save. */
	.warning {
		margin-top: var(--space-12);
		padding: var(--space-8) var(--space-12);
		border-radius: var(--radius);
		background: var(--accent-soft);
	}

	.file {
		margin-top: var(--space-12);
		color: var(--weak);
		font-size: var(--size-small);
	}

	code {
		color: var(--text);
		font: var(--weight-code) var(--size-code-in-text) var(--font-code);
	}

	.lists {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-40);
		margin-top: var(--space-40);
	}

	h2 {
		margin: 0 0 var(--space-12);
		font: var(--weight-strong) var(--size-lead) / var(--line-title) var(--font-text);
	}

	ul {
		display: grid;
		gap: var(--space-8);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		gap: var(--space-8);
	}

	/* The icon of a line, on the middle of its lowercase letters. */
	.icon {
		flex: none;
		margin-top: 2px;
		color: var(--weak);
	}

	.note {
		margin-top: var(--space-24);
		color: var(--weak);
	}
</style>
