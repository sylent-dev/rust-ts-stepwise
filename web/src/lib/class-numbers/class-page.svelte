<!-- The page of the numbers of the class, at `/journal/class`, which no screen names (see Numbers of
     the class in specs.md): the teacher gives the files of the session journals, dropped anywhere on
     the window or chosen with the button of the card, then reads where the game blocked the class.
     The files are read here, in the browser, and go with the page. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { t } from '#lib/i18n.ts';
	import type { LevelEntry } from '#lib/levels/levels.ts';
	import type { Section } from '#lib/manual/manual.ts';
	import Header from '#lib/shell/header.svelte';
	import { type ClassFiles, NO_FILES, readFiles, withFiles } from './class-files.ts';
	import LevelsTable from './levels-table.svelte';
	import StartCard from './start-card.svelte';

	interface Props {
		/** The levels of the website, in their order. */
		levels: readonly LevelEntry[];
		/** The manual, whose titles name the errors. */
		manual: readonly Section[];
	}

	let { levels, manual }: Props = $props();

	let files: ClassFiles = $state.raw(NO_FILES);

	/** Whether the numbers of the levels show, in place of the card. */
	let reading = $state(false);

	/** Whether files are held over the window. */
	let held = $state(false);

	let chooser: HTMLInputElement | undefined = $state();
	let cardButton: HTMLButtonElement | undefined = $state();
	let levelsBlock: HTMLElement | undefined = $state();

	const count = $derived(files.journals.length);

	/** Shows the numbers of the levels or the card, the keyboard following on what has come. */
	async function show(levelsShown: boolean): Promise<void> {
		reading = levelsShown;
		await tick();
		(levelsShown ? levelsBlock : cardButton)?.focus();
	}

	/** Reads files: the card says what they hold, files dropped on the table too. */
	async function give(given: FileList | null | undefined): Promise<void> {
		if (!given || given.length === 0) return;
		const read = await readFiles(given);
		files = withFiles(files, read);
		await show(false);
	}

	/** Whether what is dragged over the window is files: a text is left to the browser. */
	function holdsFiles({ dataTransfer }: DragEvent): boolean {
		return dataTransfer?.types.includes('Files') ?? false;
	}

	function ondragover(event: DragEvent) {
		if (!holdsFiles(event)) return;
		// The browser would open the file in place of the page.
		event.preventDefault();
		held = true;
	}

	/** Out of the window, the pointer goes to no element. */
	function ondragleave({ relatedTarget }: DragEvent) {
		if (relatedTarget === null) held = false;
	}

	function ondrop(event: DragEvent) {
		if (!holdsFiles(event)) return;
		event.preventDefault();
		held = false;
		void give(event.dataTransfer?.files);
	}
</script>

<svelte:window {ondragover} {ondragleave} {ondrop} />

<Header back="home" banner={false} />
<main class:held>
	{#if reading}
		<!-- It takes the keyboard, which scrolls it. -->
		<section class="levels" tabindex="-1" aria-labelledby="class-levels" bind:this={levelsBlock}>
			<div class="column">
				<h1 id="class-levels">{t('class-levels')}</h1>
				<LevelsTable journals={files.journals} {levels} {manual} />
			</div>
		</section>
	{:else}
		<div class="stage">
			<StartCard
				{files}
				{held}
				bind:button={cardButton}
				onchoose={() => chooser?.click()}
				onstart={() => void show(true)}
			/>
		</div>
	{/if}
</main>
<footer>
	<p>{count === 0 ? t('class-no-files') : t('class-files', { count })}</p>
	{#if reading}
		<button type="button" class="button" onclick={() => void show(false)}>{t('class-back')}</button>
	{/if}
</footer>
<input
	type="file"
	multiple
	hidden
	accept=".json,application/json"
	bind:this={chooser}
	onchange={({ currentTarget }) => {
		void give(currentTarget.files).finally(() => {
			// The same files chosen again are read again.
			currentTarget.value = '';
		});
	}}
/>

<style>
	main {
		position: relative;
		display: grid;
	}

	/* What is projected: white in both themes, its card sized after it (class-card.svelte). */
	.stage {
		container-type: size;
		display: grid;
		place-items: center;
		overflow: hidden;
		background: var(--stage);
	}

	/* Files held over the window may be dropped anywhere: the whole of it says so. */
	.held::after {
		content: '';
		position: absolute;
		inset: var(--space-12);
		border: 6px dashed var(--accent);
		border-radius: var(--space-12);
		pointer-events: none;
	}

	.levels {
		overflow: hidden auto;
		min-height: 0;
		background: var(--surface);
	}

	/* It takes the keyboard by itself, with nothing to show on the whole block. */
	.levels:focus-visible {
		outline: none;
	}

	/* As wide as the mock-up draws it, on a large screen too. */
	.column {
		box-sizing: border-box;
		max-width: 1200px;
		margin: 0 auto;
		padding: var(--space-24) var(--space-40) var(--space-12);
	}

	h1 {
		margin: 0 0 var(--space-16);
		font: var(--weight-strong) var(--size-display) / var(--line-title) var(--font-name);
	}

	footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		box-sizing: border-box;
		height: var(--header-height);
		padding: 0 var(--space-16);
		background: var(--band);
		color: var(--weak);
	}

	p {
		margin: 0;
	}
</style>
