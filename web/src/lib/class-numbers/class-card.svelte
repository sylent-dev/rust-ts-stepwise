<!-- The card that the page of the numbers of the class projects (see Numbers of the class in
     specs.md): a white sheet, the same in both themes, as high as what it says, its button along its
     bottom. It is the same card from the first point to the last words of the robot, whose bubble it
     becomes: it moves from what it said to what it says (card-motion.ts), so that its button keeps
     the keyboard. Its sizes follow the window, so
     that it is read from the back of a classroom: `cqw` and `cqh` are a hundredth of the width and
     of the height of the stage that holds it, which is a container. They were tuned by eye by the
     owner on the mock-up, and aren't on the scale of the design system (see Exceptions in
     docs/design-system.md). -->
<script lang="ts">
	import { type Snippet, tick, untrack } from 'svelte';
	import BarButton from '#lib/shell/bar-button.svelte';
	import { type CardMove, lookOf, moveCard } from './card-motion.ts';

	interface Props {
		/** The button, for the one that gives it the focus. */
		button?: HTMLButtonElement | undefined;
		/** The text of the button; without one, the card has no button, and stands higher. */
		action: string | undefined;
		onaction: () => void;
		/** What the card is about: it moves when this changes, and only then. */
		about: unknown;
		/** How it moves to what it says now. */
		move: CardMove;
		/** The card of a number, the report, which is wider, or what the robot says. */
		look?: 'card' | 'report' | 'bubble';
		/** What the card says, each of its lines marked by `data-line`. */
		children: Snippet;
	}

	let {
		button = $bindable(),
		action,
		onaction,
		about,
		move,
		look = 'card',
		children
	}: Props = $props();

	let card: HTMLElement | undefined = $state();

	/** What the card was about, before a change. */
	let wasAbout: unknown;

	// Before the page changes: the card still shows what it said.
	$effect.pre(() => {
		const changed = about !== wasAbout;
		wasAbout = about;
		const shown = untrack(() => card);
		// Hidden by the table of the levels, the card has nothing to move from.
		if (!changed || !shown || shown.offsetHeight === 0) return;
		const before = lookOf(shown);
		const to = untrack(() => move);
		void tick().then(() => {
			moveCard(shown, before, to);
		});
	});

	/** A double click goes on by one card, as a click: the class has to read each. */
	function onclick({ detail }: MouseEvent) {
		if (detail <= 1) onaction();
	}

	/** So does Enter held down, which would click again at each of its repeats. */
	function onkeydown(event: KeyboardEvent) {
		if (event.repeat && event.key === 'Enter') event.preventDefault();
	}
</script>

<section class={['card', look]} class:raised={action === undefined} bind:this={card}>
	{#if look === 'bubble'}<i class="tail" aria-hidden="true"></i>{/if}
	<!-- A screen reader hears what the card says as it changes. -->
	<div class="says" role="status">{@render children()}</div>
	{#if action !== undefined}
		<div class="foot">
			<BarButton bind:element={button} {onclick} {onkeydown}>{action}</BarButton>
		</div>
	{/if}
</section>

<style>
	.card {
		--card-width: 33cqw;
		--round: 1cqh;
		--line: 0.176cqw;
		position: relative;
		isolation: isolate;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		width: var(--card-width);
		/* Its foot stays at the same place, whatever its height. */
		margin-bottom: 5cqh;
		border-radius: var(--round);
		box-shadow:
			0 1cqh 2cqh var(--stage-shadow-near),
			0 3cqh 7cqh var(--stage-shadow-far);
		color: var(--world-ink);
	}

	.report {
		--card-width: 44cqw;
	}

	/* The last words have no button: they go up to the eyes of the robot. */
	.raised {
		margin-bottom: 38cqh;
	}

	/* The tail of the bubble, toward the eyes of the robot. */
	.tail {
		position: absolute;
		z-index: -1;
		top: 3.4cqh;
		right: calc(100% - 1px);
		width: 4.4cqw;
		height: 7cqh;
		filter: drop-shadow(0 0.8cqh 1cqh var(--stage-shadow-far));
	}

	.tail::before {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--stage);
		clip-path: polygon(100% 0, 0 38%, 100% 100%);
	}

	/* Its border is ink under the card, thicker below, which fades up its sides and is gone before
	   its top. */
	.card::before,
	.card::after {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0;
		border-radius: var(--round);
		background: var(--stage);
	}

	.card::before {
		inset: calc(var(--line) * 2) calc(var(--line) * -1) calc(var(--line) * -4);
		border-radius: calc(var(--round) + var(--line));
		background: linear-gradient(to top, var(--world-ink) calc(var(--line) * 4), transparent 80%);
	}

	/* While the card takes its new size, it cuts what it says, never its button. */
	.says {
		flex: 1;
		min-height: 0;
		overflow: hidden;
	}

	/* The button of the other panels, larger: the robot that crosses it follows its height. */
	.foot {
		--bar-height: 5cqw;
		--bar-size: 2.1cqw;
		--crossing-size: calc(var(--bar-height) - 6px);
		--crossing-start: calc(var(--bar-height) * 1.05);
		--crossing-lead: calc(var(--bar-height) / 2);
		flex: none;
		overflow: hidden;
		border-radius: 0 0 var(--round) var(--round);
	}
</style>
