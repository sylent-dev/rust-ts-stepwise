<!-- The offer of the hint (see Goal in specs.md): at the end of the third try that fails, the
     robot offers the hint of the level, once, under the place of the level, and names the manual
     first. It blocks nothing: the learner may go on typing under it, and it stays until they
     answer it, or until a program starts. Its words are its links, without buttons, as the
     mock-up draws them: the word *manual* opens the manual at the place of the level, in the tab
     of the manual, which a screen reader hears, and answers nothing, the offer staying; the word *hint* accepts it; ×, at the
     end of its words, or Escape refuses it. It leaves the keyboard where it is: the keys reach it
     after the place of the level. A screen reader says it as it comes. It is there at once,
     without a motion, as the bubble of the goal (see Motion in docs/design-system.md). -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { logo } from '#lib/elements.ts';
	import { t, tPieces } from '#lib/i18n.ts';
	import { MANUAL_TAB, manualPath, type ManualPlace } from '#lib/manual/manual-link.ts';
	import { screenInReach } from '#lib/shell/current-screen.svelte.ts';
	import IconButton from '#lib/shell/icon-button.svelte';

	interface Props {
		/** Whether it shows. It closes itself as the learner refuses it, and says so here. */
		open: boolean;
		/**
		 * The place of the manual that the level needs, which the word *manual* opens; nothing for a
		 * level that opens the manual at its start.
		 */
		manual?: ManualPlace | undefined;
		/** The word *hint*: the learner accepts it, by the keys (Enter, Space) or the mouse. */
		onaccept: (byKeys: boolean) => void;
		/** It closes while the keyboard is in it, whatever closes it: the screen takes it back. */
		onleave: () => void;
	}

	let { open = $bindable(), manual, onaccept, onleave }: Props = $props();

	/**
	 * What a screen reader hears after the word *manual*, that it opens another tab: a description,
	 * kept out of the words that it says as the offer comes, never a part of their sentence.
	 */
	const otherTab = $props.id();

	/** Its words, cut around the words *manual* and *hint*, which are its links. */
	const words = tPieces('hint-offer', {
		manual: t('hint-offer-manual'),
		hint: t('hint-offer-hint')
	});

	let root = $state<HTMLElement>();

	// It closes while the keyboard is in it: the screen takes the keyboard back, before the browser
	// drops it as the offer goes.
	$effect.pre(() => {
		if (!open && root?.contains(document.activeElement)) onleave();
	});

	/**
	 * Escape refuses it, wherever the keyboard is on the screen, as it closes the bubble of the
	 * goal: never an Escape that something took before, nor under a panel or a message in place of
	 * the screen. It goes on to the code after it.
	 */
	function onkeydown(event: KeyboardEvent) {
		if (!open || event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
		if (screenInReach()) open = false;
	}

	/** A press of the mouse moves no focus: the keyboard stays where it was, the code most often. */
	function keepFocus(event: MouseEvent) {
		event.preventDefault();
	}
</script>

<svelte:window {onkeydown} />

<!-- Always there, empty while the offer doesn't show, so that a screen reader says the offer as
     it comes into it. -->
<div bind:this={root} class="zone" role="status">
	{#if open}
		<div class="offer">
			<img class="robot" src={logo} alt="" />
			<p class="words">
				{#each words as piece, place (place)}{#if piece.kind === 'text'}{piece.text}{:else if piece.name === 'manual'}<a
							class="link"
							href={resolve(manualPath(manual))}
							target={MANUAL_TAB}
							aria-describedby={otherTab}
							onmousedown={keepFocus}>{piece.text}</a
						>{:else}<button
							type="button"
							class="link"
							onmousedown={keepFocus}
							onclick={(event) => {
								// A click from the keyboard, Enter or Space, has no detail.
								onaccept(event.detail === 0);
							}}>{piece.text}</button
						>{/if}{/each}
				<span class="close">
					<IconButton
						icon="close"
						label={t('hint-offer-refuse')}
						zone="offer"
						onmousedown={keepFocus}
						onclick={() => {
							open = false;
						}}
					/>
				</span>
			</p>
		</div>
	{/if}
</div>
<!-- Out of the zone, which would say it with the offer; hidden, a description all the same. -->
<span id={otherTab} hidden>{t('screen-other-tab')}</span>

<style>
	/* Under the place of the level, centered on the crossing of the two columns as the bubble of
	   the goal is, 2 pixels lower, tuned by the owner on the mock-up. It stands over the code and
	   the map, as the bubble of the goal, which it never shows with. */
	.zone {
		position: absolute;
		z-index: var(--layer-bubble);
		top: calc(100% + var(--space-8) + 2px);
		left: var(--crossing, 50%);
		transform: translateX(-50%);
	}

	/* The head of the robot, its words in a bubble beside it, centered on it. As wide as its words,
	   up to 380 pixels, as the mock-up draws it. */
	.offer {
		display: flex;
		align-items: center;
		gap: var(--space-12);
		width: max-content;
		max-width: 380px;
	}

	.robot {
		flex: none;
		height: 44px;
		filter: var(--offer-robot-shadow);
	}

	/* Its words, in Fredoka, the cross at their end. */
	.words {
		position: relative;
		margin: 0;
		padding: var(--space-8) var(--space-40) var(--space-8) var(--space-12);
		border-radius: var(--radius-bubble);
		background: var(--offer);
		color: var(--on-offer);
		box-shadow: var(--pop-shadow);
		font-family: var(--font-name);
	}

	/* Its point toward the robot, a square of 12 pixels turned a quarter, half out of the bubble,
	   with the edge on its two outer sides, over the edge of the bubble. */
	.words::before {
		content: '';
		position: absolute;
		z-index: 1;
		top: 50%;
		left: -6px;
		width: 12px;
		height: 12px;
		box-sizing: border-box;
		border-bottom: 1px solid var(--offer-edge);
		border-left: 1px solid var(--offer-edge);
		background: var(--offer);
		transform: translateY(-50%) rotate(45deg);
	}

	/* Its edge, of 1 pixel, strongest beside the robot, gone at 60 % of the width, as the owner
	   tuned it on the mock-up: a gradient that only its border lets through. */
	.words::after {
		content: '';
		position: absolute;
		inset: 0;
		padding: 1px;
		border-radius: inherit;
		background: linear-gradient(to right, var(--offer-edge), transparent 60%);
		mask:
			linear-gradient(#000 0 0) content-box,
			linear-gradient(#000 0 0);
		mask-composite: exclude;
		pointer-events: none;
	}

	/* Its links, the word that opens the manual and the one that accepts the hint: a link in its
	   sentence, in the strong weight, without a line under it, another tone under the pointer. */
	.link {
		display: inline;
		padding: 0;
		border: 0;
		background: none;
		color: var(--offer-link);
		font-weight: var(--weight-strong);
		text-decoration: none;
	}

	.link:hover {
		color: var(--offer-link-hover);
	}

	.close {
		position: absolute;
		top: 50%;
		right: var(--space-8);
		transform: translateY(-50%);
	}
</style>
