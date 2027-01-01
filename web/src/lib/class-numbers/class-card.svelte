<!-- The card that the page of the numbers of the class projects (see Numbers of the class in
     specs.md): a white sheet, the same in both themes, as high as what it says, its button along its
     bottom. Its sizes follow the window, so that it is read from the back of a classroom: `cqw` and
     `cqh` are a hundredth of the width and of the height of the stage that holds it, which is a
     container. They were tuned by eye by the owner on the mock-up, and aren't on the scale of the
     design system (see Exceptions in docs/design-system.md). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import BarButton from '#lib/shell/bar-button.svelte';

	interface Props {
		/** The button, for the one that gives it the focus. */
		button?: HTMLButtonElement | undefined;
		/** The text of the button. */
		action: string;
		onaction: () => void;
		/** What the card says. */
		children: Snippet;
	}

	let { button = $bindable(), action, onaction, children }: Props = $props();
</script>

<section class="card">
	<!-- A screen reader hears what the card says as it changes. -->
	<div class="says" role="status">{@render children()}</div>
	<div class="foot"><BarButton bind:element={button} onclick={onaction}>{action}</BarButton></div>
</section>

<style>
	.card {
		--round: 1cqh;
		--line: 0.176cqw;
		position: relative;
		isolation: isolate;
		box-sizing: border-box;
		width: 33cqw;
		border-radius: var(--round);
		box-shadow:
			0 1cqh 2cqh var(--stage-shadow-near),
			0 3cqh 7cqh var(--stage-shadow-far);
		color: var(--world-ink);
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

	/* The button of the other panels, larger: the robot that crosses it follows its height. */
	.foot {
		--bar-height: 5cqw;
		--bar-size: 2.1cqw;
		--crossing-size: calc(var(--bar-height) - 6px);
		--crossing-start: calc(var(--bar-height) * 1.05);
		--crossing-lead: calc(var(--bar-height) / 2);
		overflow: hidden;
		border-radius: 0 0 var(--round) var(--round);
	}
</style>
