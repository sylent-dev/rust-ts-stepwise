<!-- The console, under the map (see Console in specs.md): the log of the last **Run** of the
     program shown (console-log.svelte.ts), in the font of the code. The lines that `print` wrote,
     in order, the last ones in sight while the program writes; the errors, a list, each one big button
     that puts the cursor at its place in the code, with under its sentences, beside the button,
     its link to its place in the manual, which opens in the tab of the manual; under the errors
     that kept the program from starting, why nothing moved; once a program of a level has ended,
     its messages: each goal not met, with the flag of the map, or the map passed, with a check.
     The block that places it gives it its name and its role (level-screen/panels.svelte): a tab
     beside the variables, or a title from 1,600 pixels wide, where the two stand side by side.

     It isn't read to a screen reader as it changes: a program may print thousands of lines in a
     second, and the status bar says already where the program stands. Only why a **Run** started
     nothing is read as it comes, since the bar stays `Ready` then. The block that scrolls takes a
     stop of Tab, so that the keyboard scrolls it in every browser, as Chrome and Firefox allow by
     themselves when it holds no button. -->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { resolve } from '$app/paths';
	import ErrorSentences from '#lib/errors/error-sentences.svelte';
	import { errorText, type ErrorText } from '#lib/errors/error-text.ts';
	import { runtimeErrorText } from '#lib/errors/runtime-error-text.ts';
	import { t } from '#lib/i18n.ts';
	import Icon from '#lib/icon.svelte';
	import { checkErrorPlace, runtimeErrorPlace } from '#lib/manual/error-places.ts';
	import { MANUAL_TAB, manualPath, type ManualPlace } from '#lib/manual/manual-link.ts';
	import { KEPT_LINES, shownLine, type ListedError, type LogView } from './console-log.svelte.ts';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		/** The log of the program shown; nothing while the screen has no program. */
		log: LogView | undefined;
		/** Puts the cursor at a place of the code, that of an error clicked. */
		onshow: (at: number) => void;
	}

	let { log, onshow, ...attributes }: Props = $props();

	/** The block that scrolls the lines. */
	let panel = $state<HTMLElement>();

	/**
	 * Whether the console keeps its last lines in sight as they come: until the learner scrolls
	 * up to read, and again once they are back at the end. Not a signal: only the scroll writes it,
	 * and the effects that read it run as the log changes.
	 */
	let following = true;

	function onscroll() {
		if (!panel) return;
		following = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1;
	}

	// A new report: the errors that the checks found from their first one, and a program that
	// starts from its end, which its lines follow.
	$effect(() => {
		const report = log?.report ?? 0;
		if (!panel || report === 0) return;
		following = log?.kind !== 'checked';
		panel.scrollTop = following ? panel.scrollHeight : 0;
	});

	// More lines, the error that stopped the program, or the messages of the level: in sight,
	// unless the learner reads above.
	// Once the lines kept are as many as the console keeps, a new one takes the place of the first
	// and the end stays where it was.
	$effect(() => {
		const shown = (log?.lines.length ?? 0) + (log?.errors.length ?? 0) + (log?.notes.length ?? 0);
		if (panel && following && shown > 0) panel.scrollTop = panel.scrollHeight;
	});

	/** The side of the icon of a message of the level, in pixels. */
	const ICON_SIZE = 14;

	/** The family and the two sentences of an error listed, of the checks or of the run. */
	function sentences(listed: ListedError): ErrorText {
		return listed.found === 'checks' ? errorText(listed.error) : runtimeErrorText(listed.error);
	}

	/** The place of the manual that explains an error listed; none for a mistake of the core. */
	function manualPlaceOf(listed: ListedError): ManualPlace | undefined {
		return listed.found === 'checks'
			? checkErrorPlace(listed.error)
			: runtimeErrorPlace(listed.error);
	}

	/** Keeps the keyboard where it was, the code most often, as the manual opens in its tab. */
	function keepFocus(event: MouseEvent) {
		event.preventDefault();
	}
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (a block that scrolls is reached by Tab, so that the keyboard scrolls it) -->
<div {...attributes} class="panel" tabindex="0" bind:this={panel} {onscroll}>
	{#if !log || log.kind === 'empty'}
		<p class="weak">{t('console-empty')}</p>
	{:else}
		{#if log.cut}
			<p class="weak cut">{t('console-cut', { kept: KEPT_LINES })}</p>
		{/if}
		{#if log.lines.length > 0}
			<div class="prints">
				{#each log.lines as line, index (index)}
					<div>{shownLine(line)}</div>
				{/each}
			</div>
		{/if}
		<!-- A list, which a screen reader counts, and in which each link to the manual is heard with
		     its error, its item: the links of several errors have the same name. -->
		{#if log.errors.length > 0}
			<ul class="errors">
				{#each log.errors as listed, index (index)}
					{@const place = manualPlaceOf(listed)}
					<li class="error">
						<button
							type="button"
							class="show"
							onclick={() => {
								onshow(listed.at);
							}}
						>
							<span class="line">{t('console-line', { line: listed.line })}</span>
							<ErrorSentences text={sentences(listed)} />
						</button>
						{#if place}
							<!-- The manual opens in a tab of its own, which a screen reader hears. -->
							<a
								class="manual error-link"
								href={resolve(manualPath(place))}
								target={MANUAL_TAB}
								onmousedown={keepFocus}
							>
								{t('console-read-manual')}
								<span class="said">{t('screen-other-tab')}</span>
							</a>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
		{#each log.notes as note, index (index)}
			<p class="note {note.kind}" style:--icon="{ICON_SIZE}px">
				<Icon name={note.kind === 'goal' ? 'flag' : 'check'} size={ICON_SIZE} />
				<span>{note.text}</span>
			</p>
		{/each}
	{/if}
	<!-- Read as it comes: the region is on the page before its sentence. -->
	<div role="status">
		{#if log?.kind === 'checked'}
			<p class="weak fix">{t('console-fix', { errors: log.errors.length })}</p>
		{/if}
	</div>
</div>

<style>
	/* Everything in the console is in the font of the code, as the editor. The lines scroll past
	   the height of the block. */
	.panel {
		height: 100%;
		overflow: auto;
		padding: var(--space-8) var(--space-16);
		font: var(--weight-code) var(--size-code-small) / var(--line-code-small) var(--font-code);
		font-variant-ligatures: none;
	}

	p {
		margin: 0;
	}

	.weak {
		color: var(--weak);
	}

	.cut {
		margin-bottom: var(--space-8);
	}

	/* A long line goes on to the next one, without scrolling sideways; an empty line keeps its
	   height. */
	.prints div {
		min-height: var(--line-code-small);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	/* Each kind of message leaves a little room around it. */
	.prints + .errors,
	.error + .error,
	.prints + .note,
	.note + .note,
	.fix {
		margin-top: var(--space-8);
	}

	/* A message of the level, in extra-bold: a goal not met with the red flag of the map, a map
	   passed in teal with a check. The icon, 14 pixels, stands in the middle of the first line of
	   its text. */
	.note {
		display: flex;
		align-items: flex-start;
		gap: var(--space-8);
		font-weight: var(--weight-code-strong);
	}

	.note :global(svg) {
		flex: none;
		margin-top: calc((var(--line-code-small) - var(--icon)) / 2);
	}

	.goal :global(svg) {
		color: var(--error);
	}

	.passed {
		color: var(--passed-text);
	}

	.errors {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* An error is one big button to its place in the code, which lights up whole on hover, its
	   link to the manual included; its line takes one column, so that the messages of a list line
	   up, and its link stands under its sentences (the class `error-link` of the styles). */
	.error {
		position: relative;
		display: grid;
		grid-template-columns: 7ch 1fr;
		column-gap: var(--space-12);
		margin: 0 calc(-1 * var(--space-6));
		padding: var(--space-2) var(--space-6);
		border-radius: var(--radius);
	}

	.error:hover {
		background: var(--chosen-soft);
	}

	/* The button takes the two columns of the error, and its click the whole error, but its link,
	   which stands above it. */
	.show {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: subgrid;
		padding: 0;
		border: 0;
		background: none;
		text-align: left;
	}

	.show::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
	}

	/* The ring of the keys around the whole error, as its light under the pointer: on the box
	   stretched over the error, never on the button, which holds its text without a margin. */
	.show:focus-visible {
		outline: none;
	}

	.show:focus-visible::after {
		outline: var(--focus-ring);
		outline-offset: var(--focus-offset);
	}

	.manual {
		position: relative;
		grid-column: 2;
	}

	/* The line of an error, in its red; its sentences have a component of their own
	   (errors/error-sentences.svelte). */
	.line {
		color: var(--error);
		font-weight: var(--weight-code-strong);
	}
</style>
