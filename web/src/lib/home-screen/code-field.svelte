<!-- The field of a level code, on the panel of a level locked (see Home screen in specs.md): a
     flat field without border, darker than the panel, and **Unlock**, gray while nothing is typed
     and amber from the first letter, since it answers from then on. As soon as the code typed is
     right, whatever its case, it turns teal, the note under it names the level of the code, and
     **Unlock** pops, the robot crossing it under the pointer; **Unlock** or Enter then opens that
     level. A code that opens no level shows only on **Unlock** or Enter, so that a code still being
     typed is never blamed: it turns red, the note says so, and **Unlock** is gray again, until the
     learner types again. -->
<script lang="ts">
	import { worldElements } from '#lib/elements.ts';
	import { t } from '#lib/i18n.ts';
	import type { CodeMatch } from './level-panel.ts';

	interface Props {
		/** The level of a code typed, if a level has it. */
		findCode: (typed: string) => CodeMatch | undefined;
		/** Opens the level of a right code, by its number. */
		onunlock: (number: number) => void;
	}

	let { findCode, onunlock }: Props = $props();

	const id = $props.id();
	const field = `${id}-field`;
	const note = `${id}-note`;

	/** What the learner has typed. */
	let typed = $state('');

	/** Whether **Unlock** or Enter has tried what is typed, which no level has. */
	let refused = $state(false);

	/** The level of the code typed, as soon as it is right. */
	const match = $derived(findCode(typed));

	/**
	 * Whether **Unlock** is amber as a main button: something is typed, neither refused nor right
	 * yet. A right code has the amber of `robot-crossing` instead: the hover of `is-main` would hide
	 * the paint of the robot.
	 */
	const lit = $derived(match === undefined && typed.trim() !== '' && !refused);

	/** The note under the field. */
	const said = $derived.by(() => {
		if (match?.open === true) return t('home-code-open', { level: match.level });
		if (match !== undefined) return t('home-code-right', { level: match.level });
		return refused ? t('home-code-wrong') : t('home-code-about');
	});

	/**
	 * Whether the pointer has moved over **Unlock** since the learner last typed, which lets its
	 * robot cross it once the code is right, as on the main buttons (shell/bar-button.svelte): a pointer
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
			class:is-main={lit}
			class:robot-crossing={match !== undefined}
			class:is-pointed={crosses}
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

	/* Gray while there is nothing to try, as a button with a text, and amber once there is, as a main
	   button (styles/button.css). A right code makes it pop, and the robot crosses it under the
	   pointer as it crosses **Play** (styles/crossing.css), at the height of this button: a robot of
	   28 pixels, 2 pixels under its top, which starts 34 pixels before the button, the paint ending
	   16 pixels after its left edge, as the mock-up tunes them by eye. */
	.unlock {
		--crossing-size: 28px;
		--crossing-top: 2px;
		--crossing-start: 34px;
		--crossing-lead: 16px;
		flex: 1;
		padding-block: 0;
	}

	.right .unlock {
		box-shadow: var(--control-shadow);
		font-weight: var(--weight-strong);
		animation: pop var(--duration-appear) var(--ease-pop);
	}

	@keyframes pop {
		from {
			transform: scale(0.9);
		}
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

	/* Nothing moves for a learner who asked for less motion: **Unlock** is only amber. */
	@media (prefers-reduced-motion: reduce) {
		.right .unlock {
			animation: none;
		}
	}
</style>
