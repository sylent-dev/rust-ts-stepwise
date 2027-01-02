<!-- The page of the numbers of the class, at `/journal/class`, which no screen names (see Numbers of
     the class in specs.md): the teacher gives the files of the session journals, dropped anywhere on
     the window or chosen with the button of the card, shows the class its numbers, the technical
     inspection of the robot, which starts with a film, then reads where the game blocked the class,
     in a table. The files are read here, in the browser, and go with the page. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { t } from '#lib/i18n.ts';
	import type { LevelEntry } from '#lib/levels/levels.ts';
	import type { Section } from '#lib/manual/manual.ts';
	import Header from '#lib/shell/header.svelte';
	import { ignoreHeldEnter } from '#lib/shell/held-enter.ts';
	import { type ClassFiles, NO_FILES, readFiles, withFiles } from './class-files.ts';
	import { classPoints } from './class-points.ts';
	import { isStill } from './card-motion.ts';
	import { FILES_STEP, FIRST_POINT, firstStep, type InspectionStep } from './inspection.ts';
	import Inspection from './inspection.svelte';
	import { classLevels } from './level-numbers.ts';
	import LevelsTable from './levels-table.svelte';
	import { startOf } from './start.ts';

	interface Props {
		/** The levels of the website, in their order. */
		levels: readonly LevelEntry[];
		/** The manual, whose titles name the errors. */
		manual: readonly Section[];
	}

	let { levels, manual }: Props = $props();

	let files: ClassFiles = $state.raw(NO_FILES);

	/** Where the inspection stands, which waits there while the table shows. */
	let step: InspectionStep = $state.raw(FILES_STEP);

	/** Whether the table of the levels shows, in place of the inspection. */
	let reading = $state(false);

	/** Whether files are held over the window. */
	let held = $state(false);

	let chooser: HTMLInputElement | undefined = $state();
	let cardButton: HTMLButtonElement | undefined = $state();
	let levelsBlock: HTMLElement | undefined = $state();

	const count = $derived(files.journals.length);
	const ready = $derived(startOf(files) === 'ready');
	const numbers = $derived(
		classLevels(
			files.journals,
			levels.map(({ name }) => name)
		)
	);
	const points = $derived(classPoints(files.journals, numbers.levels));

	/** Gives the keyboard to the button of the card, which may still be on its way up. */
	function focusCard() {
		cardButton?.focus({ preventScroll: true });
	}

	/** Shows the table of the levels or the card, the keyboard following on what has come. */
	async function show(levelsShown: boolean): Promise<void> {
		reading = levelsShown;
		await tick();
		if (levelsShown) levelsBlock?.focus();
		else focusCard();
	}

	/**
	 * Reads files: the card says what they hold, whatever the page showed. Files let go of stay held
	 * until they are read, so that the card changes once.
	 */
	async function give(given: FileList | null | undefined): Promise<void> {
		const read = await readFiles(given ?? []);
		held = false;
		if (read.length === 0) return;
		files = withFiles(files, read);
		step = FILES_STEP;
		await show(false);
	}

	/** Shows the first point, once the film has played or is left: the keyboard goes on from there. */
	async function showFirstPoint(): Promise<void> {
		step = FIRST_POINT;
		await tick();
		focusCard();
	}

	/** Plays the inspection again from its start. */
	async function startOver(): Promise<void> {
		const first = firstStep(isStill());
		if (first.kind === 'film') step = first;
		else await showFirstPoint();
	}

	/** Gives the keyboard to the button that leaves the film, the only one that the film has. */
	function takeKeyboard(skip: HTMLButtonElement) {
		skip.focus({ preventScroll: true });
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
		void give(event.dataTransfer?.files);
	}
</script>

<svelte:window {ondragover} {ondragleave} {ondrop} />

<Header back="home" banner={false} />
<main class:held>
	{#if reading}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex (a block that scrolls is reached by Tab, so that the keyboard scrolls it) -->
		<section class="levels" tabindex="0" aria-labelledby="class-levels" bind:this={levelsBlock}>
			<div class="column">
				<h1 id="class-levels">{t('class-levels')}</h1>
				<LevelsTable {numbers} {levels} {manual} />
			</div>
		</section>
	{/if}
	<Inspection
		{files}
		{held}
		{points}
		bind:step
		hidden={reading}
		bind:button={cardButton}
		onchoose={() => chooser?.click()}
		onparked={() => void showFirstPoint()}
	/>
</main>
<footer>
	<p>{count === 0 ? t('class-no-files') : t('class-files', { count })}</p>
	{#if step.kind !== 'files' && !reading}
		<!-- On the left of the others, which stay where they are once it is gone: a second click on it
		     falls on nothing. -->
		{#if step.kind === 'film'}
			<button
				type="button"
				class="button"
				onclick={() => void showFirstPoint()}
				onkeydown={ignoreHeldEnter}
				{@attach takeKeyboard}
			>
				{t('class-skip')}
			</button>
		{/if}
		<button type="button" class="button" onclick={() => void startOver()}>{t('class-again')}</button
		>
	{/if}
	{#if ready}
		<!-- It keeps its size, whichever of its two names it says. -->
		<button type="button" class="button two-names" onclick={() => void show(!reading)}>
			<span class:unsaid={reading}>{t('class-levels')}</span>
			<span class:unsaid={!reading}>{t('class-back')}</span>
		</button>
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
		gap: var(--space-8);
		box-sizing: border-box;
		height: var(--header-height);
		padding: 0 var(--space-16);
		background: var(--band);
		color: var(--weak);
	}

	p {
		margin: 0 auto 0 0;
	}

	.two-names {
		display: inline-grid;
	}

	.two-names span {
		grid-area: 1 / 1;
	}

	.unsaid {
		visibility: hidden;
	}
</style>
