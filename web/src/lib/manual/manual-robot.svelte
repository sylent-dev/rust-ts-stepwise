<!-- The robot of the large screen (see Manual in specs.md; mock-up: docs/mockups/interface.html,
     section Manual): only to fill the room left on the right of the text, the head of the robot,
     centered in it, says one sentence in a speech bubble above it, one per visit, drawn at random,
     and the next one at each click on its head, an easter egg to find. It never moves by itself,
     nor scrolls with the text, which the wheel still reaches through it. Each sentence holds on one
     line: the robot only shows where the longest one fits, measured, so that a longer translation
     shows it in a wider window alone. A decoration, which says nothing of the manual: a screen
     reader doesn't read it, and Tab doesn't reach its head. -->
<script lang="ts">
	import { logo } from '#lib/elements.ts';
	import { t } from '#lib/i18n.ts';
	import { firstSaying, nextSaying, SAYINGS, sayingMessage } from './sayings.ts';

	/** The sentence said. */
	let saying = $state(firstSaying(Math.random()));

	/** Whether a click brought it, and it pops: never the sentence of the visit. */
	let clicked = $state(false);

	/** The room for the bubble, inside its margins. */
	let room = $state(0);

	/** The width of the bubble of the longest sentence, once the page has drawn it. */
	let longest = $state(0);

	/** Whether the bubble of the longest sentence fits in the room. */
	const fits = $derived(longest > 0 && longest <= room);

	function sayNext() {
		saying = nextSaying(saying);
		clicked = true;
	}

	/** A press of the mouse moves no focus: the keyboard stays where it was, in the text most often. */
	function keepFocus(event: MouseEvent) {
		event.preventDefault();
	}
</script>

<div class="room" aria-hidden="true">
	<div class="stage" bind:clientWidth={room}>
		<!-- Every sentence in its bubble, unseen, one over the other: as wide as the longest. -->
		<div class="ruler">
			<div class="sayings" bind:clientWidth={longest}>
				{#each SAYINGS as one (one)}
					<p class="bubble">{t(sayingMessage(one))}</p>
				{/each}
			</div>
		</div>
		{#if fits}
			{#key saying}
				<p class="bubble shown" class:pops={clicked}>{t(sayingMessage(saying))}</p>
			{/key}
			<button type="button" class="head" tabindex="-1" onmousedown={keepFocus} onclick={sayNext}>
				<img src={logo} alt="" />
			</button>
		{/if}
	</div>
</div>

<style>
	/* The room that the page gives it, its bubble 24 pixels at least from each side. The scroll bar
	   of the text stands in it, 6 to 8 pixels wide (see styles/base.css): the bubble keeps 16 pixels
	   from it at least. Only the head takes the pointer: the wheel, a click and a selection go
	   through to the text. */
	.room {
		box-sizing: border-box;
		height: 100%;
		padding-inline: var(--space-24);
		pointer-events: none;
	}

	/* The bubble above the head, both centered in the room. What the robot says keeps its distances
	   in `em`, which follow the size of its words (see Spacing in docs/design-system.md). */
	.stage {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.7em;
		height: 100%;
		font: var(--weight-strong) var(--size-display) / var(--line-title) var(--font-name);
	}

	/* Each sentence on one line, in a bubble of the gray of the sides of the manual. */
	.bubble {
		margin: 0;
		padding: 0.7em 1em;
		border-radius: var(--radius-bubble);
		background: var(--band);
		color: var(--text);
		white-space: nowrap;
	}

	/* The sentences measured, out of sight and out of the way of the room, which their width doesn't
	   stretch. */
	.ruler {
		position: absolute;
		top: 0;
		left: 0;
		width: 0;
		height: 0;
		overflow: hidden;
		visibility: hidden;
	}

	.sayings {
		display: grid;
		width: max-content;
	}

	.sayings .bubble {
		grid-area: 1 / 1;
	}

	/* Its point toward the head, a triangle 24 pixels wide and 11 high, as the mock-up draws it. */
	.shown {
		position: relative;
	}

	.shown::after {
		content: '';
		position: absolute;
		bottom: -11px;
		left: calc(50% - 12px);
		border: 12px solid transparent;
		border-top-color: var(--band);
		border-bottom: 0;
	}

	/* A sentence brought by a click grows into its place, past its size and back. */
	.shown.pops {
		animation: pop var(--duration-appear) var(--ease-pop);
	}

	@keyframes pop {
		from {
			transform: scale(0.9);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.shown.pops {
			animation: none;
		}
	}

	/* The head, 80 pixels high, tuned by eye on the mock-up. */
	.head {
		padding: 0;
		border: 0;
		background: none;
		pointer-events: auto;
	}

	.head img {
		display: block;
		height: 80px;
	}
</style>
