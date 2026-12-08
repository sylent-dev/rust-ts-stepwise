<!-- The field of a level code, on the panel of a level locked (see Home screen in specs.md): a
     flat field without border, darker than the panel, and **Unlock**. As soon as the code typed is
     right, whatever its case, it turns teal, the note under it names the level of the code, and
     **Unlock** lights up in amber, the robot crossing it under the pointer; **Unlock** or Enter
     then opens that level. A code that opens no level shows only on **Unlock** or Enter, so that a
     code still being typed is never blamed: it turns red, and the note says so, until the learner
     types again. -->
<script lang="ts">
	import { worldElements } from '#lib/elements.ts';
	import { t } from '#lib/i18n.ts';
	import type { CodeMatch } from './level-panel.ts';

	interface Props {
		/** The level of a code typed, if a level has it. */
		find: (typed: string) => CodeMatch | undefined;
		/** Opens the level of a right code, by its number. */
		onunlock: (number: number) => void;
	}

	let { find, onunlock }: Props = $props();

	const id = $props.id();
	const field = `${id}-field`;
	const note = `${id}-note`;

	/** What the learner has typed. */
	let typed = $state('');

	/** Whether **Unlock** or Enter has tried what is typed, which no level has. */
	let refused = $state(false);

	/** The level of the code typed, as soon as it is right. */
	const match = $derived(find(typed));

	/** The note under the field. */
	const said = $derived.by(() => {
		if (match?.open === true) return t('home-code-open', { level: match.level });
		if (match !== undefined) return t('home-code-right', { level: match.level });
		return refused ? t('home-code-wrong') : t('home-code-about');
	});

	/**
	 * Whether the pointer has moved over **Unlock** since the learner last typed, which lets its
	 * robot cross it once it is lit, as on the main buttons (shell/bar-button.svelte): a pointer
	 * left still over it while the learner types the last letter would set the robot off on its
	 * own.
	 */
	let crosses = $state(false);

	/** The robot that crosses **Unlock** under the pointer, as the map draws it, turned right. */
	const crossingRobot = `url("${worldElements.robot}")`;

	/** Opens the level of the code typed, or blames a code that no level has; nothing when empty. */
	function unlock(): void {
		if (match !== undefined) onunlock(match.number);
		else if (typed.trim() !== '') refused = true;
	}
</script>

<div class="code" class:right={match !== undefined} class:refused>
	<label for={field}>{t('home-code-label')}</label>
	<div class="row">
		<input
			id={field}
			bind:value={typed}
			type="text"
			spellcheck="false"
			autocomplete="off"
			autocapitalize="characters"
			enterkeyhint="go"
			placeholder={t('home-code-example')}
			aria-invalid={refused}
			aria-describedby={note}
			oninput={() => {
				refused = false;
				crosses = false;
			}}
			onkeydown={(event) => {
				if (event.key !== 'Enter' || event.isComposing || event.repeat) return;
				event.preventDefault();
				unlock();
			}}
		/>
		<button
			type="button"
			class="button unlock"
			class:crosses
			style:--crossing-robot={crossingRobot}
			onclick={unlock}
			onpointermove={() => {
				crosses = true;
			}}
			onpointerleave={() => {
				crosses = false;
			}}
		>
			<span>{t('home-code-unlock')}</span>
		</button>
	</div>
	<p id={note} aria-live="polite">{said}</p>
</div>

<style>
	.code {
		margin-top: var(--space-12);
	}

	label {
		font-weight: var(--weight-strong);
	}

	.row {
		display: flex;
		gap: var(--space-8);
		margin-top: var(--space-4);
	}

	/* A code is two short words: the field holds 18 characters of code, and **Unlock** takes the
	   rest of the row; both 32 pixels high, as the mock-up tunes them by eye. */
	input {
		flex: none;
		box-sizing: border-box;
		width: 180px;
		height: 32px;
		padding: 0 var(--space-8);
		border: 0;
		border-radius: var(--radius);
		background: var(--field);
		color: var(--text);
		font: var(--weight-code) var(--size-code) var(--font-code);
	}

	/* The field stays flat, even with the focus, which its cursor shows; the code itself takes the
	   color of its state. */
	input:focus-visible {
		outline: none;
	}

	.refused input {
		color: var(--error);
	}

	.right input {
		color: var(--passed-text);
	}

	/* Gray at rest, as a button with a text; it keeps the order of its paint, its text and its
	   robot to itself. */
	.unlock {
		position: relative;
		isolation: isolate;
		flex: 1;
		padding-block: 0;
		overflow: hidden;
	}

	/* A right code lights it up with a small pop, in the amber of **Play**. */
	.right .unlock {
		background: var(--accent);
		color: var(--on-accent);
		font-weight: var(--weight-strong);
		animation: light-up var(--duration-appear) var(--ease-pop);
	}

	@keyframes light-up {
		from {
			transform: scale(0.9);
		}
	}

	/* Its text over the paint, under the robot. */
	span {
		position: relative;
		z-index: 1;
	}

	/* Under the pointer, the robot of the map crosses it, its paint covering the button behind it,
	   as on **Play**, at the height of this button: a robot of 28 pixels, 2 pixels under its top,
	   which starts 34 pixels before the button, the paint ending 16 pixels after its left edge, as
	   the mock-up tunes them by eye. When the pointer leaves, they fade together where they are,
	   then go back to the left, unseen. */
	.right .unlock::before,
	.right .unlock::after {
		content: '';
		position: absolute;
		pointer-events: none;
	}

	.right .unlock::before {
		z-index: -1;
		inset: 0 calc(100% + 16px) 0 0;
		opacity: 0;
		background: var(--accent-hover);
		transition:
			opacity var(--duration-appear) var(--ease-appear),
			right 0s var(--duration-appear);
	}

	.right .unlock::after {
		z-index: 2;
		top: 2px;
		left: -34px;
		width: 28px;
		height: 28px;
		opacity: 0;
		transform: rotate(90deg);
		background: var(--crossing-robot) center / contain no-repeat;
		transition:
			opacity var(--duration-appear) var(--ease-appear),
			left 0s var(--duration-appear);
	}

	.right .crosses:hover::before {
		right: -16px;
		opacity: 1;
		transition:
			right var(--duration-stroke) var(--ease-stroke),
			opacity 0s;
	}

	.right .crosses:hover::after {
		left: calc(100% + 4px);
		opacity: 1;
		transition:
			left var(--duration-stroke) var(--ease-stroke),
			opacity 0s;
	}

	p {
		margin: var(--space-4) 0 0;
		color: var(--weak);
		font-size: var(--size-small);
	}

	.refused p {
		color: var(--error);
	}

	.right p {
		color: var(--passed-text);
	}

	/* Nothing moves for a learner who asked for less motion: **Unlock** only lights up. */
	@media (prefers-reduced-motion: reduce) {
		.right .unlock {
			animation: none;
		}

		.right .unlock::before,
		.right .unlock::after {
			display: none;
		}

		.right .crosses:hover {
			background: var(--accent-hover);
		}
	}
</style>
