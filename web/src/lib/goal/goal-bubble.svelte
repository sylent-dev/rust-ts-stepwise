<!-- The bubble of the goal of a level (see Level screen in specs.md), under the place of the level
     in the header: the head of the robot says the title of the level, the goal under it, and
     **Let's go** along its whole bottom closes it. It blocks nothing: the learner may keep it open
     while typing in the code, and it leaves the keyboard where it is, unless the keys opened it
     (`takeKeys`). Escape, ×, or a press elsewhere closes it, but a press on what opens it,
     which opens and closes it itself. It is there at once, without a motion (see Motion in
     docs/design-system.md); on hover, the robot crosses **Let's go**, its paint covering the
     button behind it, which only lights up for a learner who asked for less motion. Once the
     learner has earned the hint, **Show hint** comes under the goal; asked, the hint takes its
     place, in a block of the tint of the bubble of the title, and stays there. On the right, a
     dark column, **New**, lists what the level brings: the words of the language, each on its
     chip, then, after a thin line, the commands of the screen, each name in bold with its keys on
     their caps under it, as the goal marks them; a level that brings nothing has no column.
     **Read the manual** comes with step 22. -->
<script lang="ts">
	import { logo, worldElements } from '#lib/elements.ts';
	import { t } from '#lib/i18n.ts';
	import type { Shortcut } from '#lib/shell/commands.ts';
	import IconButton from '#lib/shell/icon-button.svelte';
	import MarkedText from '#lib/shell/marked-text.svelte';
	import { screenInReach } from '#lib/shell/current-screen.svelte.ts';
	import ShortcutKeys from '#lib/shell/shortcut-keys.svelte';
	import type { Brought } from './brought.ts';

	interface Props {
		/** Its id, which what opens it names (`aria-controls`). */
		id: string;
		/** The title of the level, which the robot says. */
		title: string;
		/** The goal of the level, a marked text (see Code in a message in docs/design-system.md). */
		goal: string;
		/** The keys of the shortcuts of the screen, by the name of their row, which the goal names. */
		shortcuts: ReadonlyMap<string, Shortcut>;
		/** What the level brings, which its column **New** lists; nothing until the core has read it. */
		brought?: Brought | undefined;
		/**
		 * The hint of the level, a marked text, and whether the learner has asked for it, once they
		 * may: nothing before, nor for a level without hint.
		 */
		hint?: { text: string; shown: boolean } | undefined;
		/** **Show hint**: the learner asks for the hint, which then shows in its place. */
		onshowhint: () => void;
		/** Whether it shows. It closes itself, and says so here. */
		open: boolean;
		/**
		 * Whether it takes the keyboard, on **Let's go**, once it shows: the keys opened it, from the
		 * place of the level. It takes it once, and says so here.
		 */
		takeKeys?: boolean;
		/** **Let's go**: it closes the bubble, and the learner goes to the code. */
		onstart: () => void;
	}

	let {
		id,
		title,
		goal,
		shortcuts,
		brought,
		hint,
		onshowhint,
		open = $bindable(),
		takeKeys = $bindable(false),
		onstart
	}: Props = $props();

	const titleId = $derived(`${id}-title`);
	const goalId = $derived(`${id}-goal`);
	const hintId = $derived(`${id}-hint`);
	const newId = $derived(`${id}-new`);

	/** The words of the language that the level brings. */
	const words = $derived(brought?.words ?? []);

	/** The commands of the screen that the level brings, each with its text and its keys. */
	const commandRows = $derived(brought?.commands ?? []);

	/** Whether the level brings something: otherwise, the goal takes the whole width. */
	const bringsSomething = $derived(words.length > 0 || commandRows.length > 0);

	let root = $state<HTMLElement>();
	let start = $state<HTMLButtonElement>();
	let hintBlock = $state<HTMLElement>();

	/**
	 * Whether the hint takes the keyboard once it shows: the keys pressed **Show hint**, which goes
	 * away. A screen reader then reads it.
	 */
	let hintKeys = $state(false);

	$effect(() => {
		if (hintKeys && hint?.shown) {
			hintBlock?.focus();
			hintKeys = false;
		}
	});

	/** The robot that crosses **Let's go** on hover, as the map draws it, turned to the right. */
	const crossingRobot = `url("${worldElements.robot}")`;

	/** What names the bubble in a selector: what opens it (`aria-controls`). */
	const controls = $derived(`[aria-controls="${CSS.escape(id)}"]`);

	// It takes the keyboard once it shows, when the keys opened it.
	$effect(() => {
		if (open && takeKeys) {
			start?.focus();
			takeKeys = false;
		}
	});

	/**
	 * The button that opens the bubble with the keys, the title of the level in the header, which
	 * takes the keyboard back when the bubble closes while it holds it. The number of the level
	 * opens it too, but under the mouse alone.
	 */
	function opener(): HTMLElement | undefined {
		const found = document.querySelector(`${controls}:not([tabindex="-1"])`);
		return found instanceof HTMLElement ? found : undefined;
	}

	// The bubble closes while the keyboard is in it, whatever closes it: the keyboard goes back to
	// the title that opened it, before the browser drops it as the bubble hides.
	$effect.pre(() => {
		if (!open && root?.contains(document.activeElement)) opener()?.focus();
	});

	/**
	 * Escape closes it, wherever the keyboard is on the screen, but for an Escape that something
	 * took before, as a menu of the header that it closes, or that ends a key that writes an accent
	 * in two presses. It goes on to the code after it, where it is the Escape that lets Tab leave
	 * the code. Nothing is heard under a panel, nor under a message in place of the screen, where
	 * the bubble waits.
	 */
	function onkeydown(event: KeyboardEvent) {
		if (!open || event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
		if (screenInReach()) open = false;
	}

	/** A press elsewhere closes it, but on what opens it, which closes it itself. */
	function onpress(event: PointerEvent) {
		const target = event.target;
		if (!open || !(target instanceof Element) || !screenInReach()) return;
		if (root?.contains(target) || target.closest(controls)) return;
		open = false;
	}

	/** A press of the mouse moves no focus: the keyboard stays where it was, the code most often. */
	function keepFocus(event: MouseEvent) {
		event.preventDefault();
	}
</script>

<svelte:window {onkeydown} onpointerdowncapture={onpress} />

<div
	bind:this={root}
	{id}
	class="bubble"
	role="dialog"
	aria-labelledby={titleId}
	aria-describedby={hint?.shown ? `${goalId} ${hintId}` : goalId}
	hidden={!open}
>
	<div class="columns">
		<div class="main">
			<div class="says">
				<img class="robot" src={logo} alt="" />
				<h2 id={titleId}>{title}</h2>
			</div>
			<p id={goalId}><MarkedText text={goal} {shortcuts} /></p>
			{#if hint?.shown}
				<!-- Its name says what it is, and its text describes it, as it describes the bubble: a
			     name set on the block would take the place of its text in a description. -->
				<p
					bind:this={hintBlock}
					class="hint"
					role="note"
					aria-label={t('goal-hint')}
					aria-describedby={hintId}
					tabindex="-1"
				>
					<span id={hintId}><MarkedText text={hint.text} {shortcuts} /></span>
				</p>
			{:else if hint}
				<div class="links">
					<!-- A click from the keyboard, Enter or Space, has no detail: the hint takes it. -->
					<button
						type="button"
						class="link"
						onmousedown={keepFocus}
						onclick={(event) => {
							hintKeys = event.detail === 0;
							onshowhint();
						}}
					>
						{t('goal-show-hint')}
					</button>
				</div>
			{/if}
		</div>
		{#if bringsSomething}
			<!-- A part of the bubble under its title, as a list of the panel of the commands: a group,
			     never a landmark of the page. -->
			<div class="new" role="group" aria-labelledby={newId}>
				<h3 id={newId}>{t('goal-new')}</h3>
				<ul>
					{#each words as word (word)}
						<li class="word"><code>{word}</code></li>
					{/each}
					{#each commandRows as { name, label, keys } (name)}
						<li class="command">
							<strong>{label}</strong>
							{#if keys}
								<ShortcutKeys shortcut={keys} spoken caps side />
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/if}
	</div>
	<div class="close">
		<IconButton
			icon="close"
			label={t('goal-close')}
			zone={bringsSomething ? 'side' : 'pop'}
			onmousedown={keepFocus}
			onclick={() => {
				open = false;
			}}
		/>
	</div>
	<button
		bind:this={start}
		type="button"
		class="start"
		style:--crossing-robot={crossingRobot}
		onmousedown={keepFocus}
		onclick={onstart}
	>
		<span>{t('goal-start')}</span>
	</button>
</div>

<style>
	/* Under the place of the level, 8 pixels under the header, centered on the crossing of the two
	   columns as the place is (shell/place.svelte); 500 pixels wide, as the mock-up draws it. It
	   stands over the code and the map, under a menu of the header and the number of the level. */
	.bubble {
		position: absolute;
		z-index: var(--layer-goal);
		top: calc(100% + var(--space-8));
		left: var(--crossing, 50%);
		width: 500px;
		box-sizing: border-box;
		overflow: hidden;
		transform: translateX(-50%);
		background: var(--pop);
		color: var(--text);
		box-shadow: var(--pop-shadow);
	}

	/* The goal, then the column of what is new on its right, as high as the goal. */
	.columns {
		display: flex;
		align-items: stretch;
	}

	.main {
		flex: 1;
		min-width: 0;
		padding: var(--space-16);
	}

	/* The head of the robot says the title of the level, in a bubble whose corners follow the size
	   of its text, its point toward the robot. */
	.says {
		display: flex;
		align-items: center;
		gap: var(--space-12);
	}

	.robot {
		flex: none;
		height: 44px;
	}

	/* On Night Desk, the dark outline of the robot fades into the bubble: the white of its head
	   lines up with the text, 2 pixels to the left, tuned by eye on the mock-up. */
	:global(:root[data-theme='night-desk']) .robot {
		margin-left: -2px;
	}

	h2 {
		position: relative;
		margin: 0;
		padding: var(--space-8) var(--space-12);
		border-radius: var(--radius-bubble);
		background: var(--goal-bubble);
		font: var(--weight-strong) var(--size-title) / var(--line-title) var(--font-name);
	}

	/* Its point: a square of 12 pixels turned a quarter, half out of the bubble, as the mock-up
	   draws it. */
	h2::before {
		content: '';
		position: absolute;
		top: 50%;
		left: -6px;
		width: 12px;
		height: 12px;
		transform: translateY(-50%) rotate(45deg);
		background: var(--goal-bubble);
	}

	p {
		margin: var(--space-12) 0 0;
	}

	/* The hint once asked, in place of its button: a block of the tint of the bubble of the title,
	   which the robot says too (decided on 2026-12-02). */
	.hint {
		padding: var(--space-8) var(--space-12);
		border-radius: var(--radius);
		background: var(--goal-bubble);
	}

	/* The links under the goal: a slate background, as the walls, lighter on hover, without a
	   border. */
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-8);
		margin-top: var(--space-16);
	}

	/* Its text sits half a pixel high, tuned by eye on the owner's screen (see Spacing in
	   docs/design-system.md). */
	.link {
		padding: 4.5px var(--space-12) 5.5px;
		border: 0;
		border-radius: var(--radius);
		background: var(--goal-link);
		color: var(--on-goal-link);
		font-weight: var(--weight-control);
		white-space: nowrap;
	}

	.link:hover {
		background: var(--goal-link-hover);
	}

	/* What is new: a dark column, its title in the cyan of the eyes of the robot, 132 pixels wide
	   at least, as the mock-up draws it, growing to its longest word or keys, the goal giving it
	   room: `right_is_clear()` is wider. */
	.new {
		display: flex;
		flex: none;
		flex-direction: column;
		gap: var(--space-6);
		min-width: 132px;
		box-sizing: border-box;
		padding: var(--space-16) var(--space-12);
		background: var(--goal-side);
		color: var(--on-goal-side);
	}

	h3 {
		margin: 0 0 var(--space-4);
		color: var(--new);
		font: var(--weight-strong) var(--size-label) var(--font-text);
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* A row of the column: a word on its chip, or a command of the screen, its name in bold, then
	   its keys on their caps under it. */
	li {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-2);
	}

	strong {
		font-weight: var(--weight-strong);
	}

	/* The commands after the words, a thin line between them, as between two groups of rows of a
	   menu. */
	.word + .command {
		margin-top: var(--space-4);
		padding-top: var(--space-8);
		border-top: 1px solid var(--goal-side-line);
	}

	/* A word of the language, alone on its line, in the font of the code as the list of the
	   command menu, on its chip all the same, so that a sign alone (`-`, `=`) reads as code (see
	   Code in a message in docs/design-system.md). */
	code {
		padding: 0 var(--space-4);
		border-radius: var(--radius);
		background: var(--goal-side-veil);
		font: var(--weight-code) var(--size-code) / var(--line-code) var(--font-code);
		font-variant-ligatures: none;
		white-space: nowrap;
	}

	/* The cross in the top right corner, beside the title. */
	.close {
		position: absolute;
		top: var(--space-8);
		right: var(--space-8);
	}

	/* **Let's go**: an amber bar along the whole bottom, against its sides, 50 pixels high as the
	   mock-up draws it. It keeps the order of its paint, its text and its robot to itself, so that
	   the paint lies behind them, and behind the ring of the keyboard. */
	.start {
		position: relative;
		isolation: isolate;
		display: block;
		width: 100%;
		height: 50px;
		padding: 0;
		overflow: hidden;
		border: 0;
		background: var(--accent);
		color: var(--on-accent);
		font: var(--weight-strong) var(--size-title) var(--font-name);
	}

	/* Its text over the paint, under the robot. */
	.start span {
		position: relative;
		z-index: 1;
	}

	/* On hover, the robot of the map crosses the button at its own size, over the text, and leaves
	   by the right; the paint behind it covers the whole button. Its center and the edge of the
	   paint keep together: the paint ends 26 pixels after the left edge of the robot, which starts
	   52 pixels before the button, 3 pixels under its top, as the mock-up tunes them. When the
	   pointer leaves, the robot and the paint fade together where they are, then go back to the
	   left, unseen: a pointer that comes back meanwhile sets them off again from there, together. */
	.start::before,
	.start::after {
		content: '';
		position: absolute;
		pointer-events: none;
	}

	.start::before {
		z-index: -1;
		inset: 0 calc(100% + 26px) 0 0;
		opacity: 0;
		background: var(--accent-hover);
		transition:
			opacity var(--duration-appear) var(--ease-appear),
			right 0s var(--duration-appear);
	}

	.start::after {
		z-index: 2;
		top: 3px;
		left: -52px;
		width: 44px;
		height: 44px;
		opacity: 0;
		transform: rotate(90deg);
		background: var(--crossing-robot) center / contain no-repeat;
		transition:
			opacity var(--duration-appear) var(--ease-appear),
			left 0s var(--duration-appear);
	}

	.start:hover::before {
		right: -26px;
		opacity: 1;
		transition:
			right var(--duration-stroke) var(--ease-stroke),
			opacity 0s;
	}

	.start:hover::after {
		left: calc(100% + 4px);
		opacity: 1;
		transition:
			left var(--duration-stroke) var(--ease-stroke),
			opacity 0s;
	}

	/* Nothing moves for a learner who asked for less motion: the button only lights up. */
	@media (prefers-reduced-motion: reduce) {
		.start::before,
		.start::after {
			display: none;
		}

		.start:hover {
			background: var(--accent-hover);
		}
	}
</style>
